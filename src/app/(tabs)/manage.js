import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import Banner from '../../components/Banner'
import PrimaryButton from '../../components/PrimaryButton'
import TextField from '../../components/TextField'
import StockBadge from '../../components/StockBadge'
import StateViews, { ErrorState } from '../../components/StateViews'
import { createProduct, deleteProduct, fetchProducts, updateProduct } from '../../api/services'
import { validateProduct } from '../../lib/validation'
import { formatPrice } from '../../lib/format'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { colors, fonts, radius, shadow } from '../../theme'

const emptyProduct = { name: '', description: '', price: '', category: '', imageUrl: '', stock: '0' }

// Admin product management — mobile port of tp4 frontend/src/pages/ManageProducts.jsx
// (route /manage-products). Only admins reach it here; POST/PUT/DELETE
// /api/products additionally require the admin JWT on the backend.
export default function ManageProductsScreen() {
  const { user, isAdmin, hydrated } = useAuth()
  const toast = useToast()
  const scrollRef = useRef(null)

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProduct)

  const load = useCallback(
    async (isRefresh = false) => {
      if (!isAdmin) {
        setLoading(false)
        return
      }
      if (isRefresh) setRefreshing(true)
      else setLoading(true)
      setError('')
      try {
        setItems(await fetchProducts())
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [isAdmin]
  )

  useEffect(() => {
    if (hydrated) load()
  }, [hydrated, load])

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  const edit = (product) => {
    setEditing(product._id)
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      category: product.category || '',
      imageUrl: product.imageUrl || '',
      stock: String(product.stock ?? 0),
    })
    setError('')
    scrollRef.current?.scrollTo({ y: 0, animated: true })
  }

  const cancel = () => {
    setEditing(null)
    setForm(emptyProduct)
    setError('')
  }

  const submit = async () => {
    if (saving) return
    const payload = {
      name: form.name.trim(),
      description: form.description,
      price: Number(form.price),
      category: form.category,
      imageUrl: form.imageUrl.trim(),
      stock: Number(form.stock),
    }
    const errors = validateProduct(payload)
    if (errors.length) {
      setError(errors.join(', '))
      return
    }
    setSaving(true)
    setError('')
    try {
      const wasEditing = Boolean(editing)
      const saved = editing ? await updateProduct(editing, payload) : await createProduct(payload)
      setItems((prev) => {
        const index = prev.findIndex((p) => p._id === saved._id)
        if (index >= 0) return prev.map((p) => (p._id === saved._id ? saved : p))
        return [saved, ...prev]
      })
      toast.success(wasEditing ? 'Product updated' : 'Product added', saved.name)
      cancel()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const destroy = async (product) => {
    Alert.alert('Delete product', `Delete "${product.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(product._id)
            setItems((prev) => prev.filter((p) => p._id !== product._id))
            if (editing === product._id) cancel()
            toast.info('Product deleted', product.name)
          } catch (err) {
            setError(err.message)
          }
        },
      },
    ])
  }

  // Guards (the tab is also hidden for non-admins in (tabs)/_layout.js).
  if (hydrated && !user) {
    return (
      <View style={styles.screen}>
        <StateViews
          icon="lock-closed-outline"
          title="Sign in to continue"
          message="Product management is administrator-only."
          actionLabel="Sign in"
          onAction={() => router.push('/login')}
        />
      </View>
    )
  }
  if (hydrated && user && !isAdmin) {
    return (
      <View style={styles.screen}>
        <StateViews
          icon="shield-outline"
          title="Administrators only"
          message="This account cannot change the catalog. The backend enforces the same rule (403) on the API."
          actionLabel="Back to shop"
          onAction={() => router.push('/')}
        />
      </View>
    )
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.accent} colors={[colors.accent]} />}
    >
      <Text style={styles.subtitle}>Only administrators can change the catalog. Changes appear in the shop immediately.</Text>

      {!!error && <Banner kind="error" message={error} style={styles.banner} />}

      {/* Add / edit form */}
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>{editing ? 'Edit product' : 'Add a new product'}</Text>
          {!!editing && (
            <View style={styles.editingBadge}>
              <Text style={styles.editingBadgeText}>Editing…</Text>
            </View>
          )}
        </View>

        <TextField label="Name *" value={form.name} onChangeText={set('name')} placeholder="Product name" autoCapitalize="sentences" />
        <TextField label="Price ($) *" value={form.price} onChangeText={set('price')} placeholder="0.00" keyboardType="decimal-pad" />
        <TextField label="Category" value={form.category} onChangeText={set('category')} placeholder="e.g. Electronics" autoCapitalize="sentences" />
        <TextField label="Stock" value={form.stock} onChangeText={set('stock')} placeholder="0" keyboardType="number-pad" />
        <TextField
          label="Image URL"
          value={form.imageUrl}
          onChangeText={set('imageUrl')}
          placeholder="https://…"
          autoCapitalize="none"
          keyboardType="url"
        />
        {!!form.imageUrl.trim() && form.imageUrl.trim().startsWith('http') && (
          <Image source={{ uri: form.imageUrl.trim() }} style={styles.preview} resizeMode="contain" />
        )}
        <TextField
          label="Description"
          value={form.description}
          onChangeText={set('description')}
          placeholder="Short description shown on the product page…"
          multiline
          autoCapitalize="sentences"
        />

        <PrimaryButton
          title={saving ? 'Saving…' : editing ? 'Update product' : 'Add product'}
          loading={saving}
          onPress={submit}
          icon={!saving && !editing && <Ionicons name="add" size={19} color="#FFF" />}
          style={styles.submitBtn}
        />
        {!!editing && (
          <PrimaryButton title="Cancel editing" variant="outline" onPress={cancel} disabled={saving} style={styles.cancelBtn} />
        )}
      </View>

      {/* Catalog */}
      <View style={styles.catalogHeader}>
        <Text style={styles.catalogTitle}>Catalog</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {items.length} product{items.length === 1 ? '' : 's'}
          </Text>
        </View>
      </View>

      {loading ? (
        <Text style={styles.loadingText}>Loading products from the API…</Text>
      ) : error && items.length === 0 ? (
        <ErrorState message={error} onRetry={() => load()} />
      ) : items.length === 0 ? (
        <StateViews icon="cube-outline" title="No products yet" message="Add your first one with the form above." />
      ) : (
        items.map((product) => (
          <View key={product._id} style={styles.row}>
            <View style={styles.thumb}>
              {product.imageUrl ? (
                <Image source={{ uri: product.imageUrl }} style={styles.thumbImage} resizeMode="contain" />
              ) : (
                <Ionicons name="image-outline" size={20} color={colors.textFaint} />
              )}
            </View>
            <View style={styles.rowMain}>
              <Text style={styles.rowName} numberOfLines={1}>
                {product.name}
              </Text>
              <Text style={styles.rowMeta}>
                {product.category || 'Uncategorized'} · {formatPrice(product.price)}
              </Text>
              <View style={styles.rowBadge}>
                <StockBadge stock={product.stock} />
              </View>
            </View>
            <View style={styles.rowActions}>
              <Pressable onPress={() => edit(product)} style={styles.editBtn} accessibilityLabel={`Edit ${product.name}`}>
                <Text style={styles.editBtnText}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => destroy(product)} style={styles.deleteBtn} accessibilityLabel={`Delete ${product.name}`}>
                <Ionicons name="trash-outline" size={14} color={colors.error} />
                <Text style={styles.deleteBtnText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 34 },
  subtitle: { fontSize: 13.5, lineHeight: 19, color: colors.textMuted, marginBottom: 14, fontFamily: fonts.body },
  banner: { marginBottom: 14 },
  formCard: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 18,
    ...shadow,
  },
  formHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 },
  formTitle: { fontSize: 17, fontWeight: '800', color: colors.text, fontFamily: fonts.headline },
  editingBadge: { backgroundColor: colors.accentSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  editingBadgeText: { fontSize: 12, fontWeight: '700', color: colors.accentDark, fontFamily: fonts.label },
  preview: {
    height: 110,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    marginBottom: 14,
  },
  submitBtn: { marginTop: 2 },
  cancelBtn: { marginTop: 10 },
  catalogHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 12 },
  catalogTitle: { fontSize: 18, fontWeight: '800', color: colors.text, fontFamily: fonts.headline },
  countBadge: { backgroundColor: colors.surfaceAlt, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 },
  countText: { fontSize: 12, fontWeight: '700', color: colors.textMuted, fontFamily: fonts.label },
  loadingText: { fontSize: 14, color: colors.textMuted, textAlign: 'center', paddingVertical: 26, fontFamily: fonts.body },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    padding: 12,
    marginBottom: 10,
    ...shadow,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 4,
  },
  thumbImage: { width: '100%', height: '100%' },
  rowMain: { flex: 1, minWidth: 0 },
  rowName: { fontSize: 14, fontWeight: '700', color: colors.text, fontFamily: fonts.title },
  rowMeta: { fontSize: 12.5, color: colors.textMuted, marginTop: 2, textTransform: 'capitalize', fontFamily: fonts.body },
  rowBadge: { marginTop: 5 },
  rowActions: { gap: 7, alignItems: 'stretch' },
  editBtn: {
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 6,
    alignItems: 'center',
  },
  editBtnText: { fontSize: 12.5, fontWeight: '700', color: colors.accentDark, fontFamily: fonts.label },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    justifyContent: 'center',
    backgroundColor: colors.errorSoft,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  deleteBtnText: { fontSize: 12.5, fontWeight: '700', color: colors.error, fontFamily: fonts.label },
})
