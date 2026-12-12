import { StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, fonts, radius } from '../theme'

const KINDS = {
  error: { bg: colors.errorSoft, border: colors.errorBorder, fg: colors.error, icon: 'alert-circle-outline' },
  warning: { bg: colors.warningSoft, border: colors.warningBorder, fg: '#8F6100', icon: 'lock-closed-outline' },
  success: { bg: colors.successSoft, border: colors.successBorder, fg: colors.success, icon: 'checkmark-circle-outline' },
  info: { bg: colors.infoSoft, border: colors.infoBorder, fg: colors.info, icon: 'information-circle-outline' },
}

// Inline notice banner (API errors, guest notice, session-expired, ...),
// replacing the web `role="alert"` / notice boxes.
export default function Banner({ kind = 'info', title, message, style }) {
  const k = KINDS[kind] || KINDS.info
  if (!message && !title) return null
  return (
    <View style={[styles.wrap, { backgroundColor: k.bg, borderColor: k.border }, style]} accessibilityRole="alert">
      <Ionicons name={k.icon} size={20} color={k.fg} style={styles.icon} />
      <View style={styles.textWrap}>
        {!!title && <Text style={[styles.title, { color: k.fg }]}>{title}</Text>}
        {!!message && <Text style={[styles.message, { color: k.fg }]}>{message}</Text>}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  icon: { marginTop: 1 },
  textWrap: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', fontFamily: fonts.title },
  message: { fontSize: 13.5, lineHeight: 19, fontFamily: fonts.body },
})
