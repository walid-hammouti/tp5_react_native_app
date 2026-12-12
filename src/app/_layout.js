import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Stack, router, usePathname } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import {
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from '@expo-google-fonts/outfit'
import { AROneSans_400Regular, AROneSans_500Medium } from '@expo-google-fonts/ar-one-sans'
import { SourceCodePro_500Medium } from '@expo-google-fonts/source-code-pro'
import { useFonts } from 'expo-font'
import { AuthProvider, useAuth } from '../context/AuthContext'
import { CartProvider } from '../context/CartContext'
import { ToastProvider } from '../context/ToastContext'
import { colors, fonts } from '../theme'

// Root layout: providers + the top-level stack.
// Mirrors tp4 frontend/src/App.jsx, including the session-expired redirect:
// when the API rejects the JWT (401), AuthContext sets `sessionNotice`
// and we send the user to Login with that notice.
function SessionExpiryWatcher() {
  const { sessionNotice, clearSessionNotice, hydrated } = useAuth()
  const pathname = usePathname()

  useEffect(() => {
    if (sessionNotice && hydrated && pathname !== '/login') {
      clearSessionNotice()
      router.replace({ pathname: '/login', params: { reason: 'session-expired' } })
    }
  }, [sessionNotice, hydrated, pathname, clearSessionNotice])

  return null
}

function HydrationGate({ children }) {
  const { hydrated } = useAuth()
  if (!hydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    )
  }
  return children
}

export default function RootLayout() {
  // Stitch design-system fonts: Outfit (display/labels), AR One Sans (body),
  // Source Code Pro (technical/mono text). Loaded once at the root; the app
  // shows a plain loading screen until they are ready (or fail — then the
  // system font is used as a graceful fallback).
  const [fontsLoaded, fontError] = useFonts({
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    AROneSans_400Regular,
    AROneSans_500Medium,
    SourceCodePro_500Medium,
  })

  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    )
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            <StatusBar style="dark" />
            <HydrationGate>
              <SessionExpiryWatcher />
              <Stack
                screenOptions={{
                  headerStyle: { backgroundColor: colors.bg },
                  headerTintColor: colors.primary,
                  headerTitleStyle: { fontWeight: '800', fontFamily: fonts.headline },
                  headerShadowVisible: false,
                  contentStyle: { backgroundColor: colors.bg },
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="product/[id]" options={{ title: 'Product details' }} />
                <Stack.Screen name="login" options={{ title: 'Sign in' }} />
                <Stack.Screen name="register" options={{ title: 'Create account' }} />
              </Stack>
            </HydrationGate>
          </ToastProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  )
}
