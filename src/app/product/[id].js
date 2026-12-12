import { useCallback, useEffect, useState } from 'react'
import { FlatList, Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams } from 'expo-router'
import ProductCard from '../../components/ProductCard'
import StockBadge from '../../components/StockBadge'
import AddToCartButton from '../../components/AddToCartButton'
import QuantityStepper from '../../components/QuantityStepper'
import PrimaryButton from '../../components/PrimaryButton'
import { ErrorState } from '../../components/StateViews'
import { DetailSkeleton } from '../../components/Skeletons'
import { fetchProduct, fetchProducts } from '../../api/services'
import { formatPrice } from '../../lib/format'
import { useAuth } from '../../context/AuthContext'
import { colors, fonts, radius, shadow } from '../../theme'

const PERKS = [
  { icon: 'car-outline', text: 'Free shipping on orders over $75' },
  { icon: 'shield-checkmark-outline', text: 'Secure cart tied to your account' },
  { icon: 'return-up-back-outline', text: 'Free 30-day returns' },
]

// Product details — mobile port of tp4 frontend/src/pages/ProductDetail.jsx:
// GET /api/products/:id for the product (+ the list for "related products"),
// quantity selector capped by stock, same loading/error states.
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams()
  const { isAuthenticated } = useAuth()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    setQty(1)
    try {
      const [detail, all] = await Promise.all([
        fetchProduct(id),
        fetchProducts().catch(() => []),
      ])
      setProduct(detail)
      setRelated(
        detail?.category ? all.filter((p) => p.category === detail.category && p._id !== detail._id).slice(0, 4) : []
      )
    } catch (err) {
      setError(err.message)
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  if (error) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.padded}>
        <ErrorState message={error} onRetry={load} />
      </ScrollView>
    )
  }

  if (loading || !product) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.padded}>
        <DetailSkeleton />
      </ScrollView>
    )
  }

  const stock = product.stock != null ? Number(product.stock) : null
  const outOfStock = stock != null && stock < 1

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.padded} showsVerticalScrollIndicator={false}>
      {/* Image */}
      <View style={styles.imageCard}>
        {product.imageUrl ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={[styles.image, outOfStock && styles.imageOut]}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.noImage}>
            <Ionicons name="image-outline" size={52} color={colors.textFaint} />
            <Text style={styles.noImageText}>No image available</Text>
          </View>
        )}
        {!!product.category && (
          <View style={styles.categoryChip}>
            <Text style={styles.categoryText}>{product.category}</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.infoCard}>
        {!!product.category && <Text style={styles.eyebrow}>{product.category}</Text>}
        <Text style={styles.title}>{product.name}</Text>

        <View style={styles.stockRow}>
          <StockBadge stock={product.stock} />
          {stock != null && stock > 5 && <Text style={styles.stockHint}>{stock} available</Text>}
          {stock != null && stock >= 1 && stock <= 5 && (
            <Text style={styles.stockHint}>Order soon — selling fast</Text>
          )}
        </View>

        {!!product.description && <Text style={styles.description}>{product.description}</Text>}

        <Text style={styles.price}>{formatPrice(product.price)}</Text>

        <View style={styles.buyRow}>
          <QuantityStepper qty={qty} stock={product.stock} onChange={(next) => setQty(Math.max(1, next))} />
          <AddToCartButton product={product} qty={qty} variant="detail" />
        </View>

        {!isAuthenticated && stock != null && stock >= 1 && (
          <View style={styles.guestNote}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.warning} />
            <Text style={styles.guestNoteText}>
              You'll be asked to sign in first — this item will be added to your cart right after you do.
            </Text>
          </View>
        )}

        <View style={styles.perks}>
          {PERKS.map((perk) => (
            <View key={perk.text} style={styles.perkRow}>
              <Ionicons name={perk.icon} size={19} color={colors.accent} />
              <Text style={styles.perkText}>{perk.text}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Related */}
      {related.length > 0 && (
        <View style={styles.relatedSection}>
          <Text style={styles.relatedTitle}>You may also like</Text>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.relatedList}
            data={related}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => <ProductCard product={item} style={styles.relatedCard} />}
          />
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  padded: { padding: 16, paddingBottom: 34 },
  imageCard: {
    height: 290,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    marginBottom: 14,
    ...shadow,
  },
  image: { width: '100%', height: '100%' },
  imageOut: { opacity: 0.45 },
  noImage: { alignItems: 'center', gap: 8 },
  noImageText: { fontSize: 13, color: colors.textFaint, fontFamily: fonts.body },
  categoryChip: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  categoryText: { fontSize: 11, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', fontFamily: fonts.label },
  infoCard: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 20,
    ...shadow,
  },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.6, textTransform: 'uppercase', color: colors.accent, fontFamily: fonts.label },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800', color: colors.text, marginTop: 7, fontFamily: fonts.display },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 11 },
  stockHint: { fontSize: 13, color: colors.textFaint, fontFamily: fonts.body },
  description: { fontSize: 15, lineHeight: 22, color: colors.textMuted, marginTop: 14, fontFamily: fonts.body },
  price: { fontSize: 29, fontWeight: '800', color: colors.text, marginTop: 18, fontFamily: fonts.display },
  buyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  guestNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, marginTop: 14 },
  guestNoteText: { flex: 1, fontSize: 13, lineHeight: 18, color: '#8F6100', fontFamily: fonts.body },
  perks: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.borderSoft, gap: 11 },
  perkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  perkText: { fontSize: 14, color: colors.textMuted, fontFamily: fonts.body },
  relatedSection: { marginTop: 22 },
  relatedTitle: { fontSize: 19, fontWeight: '800', color: colors.text, marginBottom: 12, fontFamily: fonts.headline },
  relatedList: { gap: 12, paddingRight: 4 },
  relatedCard: { width: 176 },
})
