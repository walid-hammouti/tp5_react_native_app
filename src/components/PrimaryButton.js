import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { colors, fonts, radius } from '../theme'

const VARIANTS = {
  accent: { backgroundColor: colors.accent, color: '#FFF' },
  cocoa: { backgroundColor: colors.primary, color: '#FFF' },
  outline: { backgroundColor: '#FFF', color: colors.accentDark, borderColor: colors.accent },
  ghost: { backgroundColor: 'transparent', color: colors.textMuted },
  danger: { backgroundColor: colors.errorSoft, color: colors.error },
}

export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'accent',
  icon = null,
  style,
  textStyle,
}) {
  const v = VARIANTS[variant] || VARIANTS.accent
  const isDisabled = disabled || loading
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: v.backgroundColor, borderColor: v.borderColor || 'transparent' },
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.color} size="small" />
      ) : (
        icon
      )}
      <Text style={[styles.text, { color: v.color }, textStyle]}>{title}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    minHeight: 50,
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.55 },
  text: { fontSize: 15, fontWeight: '700', fontFamily: fonts.label },
})
