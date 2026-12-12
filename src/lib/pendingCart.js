import { storageGet, storageRemove, storageSet } from './storage'

// Remembers "the item a guest tried to add" so it can be added automatically
// right after they sign in / register + sign in.
// Mobile port of tp4 frontend/src/lib/pendingCart.js (sessionStorage -> AsyncStorage).
const KEY = 'pendingCartItem'
const MAX_AGE_MS = 30 * 60 * 1000 // 30 minutes

export async function savePendingCartItem(product, qty = 1) {
  if (!product?._id) return
  await storageSet(KEY, {
    product: {
      _id: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl || '',
      stock: product.stock ?? 0,
      category: product.category || '',
    },
    qty: Math.max(1, Number(qty) || 1),
    savedAt: Date.now(),
  })
}

export async function peekPendingCartItem() {
  const parsed = await storageGet(KEY)
  if (!parsed?.product?._id) return null
  if (Date.now() - (parsed.savedAt || 0) > MAX_AGE_MS) {
    await storageRemove(KEY)
    return null
  }
  return parsed
}

export async function consumePendingCartItem() {
  const pending = await peekPendingCartItem()
  await storageRemove(KEY)
  return pending
}

export async function clearPendingCartItem() {
  await storageRemove(KEY)
}
