import { StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import PrimaryButton from './PrimaryButton'
import { colors, fonts } from '../theme'

// Shared centred empty / error placeholders with an optional action
// (retry on API errors, clear filters, sign-in prompt, ...).
export default function StateViews({ icon = 'cube-outline', title, message, actionLabel, onAction }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={34} color={colors.accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!!actionLabel && (
        <PrimaryButton title={actionLabel} onPress={onAction} style={styles.button} />
      )}
    </View>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <StateViews
      icon="alert-circle-outline"
      title="Couldn't load"
      message={message || 'Something went wrong while talking to the server.'}
      actionLabel={onRetry ? 'Try again' : null}
      onAction={onRetry}
    />
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 28, paddingVertical: 44 },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center', fontFamily: fonts.headline },
  message: { fontSize: 14, lineHeight: 20, color: colors.textMuted, textAlign: 'center', marginTop: 7, fontFamily: fonts.body },
  button: { marginTop: 18, paddingHorizontal: 26 },
})
