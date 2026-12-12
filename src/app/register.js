import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import Banner from '../components/Banner'
import PrimaryButton from '../components/PrimaryButton'
import TextField from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { peekPendingCartItem } from '../lib/pendingCart'
import { validateRegistration } from '../lib/validation'
import { colors, fonts, radius, shadow } from '../theme'

function first(value) {
  return Array.isArray(value) ? value[0] : value
}

// Register — mobile port of tp4 frontend/src/pages/Register.jsx:
// POST /api/auth/register {name,email,password}. The backend returns the
// created user only (no token), so on success we go to Login — carrying the
// original destination (and any pending guest cart item) along, like the web.
export default function RegisterScreen() {
  const params = useLocalSearchParams()
  const fromParam = first(params.from)
  const reason = first(params.reason)

  const { register, loading } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [localError, setLocalError] = useState('')
  const [pendingName, setPendingName] = useState('')

  useEffect(() => {
    let cancelled = false
    peekPendingCartItem().then((pending) => {
      if (!cancelled && pending?.product?.name) setPendingName(pending.product.name)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async () => {
    if (loading) return
    const errors = validateRegistration(form)
    if (errors.length) {
      setLocalError(errors.join(', '))
      return
    }
    setLocalError('')
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      router.replace({
        pathname: '/login',
        params: {
          justRegistered: '1',
          ...(fromParam ? { from: fromParam } : {}),
          ...(reason ? { reason } : {}),
        },
      })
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
            <Text style={styles.eyebrow}>Join Mini Shop</Text>
          </View>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>
            Free forever. Takes about ten seconds — then sign in and your cart follows you between web and mobile.
          </Text>

          {reason === 'add-to-cart' && (
            <Banner
              kind="warning"
              style={styles.banner}
              message={
                pendingName
                  ? `Almost there — create your account and "${pendingName}" will be added to your cart after you sign in.`
                  : "Almost there — create your account, sign in, and we'll add that item to your cart."
              }
            />
          )}
          {!!localError && <Banner kind="error" message={localError} style={styles.banner} />}

          <TextField label="Name" value={form.name} onChangeText={set('name')} placeholder="Your name" autoCapitalize="words" autoComplete="name" />
          <TextField
            label="Email"
            value={form.email}
            onChangeText={set('email')}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <TextField
            label="Password"
            value={form.password}
            onChangeText={set('password')}
            placeholder="6+ characters"
            hint="Use at least 6 characters."
            secureTextEntry
            autoComplete="password"
            onSubmitEditing={submit}
            returnKeyType="done"
          />

          <PrimaryButton
            title={loading ? 'Creating your account…' : 'Create account'}
            loading={loading}
            onPress={submit}
            icon={!loading && <Ionicons name="sparkles-outline" size={18} color="#FFF" />}
          />
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already registered? </Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/login',
                params: { ...(fromParam ? { from: fromParam } : {}), ...(reason ? { reason } : {}) },
              })
            }
          >
            <Text style={styles.footerLink}>Sign in</Text>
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
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { fontSize: 14, color: colors.textMuted, fontFamily: fonts.body },
  footerLink: { fontSize: 14, fontWeight: '800', color: colors.accentHover, fontFamily: fonts.label },
})
