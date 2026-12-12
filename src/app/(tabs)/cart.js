import { useMemo, useState } from 'react'
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import QuantityStepper from '../../components/QuantityStepper'
import PrimaryButton from '../../components/PrimaryButton'
import StateViews from '../../components/StateViews'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatPrice } from '../../lib/format'
import { colors, fonts, radius, shadow } from '../../theme'

// Cart — mobile port of tp4 frontend/src/pages/Cart.jsx (a protected page):
// guests get a sign-in prompt instead of the cart, signed-in users get their
// per-account cart with the same totals/free-shipping rules, and checkout is
// simulated client-side exactly like the web app (the TP4 backend exposes
// no orders endpoint — the order snapshot is taken, then the cart clears).
export default function CartScreen() {
  const { items, count, total, setQty, removeFromCart, clearCart } = useCart()
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()
  const [placing, setPlacing] = useState(false)
  const [order, setOrder] = useState(null) // { id, total, count } snapshot before clearing

  const shipping = total === 0 || total >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const grandTotal = total + shipping
  const awayFromFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - total)
  const progress = useMemo(
    () => Math.min(100, Math.round((total / FREE_SHIPPING_THRESHOLD) * 100)),
    [total]
  )

  const checkout = () => {
    if (placing || items.length === 0) return
    setPlacing(true)
    // Simulate placing the order, then keep a snapshot for the confirmation.
    setTimeout(() => {
      setOrder({ id: `MS-${Date.now().toString().slice(-8)}`, total: grandTotal, count })
      clearCart()
      setPlacing(false)
      toast.success('Order placed', 'Thank you for shopping with Mini Shop.')
    }, 900)
  }

  const handleClear = () => {
    Alert.alert('Clear cart', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear cart',
        style: 'destructive',
        onPress: () => {
          clearCart()
          toast.info('Cart cleared', 'All items were removed from your cart.')
        },
      },
    ])
  }

  // Protected route: guests must sign in first (same rule as the web /cart).
  if (!isAuthenticated) {
    return (
      <View style={styles.screen}>
        <StateViews
          icon="lock-closed-outline"
          title="Sign in to view your cart"
          message="Your cart is saved to your account. Sign in and everything will be right where you left it."
          actionLabel="Sign in"
          onAction={() => router.push({ pathname: '/login', params: { from: 'cart', reason: 'cart' } })}
        />
      </View>
    )
  }

  if (order) {
    return (
      <View style={styles.screen}>
        <View style={styles.centerWrap}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={40} color={colors.success} />
          </View>
          <Text style={styles.successTitle}>Order placed!</Text>
          <Text style={styles.successText}>
            Thanks{user?.name ? `, ${user.name.split(' ')[0]}` : ''} — order{' '}
            <Text style={styles.strong}>#{order.id}</Text> is confirmed for{' '}
            <Text style={styles.strong}>{formatPrice(order.total)}</Text> ({order.count} item
            {order.count === 1 ? '' : 's'}).
          </Text>
          <PrimaryButton
            title="Continue shopping"
            icon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
            onPress={() => router.push('/')}
            style={styles.continueBtn}
          />
        </View>
      </View>
    )
  }

  if (items.length === 0) {
    return (
      <View style={styles.screen}>
        <StateViews
          icon="cart-outline"
          title="Your cart is empty"
          message="Nothing here yet. Browse the catalog and add a few everyday essentials."
          actionLabel="Browse products"
          onAction={() => router.push('/')}
        />
      </View>
    )
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.listContent}
      data={items}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <Text style={styles.headerCount}>
          {count} item{count === 1 ? '' : 's'} in your cart
        </Text>
      }
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Pressable
            onPress={() => router.push(`/product/${item.id}`)}
            style={styles.thumb}
            accessibilityLabel={`View ${item.title}`}
          >
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.thumbImage} resizeMode="contain" />
            ) : (
              <Ionicons name="cube-outline" size={26} color={colors.textFaint} />
            )}
          </Pressable>

          <View style={styles.rowMain}>
            <Pressable onPress={() => router.push(`/product/${item.id}`)}>
              <Text style={styles.itemTitle} numberOfLines={2}>
                {item.title}
              </Text>
            </Pressable>
            <Text style={styles.itemPrice}>
              {formatPrice(item.price)} each
              {item.stock != null && item.stock <= 5 && item.stock > 0 ? (
                <Text style={styles.lowStock}> · Only {item.stock} left</Text>
              ) : null}
            </Text>
            <View style={styles.rowBottom}>
              <QuantityStepper small qty={item.qty} stock={item.stock} onChange={(next) => setQty(item.id, next)} />
              <Text style={styles.lineTotal}>{formatPrice(item.price * item.qty)}</Text>
            </View>
          </View>

          <Pressable
            onPress={() => removeFromCart(item.id)}
            hitSlop={8}
            accessibilityLabel={`Remove ${item.title} from cart`}
            style={styles.trashBtn}
          >
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </Pressable>
        </View>
      )}
      ListFooterComponent={
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order summary</Text>

          <View style={styles.shipBox}>
            {awayFromFreeShipping > 0 ? (
              <>
                <View style={styles.shipRow}>
                  <Ionicons name="car-outline" size={17} color={colors.accent} />
                  <Text style={styles.shipText}>
                    You're <Text style={styles.strong}>{formatPrice(awayFromFreeShipping)}</Text> away from free
                    shipping
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
              </>
            ) : (
              <View style={styles.shipRow}>
                <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
                <Text style={[styles.shipText, { color: colors.success, fontWeight: '700' }]}>
                  You've unlocked free shipping!
                </Text>
              </View>
            )}
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal ({count} item{count === 1 ? '' : 's'})</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Shipping</Text>
            <Text style={styles.totalValue}>{shipping === 0 ? 'Free' : formatPrice(shipping)}</Text>
          </View>
          <View style={[styles.totalRow, styles.grandRow]}>
            <Text style={styles.grandLabel}>Total</Text>
            <Text style={styles.grandValue}>{formatPrice(grandTotal)}</Text>
          </View>

          <PrimaryButton
            title={placing ? 'Placing your order…' : `Place order · ${formatPrice(grandTotal)}`}
            loading={placing}
            onPress={checkout}
            icon={!placing && <Ionicons name="lock-closed-outline" size={17} color="#FFF" />}
            style={styles.placeBtn}
          />
          <PrimaryButton title="Clear cart" variant="ghost" onPress={handleClear} disabled={placing} />
          <Text style={styles.secureNote}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.textFaint} /> Secure checkout ·
            Signed in as {user?.name || 'you'}
          </Text>
        </View>
      }
    />
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  listContent: { padding: 16, paddingBottom: 30 },
  headerCount: { fontSize: 14, color: colors.textMuted, marginBottom: 12, fontFamily: fonts.body },
  row: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 13,
    marginBottom: 11,
    ...shadow,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 6,
  },
  thumbImage: { width: '100%', height: '100%' },
  rowMain: { flex: 1, minWidth: 0 },
  itemTitle: { fontSize: 14, lineHeight: 18, fontWeight: '700', color: colors.text, fontFamily: fonts.title },
  itemPrice: { fontSize: 12.5, color: colors.textMuted, marginTop: 3, fontFamily: fonts.body },
  lowStock: { color: colors.warning, fontWeight: '700', fontFamily: fonts.label },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
  },
  lineTotal: { fontSize: 15, fontWeight: '800', color: colors.text, fontFamily: fonts.display },
  trashBtn: { padding: 4 },
  summaryCard: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 18,
    marginTop: 6,
    ...shadow,
  },
  summaryTitle: { fontSize: 17, fontWeight: '800', color: colors.text, fontFamily: fonts.headline },
  shipBox: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 13, marginTop: 14 },
  shipRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shipText: { fontSize: 13, color: colors.textMuted, flex: 1, fontFamily: fonts.body },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, marginTop: 10, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: colors.accent },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 13 },
  totalLabel: { fontSize: 14, color: colors.textMuted, fontFamily: fonts.body },
  totalValue: { fontSize: 14, fontWeight: '700', color: colors.text, fontFamily: fonts.label },
  grandRow: { borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingTop: 13, marginTop: 15 },
  grandLabel: { fontSize: 15, fontWeight: '800', color: colors.text, fontFamily: fonts.title },
  grandValue: { fontSize: 19, fontWeight: '800', color: colors.text, fontFamily: fonts.display },
  placeBtn: { marginTop: 18 },
  secureNote: { textAlign: 'center', fontSize: 12, color: colors.textFaint, marginTop: 6, fontFamily: fonts.body },
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  successCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.successSoft,
    borderWidth: 6,
    borderColor: '#E2E8D5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  successTitle: { fontSize: 26, fontWeight: '800', color: colors.text, fontFamily: fonts.display },
  successText: { fontSize: 15, lineHeight: 22, color: colors.textMuted, textAlign: 'center', marginTop: 10, fontFamily: fonts.body },
  strong: { fontWeight: '800', color: colors.text, fontFamily: fonts.title },
  continueBtn: { marginTop: 22, paddingHorizontal: 24 },
})
