import { useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import PrimaryButton from '../../components/PrimaryButton'
import Banner from '../../components/Banner'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { checkHealth } from '../../api/services'
import { API_BASE_URL } from '../../config'
import { initials } from '../../lib/format'
import { colors, fonts, radius, shadow } from '../../theme'

// Account tab: signed-out users get the sign-in/join actions (the web app's
// Navbar/Login entry points live here on mobile); signed-in users see their
// profile, cart summary, admin shortcuts and sign-out. Also hosts the
// "check API connection" diagnostic used to verify the backend from the phone.
export default function AccountScreen() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { count } = useCart()
  const toast = useToast()
  const [health, setHealth] = useState(null) // true | false | null (checking)
  const [checking, setChecking] = useState(false)

  const runHealthCheck = async () => {
    setChecking(true)
    setHealth(null)
    const ok = await checkHealth()
    setHealth(ok)
    setChecking(false)
  }

  const handleLogout = () => {
    Alert.alert('Sign out', 'You will be signed out of Mini Shop on this device. Your cart stays saved to your account.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await logout()
          toast.info('Signed out', 'See you soon!')
          router.push('/')
        },
      },
    ])
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {!isAuthenticated ? (
        <>
          <View style={styles.card}>
            <View style={styles.iconBadge}>
              <Ionicons name="person-outline" size={28} color={colors.accent} />
            </View>
            <Text style={styles.guestTitle}>You're browsing as a guest</Text>
            <Text style={styles.guestText}>
              Explore the whole catalog for free. Sign in when you're ready — your cart is saved to your account,
              so the item you were about to add lands in it automatically.
            </Text>
            <PrimaryButton
              title="Sign in"
              icon={<Ionicons name="log-in-outline" size={18} color="#FFF" />}
              onPress={() => router.push('/login')}
              style={styles.actionBtn}
            />
            <PrimaryButton
              title="Create an account"
              variant="outline"
              onPress={() => router.push('/register')}
              style={styles.actionBtn}
            />
          </View>

          <View style={styles.card}>
            <MenuRow icon="cart-outline" label="My cart" hint="Protected — sign in first" onPress={() => router.push('/cart')} />
            <MenuRow icon="storefront-outline" label="Continue shopping" onPress={() => router.push('/')} />
          </View>
        </>
      ) : (
        <>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(user?.name)}</Text>
            </View>
            <View style={styles.profileMain}>
              <Text style={styles.profileName}>{user?.name}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <View style={[styles.roleBadge, isAdmin ? styles.roleAdmin : styles.roleUser]}>
                <Ionicons name={isAdmin ? 'shield-checkmark-outline' : 'person-outline'} size={13} color={isAdmin ? colors.accentDark : colors.textMuted} />
                <Text style={[styles.roleText, isAdmin ? styles.roleAdminText : styles.roleUserText]}>
                  {isAdmin ? 'Administrator' : 'Customer account'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <MenuRow
              icon="cart-outline"
              label="My cart"
              hint={`${count} item${count === 1 ? '' : 's'}`}
              onPress={() => router.push('/cart')}
            />
            {isAdmin && (
              <MenuRow icon="construct-outline" label="Manage products" hint="Admin · add / edit / delete" onPress={() => router.push('/manage')} />
            )}
            <MenuRow icon="storefront-outline" label="Continue shopping" onPress={() => router.push('/')} />
          </View>

          <PrimaryButton
            title="Sign out"
            variant="danger"
            icon={<Ionicons name="log-out-outline" size={18} color={colors.error} />}
            onPress={handleLogout}
          />
        </>
      )}

      {/* Backend status (same TP4 API the web app uses) */}
      <View style={styles.backendCard}>
        <Text style={styles.backendTitle}>
          <Ionicons name="server-outline" size={16} color={colors.primary} /> Backend API
        </Text>
        <Text style={styles.backendUrl} selectable>
          {API_BASE_URL}
        </Text>
        <Text style={styles.backendHint}>
          Reused from TP4 (Node.js · Express · MongoDB). Products and accounts come from this address.
        </Text>
        <PrimaryButton
          title={checking ? 'Checking…' : 'Check API connection'}
          variant="outline"
          loading={checking}
          onPress={runHealthCheck}
          style={styles.healthBtn}
        />
        {health === true && (
          <Banner kind="success" message={'Backend reachable — GET /health answered {"status":"ok"}.'} style={styles.healthBanner} />
        )}
        {health === false && (
          <Banner
            kind="error"
            message="Backend unreachable. On a physical phone, point EXPO_PUBLIC_API_BASE_URL at your computer's LAN IP (see README) or keep the deployed URL."
            style={styles.healthBanner}
          />
        )}
      </View>
    </ScrollView>
  )
}

function MenuRow({ icon, label, hint, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuRow, pressed && styles.menuPressed]}>
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={19} color={colors.accent} />
      </View>
      <View style={styles.menuMain}>
        <Text style={styles.menuLabel}>{label}</Text>
        {!!hint && <Text style={styles.menuHint}>{hint}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 30, gap: 14 },
  card: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 20,
    ...shadow,
  },
  iconBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  guestTitle: { fontSize: 20, fontWeight: '800', color: colors.text, fontFamily: fonts.headline },
  guestText: { fontSize: 14, lineHeight: 20, color: colors.textMuted, marginTop: 8, fontFamily: fonts.body },
  actionBtn: { marginTop: 14 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 18,
    ...shadow,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '800', fontFamily: fonts.display },
  profileMain: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: '800', color: colors.text, fontFamily: fonts.headline },
  profileEmail: { fontSize: 13.5, color: colors.textMuted, marginTop: 2, fontFamily: fonts.body },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  roleAdmin: { backgroundColor: colors.warningSoft },
  roleUser: { backgroundColor: colors.surfaceAlt },
  roleText: { fontSize: 11.5, fontWeight: '700', fontFamily: fonts.label },
  roleAdminText: { color: colors.accentDark },
  roleUserText: { color: colors.textMuted },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  menuPressed: { opacity: 0.7 },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuMain: { flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '700', color: colors.text, fontFamily: fonts.title },
  menuHint: { fontSize: 12.5, color: colors.textMuted, marginTop: 1, fontFamily: fonts.body },
  backendCard: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 18,
    ...shadow,
  },
  backendTitle: { fontSize: 15, fontWeight: '800', color: colors.text, fontFamily: fonts.headline },
  backendUrl: { fontSize: 12.5, color: colors.accentDark, fontWeight: '600', marginTop: 8, fontFamily: fonts.mono },
  backendHint: { fontSize: 12.5, lineHeight: 18, color: colors.textMuted, marginTop: 5, fontFamily: fonts.body },
  healthBtn: { marginTop: 13 },
  healthBanner: { marginTop: 12 },
})
