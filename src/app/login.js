import { useEffect, useRef, useState } from 'react'
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import Banner from '../components/Banner'
import PrimaryButton from '../components/PrimaryButton'
import TextField from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { useAddToCart } from '../hooks/useAddToCart'
import { validateLogin } from '../lib/validation'
import { peekPendingCartItem } from '../lib/pendingCart'
import { colors, fonts, radius, shadow } from '../theme'

function first(value) {
  return Array.isArray(value) ? value[0] : value
}

function resolveDestination(from) {
  if (!from) return null
  if (from === 'cart') return '/cart'
  return from.startsWith('/') ? from : `/${from}`
}

// Sign-in — mobile port of tp4 frontend/src/pages/Login.jsx:
// POST /api/auth/login -> JWT stored by AuthContext, then any guest item
// picked before signing in is added to the cart automatically.
export default function LoginScreen() {
  const params = useLocalSearchParams()
  const fromParam = first(params.from)
  const reason = first(params.reason)
  const justRegistered = first(params.justRegistered) === '1'

  const { login, loading, isAuthenticated, hydrated } = useAuth()
  const { resumePendingCartItem } = useAddToCart()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [localError, setLocalError] = useState('')
  const [pendingName, setPendingName] = useState('')
  const handledRedirect = useRef(false)

  const destination = resolveDestination(fromParam)

  useEffect(() => {
    let cancelled = false
    peekPendingCartItem().then((pending) => {
      if (!cancelled && pending?.product?.name) setPendingName(pending.product.name)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Already signed in? Leave the form (unless submit() is handling navigation).
  useEffect(() => {
    if (hydrated && isAuthenticated && !handledRedirect.current) {
      handledRedirect.current = true
      router.replace(destination || '/')
    }
  }, [hydrated, isAuthenticated, destination])

  const notice = (() => {
    if (justRegistered) return { kind: 'success', message: 'Account created successfully — sign in to continue.' }
    if (reason === 'session-expired')
      return { kind: 'warning', message: 'Your session expired. Please sign in again to continue.' }
    if (reason === 'add-to-cart')
      return {
        kind: 'warning',
        message: pendingName
          ? `Sign in to add "${pendingName}" to your cart — we'll add it automatically.`
          : "Sign in to add that item to your cart — we'll add it automatically.",
      }
    if (reason === 'cart') return { kind: 'warning', message: 'Sign in to view your cart and check out.' }
    return null
  })()

  const submit = async () => {
    if (loading) return
    const errors = validateLogin({ email, password })
    if (errors.length) {
      setLocalError(errors.join(', '))
      return
    }
    handledRedirect.current = true // submit() owns navigation from here
    setLocalError('')
    try {
      const payload = await login({ email: email.trim(), password })
      const resumed = await resumePendingCartItem(payload.user)
      if (resumed) {
        router.replace('/cart')
      } else if (destination) {
        router.replace(destination)
      } else if (router.canGoBack?.()) {
        router.back()
      } else {
        router.replace('/')
      }
    } catch (err) {
      setLocalError(err.message)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.logoRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="bag-outline" size={20} color="#FFF" />
            </View>
            <Text style={styles.eyebrow}>Mini Shop</Text>
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to keep your cart in sync and check out in seconds.</Text>

          {!!notice && <Banner kind={notice.kind} message={notice.message} style={styles.banner} />}
          {!!localError && <Banner kind="error" message={localError} style={styles.banner} />}

          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <TextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            autoComplete="password"
            onSubmitEditing={submit}
            returnKeyType="done"
          />

          <PrimaryButton title={loading ? 'Signing in…' : 'Sign in'} loading={loading} onPress={submit} />

          <View style={styles.bullets}>
            <View style={styles.bulletRow}>
              <Ionicons name="cart-outline" size={17} color={colors.accent} />
              <Text style={styles.bulletText}>Your cart is saved to your account on every device.</Text>
            </View>
            <View style={styles.bulletRow}>
              <Ionicons name="shield-checkmark-outline" size={17} color={colors.accent} />
              <Text style={styles.bulletText}>Secure JWT sessions protect your account.</Text>
            </View>
          </View>
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>New here? </Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/register',
                params: { ...(fromParam ? { from: fromParam } : {}), ...(reason ? { reason } : {}) },
              })
            }
          >
            <Text style={styles.footerLink}>Create an account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 18, paddingTop: 26, paddingBottom: 30, flexGrow: 1 },
  card: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 22,
    ...shadow,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.6, textTransform: 'uppercase', color: colors.accent, fontFamily: fonts.label },
  title: { fontSize: 27, fontWeight: '800', color: colors.text, marginTop: 14, fontFamily: fonts.display },
  subtitle: { fontSize: 14, lineHeight: 20, color: colors.textMuted, marginTop: 6, marginBottom: 18, fontFamily: fonts.body },
  banner: { marginBottom: 16 },
  bullets: { marginTop: 20, gap: 10 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  bulletText: { fontSize: 13.5, color: colors.textMuted, flex: 1, fontFamily: fonts.body },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { fontSize: 14, color: colors.textMuted, fontFamily: fonts.body },
  footerLink: { fontSize: 14, fontWeight: '800', color: colors.accentHover, fontFamily: fonts.label },
})
