import { useState } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import StockBadge from './StockBadge'
import AddToCartButton from './AddToCartButton'
import { formatPrice } from '../lib/format'
import { colors, fonts, radius, shadow } from '../theme'

// Mobile port of tp4 frontend/src/components/ProductCard.jsx:
// image + category chip + stock badge, name, description, price, add-to-cart.
export default function ProductCard({ product, style }) {
  const [imageFailed, setImageFailed] = useState(false)
  const outOfStock = product.stock != null && Number(product.stock) < 1
  const showImage = product.imageUrl && !imageFailed

  return (
    <Pressable
      onPress={() => router.push(`/product/${product._id}`)}
      accessibilityRole="button"
      accessibilityLabel={`View ${product.name}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <View style={styles.imageWrap}>
        {showImage ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={[styles.image, outOfStock && styles.imageOut]}
            resizeMode="contain"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.noImage}>
            <Ionicons name="image-outline" size={34} color={colors.textFaint} />
            <Text style={styles.noImageText}>No image</Text>
          </View>
        )}
        {!!product.category && (
          <View style={styles.categoryChip}>
            <Text style={styles.categoryText} numberOfLines={1}>
              {product.category}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        {!!product.description && (
          <Text style={styles.description} numberOfLines={2}>
            {product.description}
          </Text>
        )}
        <View style={styles.badgeRow}>
          <StockBadge stock={product.stock} />
        </View>
        <View style={styles.footer}>
          <View>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.stock != null && (
              <Text style={styles.stockHint}>{product.stock} available</Text>
            )}
          </View>
          <AddToCartButton product={product} variant="card" />
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  imageWrap: {
    height: 132,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  image: { width: '100%', height: '100%' },
  imageOut: { opacity: 0.45 },
  noImage: { alignItems: 'center', gap: 5 },
  noImageText: { fontSize: 12, color: colors.textFaint, fontFamily: fonts.body },
  categoryChip: {
    position: 'absolute',
    top: 9,
    left: 9,
    maxWidth: '62%',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  categoryText: { fontSize: 10.5, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', fontFamily: fonts.label },
  body: { padding: 13, flex: 1 },
  name: { fontSize: 14.5, lineHeight: 19, fontWeight: '700', color: colors.text, minHeight: 38, fontFamily: fonts.title },
  description: { fontSize: 12.5, lineHeight: 17, color: colors.textMuted, marginTop: 4, minHeight: 34, fontFamily: fonts.body },
  badgeRow: { marginTop: 7 },
  footer: {
    marginTop: 'auto',
    paddingTop: 11,
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 10,
  },
  price: { fontSize: 17, fontWeight: '800', color: colors.text, fontFamily: fonts.display },
  stockHint: { fontSize: 11, color: colors.textFaint, marginTop: 2, fontFamily: fonts.body },
})
