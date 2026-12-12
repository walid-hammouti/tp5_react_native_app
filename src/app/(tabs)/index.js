import { useCallback, useMemo, useState } from 'react'
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect } from 'expo-router'
import ProductCard from '../../components/ProductCard'
import Banner from '../../components/Banner'
import StateViews, { ErrorState } from '../../components/StateViews'
import { ProductCardSkeleton } from '../../components/Skeletons'
import { fetchProducts } from '../../api/services'
import { useAuth } from '../../context/AuthContext'
import { colors, fonts, radius, shadow } from '../../theme'

const SORTS = [
  { key: 'default', label: 'Featured' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'name', label: 'Name: A to Z' },
  { key: 'stock', label: 'Most in stock' },
]

// Shop / product list — mobile adaptation of tp4 frontend/src/pages/Home.jsx:
// same API call (GET /api/products), same client-side search + category
// filter + sorting rules, same loading/error/empty states, pull-to-refresh.
export default function ShopScreen() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('default')

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else if (products.length === 0) setLoading(true)
    setError('')
    try {
      const data = await fetchProducts()
      setProducts(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Refetch whenever the shop tab regains focus (e.g. after an admin edit),
  // but keep the already-loaded list on screen instead of flashing skeletons.
  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  const categories = useMemo(() => {
    const counts = new Map()
    for (const p of products) {
      const c = p.category || 'uncategorized'
      counts.set(c, (counts.get(c) || 0) + 1)
    }
    return [{ name: 'all', count: products.length }, ...[...counts.entries()].map(([name, count]) => ({ name, count }))]
  }, [products])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products
      .filter((p) => category === 'all' || (p.category || 'uncategorized') === category)
      .filter(
        (p) =>
          !term ||
          p.name.toLowerCase().includes(term) ||
          (p.description || '').toLowerCase().includes(term)
      )
      .slice()
      .sort((a, b) => {
        if (sort === 'price-asc') return a.price - b.price
        if (sort === 'price-desc') return b.price - a.price
        if (sort === 'name') return a.name.localeCompare(b.name)
        if (sort === 'stock') return b.stock - a.stock
        return 0
      })
  }, [products, search, category, sort])

  const hasActiveFilters = search.trim() !== '' || category !== 'all'
  const clearFilters = () => {
    setSearch('')
    setCategory('all')
  }

  const header = (
    <View>
      {/* Hero (compact version of the web hero) */}
      <View style={styles.hero}>
        <View style={styles.heroChip}>
          <Ionicons name="sparkles-outline" size={13} color="#4DB6AC" />
          <Text style={styles.heroChipText}>Fresh from the catalog</Text>
        </View>
        <Text style={styles.heroTitle}>Find your next everyday essential.</Text>
        <Text style={styles.heroSub}>
          Browse the full catalog as a guest — and when something catches your eye, sign in and it lands in your
          cart automatically.
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{loading ? '…' : String(products.length)}</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{loading ? '…' : String(Math.max(categories.length - 1, 0))}</Text>
            <Text style={styles.statLabel}>Categories</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>$75+</Text>
            <Text style={styles.statLabel}>Free shipping</Text>
          </View>
        </View>
      </View>

      {!user && (
        <Banner
          kind="warning"
          style={styles.guestBanner}
          message="Browsing as a guest — you'll just need to sign in before adding items to your cart."
        />
      )}

      {/* Search + sort + categories toolbar */}
      <View style={styles.toolbar}>
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={colors.textFaint} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name or description…"
            placeholderTextColor={colors.textFaint}
            returnKeyType="search"
          />
          {!!search && (
            <Pressable onPress={() => setSearch('')} hitSlop={8} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={19} color={colors.textFaint} />
            </Pressable>
          )}
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          data={SORTS}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setSort(item.key)}
              style={[styles.sortChip, sort === item.key && styles.sortChipActive]}
            >
              <Text style={[styles.sortChipText, sort === item.key && styles.sortChipTextActive]}>{item.label}</Text>
            </Pressable>
          )}
        />

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          data={categories}
          keyExtractor={(item) => item.name}
          renderItem={({ item }) => {
            const active = category === item.name
            return (
              <Pressable
                onPress={() => setCategory(item.name)}
                style={[styles.categoryChip, active && styles.categoryChipActive]}
              >
                <Ionicons name="pricetag-outline" size={13} color={active ? '#FFF' : colors.textMuted} />
                <Text style={[styles.categoryText, active && styles.categoryTextActive]}>
                  {item.name === 'all' ? 'All products' : item.name}
                </Text>
                <View style={[styles.countBadge, active && styles.countBadgeActive]}>
                  <Text style={[styles.countText, active && styles.countTextActive]}>{item.count}</Text>
                </View>
              </Pressable>
            )
          }}
        />
      </View>

      {!loading && !error && (
        <Text style={styles.resultCount}>
          Showing <Text style={styles.resultStrong}>{visible.length}</Text> of {products.length} products
        </Text>
      )}
    </View>
  )

  if (loading && products.length === 0) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {header}
        <View style={styles.gridSkeleton}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.halfCell}>
              <ProductCardSkeleton />
            </View>
          ))}
        </View>
      </ScrollView>
    )
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.listContent}
      data={visible}
      numColumns={2}
      columnWrapperStyle={styles.row}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => <ProductCard product={item} style={styles.cardCell} />}
      ListHeaderComponent={header}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.accent} colors={[colors.accent]} />
      }
      ListEmptyComponent={
        error ? (
          <ErrorState message={error} onRetry={() => load(true)} />
        ) : (
          <StateViews
            icon="cube-outline"
            title="No products match your filters"
            message={hasActiveFilters ? 'Try a different search term or category.' : 'The catalog is empty right now — check back soon.'}
            actionLabel={hasActiveFilters ? 'Clear all filters' : null}
            onAction={clearFilters}
          />
        )
      }
    />
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  listContent: { padding: 16, paddingBottom: 28 },
  row: { gap: 12 },
  cardCell: { marginBottom: 12 },
  gridSkeleton: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  halfCell: { width: '48.5%' },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: 22,
    marginBottom: 14,
    ...shadow,
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  heroChipText: { color: '#4DB6AC', fontSize: 11, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase', fontFamily: fonts.label },
  heroTitle: { color: '#FFF', fontSize: 25, lineHeight: 30, fontWeight: '800', marginTop: 13, fontFamily: fonts.display },
  heroSub: { color: '#CFD8DC', fontSize: 13.5, lineHeight: 19, marginTop: 8, fontFamily: fonts.body },
  statsRow: { flexDirection: 'row', gap: 30, marginTop: 18 },
  statValue: { color: '#FFF', fontSize: 21, fontWeight: '800', fontFamily: fonts.display },
  statLabel: { color: '#4DB6AC', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 2, fontFamily: fonts.label },
  guestBanner: { marginBottom: 14 },
  toolbar: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 12,
    ...shadow,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.md,
    paddingHorizontal: 13,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: colors.text, paddingVertical: 12, fontFamily: fonts.body },
  chipRow: { gap: 8, paddingVertical: 10, paddingRight: 4 },
  sortChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  sortChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  sortChipText: { fontSize: 12.5, fontWeight: '600', color: colors.textMuted, fontFamily: fonts.label },
  sortChipTextActive: { color: '#FFF' },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  categoryChipActive: { backgroundColor: colors.accent },
  categoryText: { fontSize: 13, fontWeight: '700', color: colors.textMuted, textTransform: 'capitalize', fontFamily: fonts.label },
  categoryTextActive: { color: '#FFF' },
  countBadge: { backgroundColor: '#FFF', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 1 },
  countBadgeActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  countText: { fontSize: 11, fontWeight: '700', color: colors.textMuted, fontFamily: fonts.label },
  countTextActive: { color: '#FFF' },
  resultCount: { fontSize: 13, color: colors.textMuted, marginBottom: 12, fontFamily: fonts.body },
  resultStrong: { fontWeight: '800', color: colors.text, fontFamily: fonts.title },
})
