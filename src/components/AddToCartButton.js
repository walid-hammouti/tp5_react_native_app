import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAddToCart } from '../hooks/useAddToCart'
import { colors, fonts, radius } from '../theme'

/**
 * Auth-gated add-to-cart button used everywhere a product can be added.
 * Mobile port of tp4 frontend/src/components/AddToCartButton.jsx:
 * guests see a lock + "Sign in to add" and get the sign-in prompt;
 * signed-in users add instantly with a brief "Added" confirmation.
 */
export default function AddToCartButton({ product, qty = 1, variant = 'card', style }) {
  const { addToCartGuarded, isAuthenticated } = useAddToCart()
  const [justAdded, setJustAdded] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => timer.current && clearTimeout(timer.current), [])

  const outOfStock = product.stock != null && Number(product.stock) < 1
  const detail = variant === 'detail'

  const handlePress = () => {
    if (outOfStock || justAdded) return
    if (addToCartGuarded(product, qty)) {
      setJustAdded(true)
      timer.current = setTimeout(() => setJustAdded(false), 1800)
    }
  }

  if (outOfStock) {
    return (
      <Pressable disabled style={[styles.base, detail && styles.baseDetail, styles.outOfStock, style]}>
        <Text style={[styles.label, styles.outOfStockLabel, detail && styles.labelDetail]}>Out of stock</Text>
      </Pressable>
    )
  }

  if (!isAuthenticated) {
    return (
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`Sign in to add ${product.name} to cart`}
        style={({ pressed }) => [
          styles.base,
          detail && styles.baseDetail,
          styles.guest,
          pressed && styles.pressed,
          style,
        ]}
      >
        <Ionicons name="lock-closed-outline" size={detail ? 18 : 15} color={colors.accentDark} />
        <Text style={[styles.label, styles.guestLabel, detail && styles.labelDetail]}>Sign in to add</Text>
      </Pressable>
    )
  }

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Add ${product.name} to cart`}
      style={({ pressed }) => [
        styles.base,
        detail && styles.baseDetail,
        justAdded ? styles.added : styles.add,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ionicons name={justAdded ? 'checkmark' : 'cart-outline'} size={detail ? 19 : 16} color="#FFF" />
      <Text style={[styles.label, styles.addLabel, detail && styles.labelDetail]}>
        {justAdded ? 'Added' : 'Add to cart'}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.sm,
    paddingHorizontal: 13,
    paddingVertical: 10,
    minHeight: 40,
  },
  baseDetail: { flex: 1, borderRadius: radius.md, paddingVertical: 14, minHeight: 52 },
  pressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },
  outOfStock: { backgroundColor: colors.surfaceAlt },
  outOfStockLabel: { color: colors.textFaint },
  guest: { backgroundColor: '#FFF', borderWidth: 1, borderColor: colors.accent },
  guestLabel: { color: colors.accentDark },
  add: { backgroundColor: colors.accent },
  added: { backgroundColor: colors.success },
  addLabel: { color: '#FFF' },
  label: { fontSize: 13, fontWeight: '700', fontFamily: fonts.label },
  labelDetail: { fontSize: 15 },
})
