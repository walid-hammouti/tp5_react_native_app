import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, fonts, radius } from '../theme'

// Minimal mobile toast, mirroring the web ToastContext behaviour
// (success / error / info message shown briefly, then dismissed).
const ToastContext = createContext(null)

const ICONS = {
  success: { name: 'checkmark-circle', color: '#A2B983' },
  error: { name: 'alert-circle', color: '#D98A74' },
  info: { name: 'information-circle', color: '#E2B95E' },
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null) // { kind, title, message }
  const timer = useRef(null)

  const showToast = useCallback((kind, title, message) => {
    if (timer.current) clearTimeout(timer.current)
    setToast({ kind, title, message })
    timer.current = setTimeout(() => setToast(null), 2800)
  }, [])

  const toastApi = {
    success: (title, message) => showToast('success', title, message),
    error: (title, message) => showToast('error', title, message),
    info: (title, message) => showToast('info', title, message),
  }

  const icon = toast ? ICONS[toast.kind] : ICONS.info

  return (
    <ToastContext.Provider value={toastApi}>
      {children}
      {toast && (
        <View style={styles.wrap} pointerEvents="none">
          <Ionicons name={icon.name} size={22} color={icon.color} />
          <View style={styles.textWrap}>
            <Text style={styles.title}>{toast.title}</Text>
            {!!toast.message && toast.message !== toast.title && (
              <Text style={styles.message} numberOfLines={2}>
                {toast.message}
              </Text>
            )}
          </View>
        </View>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryHover,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 13,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  textWrap: { flex: 1 },
  title: { color: '#FFF', fontWeight: '700', fontSize: 14, fontFamily: fonts.label },
  message: { color: '#CFD8DC', fontSize: 13, marginTop: 1, fontFamily: fonts.body },
})
