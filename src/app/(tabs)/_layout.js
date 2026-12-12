import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { colors, fonts } from '../../theme'

// Bottom-tab layout: Shop / Cart / Manage (admins only) / Account.
// The cart tab shows the live item count as a badge, like the web navbar.
export default function TabsLayout() {
  const { count } = useCart()
  const { isAdmin } = useAuth()

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: '800', fontSize: 19, fontFamily: fonts.headline },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.accentHover,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: '#FFF',
          borderTopColor: colors.borderSoft,
          height: 62,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600', fontFamily: fonts.label },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mini Shop',
          tabBarLabel: 'Shop',
          tabBarIcon: ({ color, size }) => <Ionicons name="storefront-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Your cart',
          tabBarLabel: 'Cart',
          tabBarBadge: count > 0 ? count : undefined,
          tabBarIcon: ({ color, size }) => <Ionicons name="cart-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="manage"
        options={{
          title: 'Manage products',
          tabBarLabel: 'Manage',
          // Only administrators see this tab (the screen re-checks the role
          // and the backend enforces it again with requireAdmin + JWT).
          href: isAdmin ? undefined : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="construct-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  )
}
