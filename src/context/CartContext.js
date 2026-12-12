import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { storageGet, storageSet } from '../lib/storage'

// Mobile port of tp4 frontend/src/context/CartContext.jsx:
//  - the cart is stored per account (`cart:<userId>`, guests use `cart:guest`
//    and can never add items), so signing out never leaks a cart to another user
//  - quantities are capped by the product stock coming from the API
//  - the normalisation/merge rules are copied from the web implementation.
const CartContext = createContext(null)

function userIdOf(user) {
  if (!user) return null
  return user._id || user.id || user.email || 'user'
}

function cartKeyFor(user) {
  const id = userIdOf(user)
  return id ? `cart:${id}` : 'cart:guest'
}

function parseItems(raw) {
  return Array.isArray(raw) ? raw : []
}

function normalizeProduct(product) {
  return {
    id: product._id || product.id,
    title: product.name || product.title || 'Product',
    price: Number(product.price) || 0,
    image: product.imageUrl || product.image || '',
    stock: product.stock != null ? Number(product.stock) : undefined,
  }
}

function mergeItem(items, product, qty) {
  const incoming = normalizeProduct(product)
  if (!incoming.id) return items
  const amount = Math.max(1, Number(qty) || 1)
  const found = items.find((i) => i.id === incoming.id)
  if (!found) {
    const capped =
      incoming.stock != null && incoming.stock >= 0
        ? Math.min(amount, Math.max(incoming.stock, 0))
        : amount
    return capped > 0 ? [...items, { ...incoming, qty: capped }] : items
  }
  const max = incoming.stock != null ? incoming.stock : found.stock
  const nextQty = max != null ? Math.min(found.qty + amount, Math.max(max, 0)) : found.qty + amount
  return items.map((i) => (i.id === incoming.id ? { ...i, ...incoming, qty: nextQty } : i))
}

export function CartProvider({ children }) {
  const { user, hydrated } = useAuth()
  const ownerKey = cartKeyFor(user)
  const [items, setItems] = useState([])
  // Synchronous mirror of `items` (like the web CartContext refs) so back-to-back
  // adds in the same tick still merge into the latest cart instead of a stale one.
  const itemsRef = useRef([])
  const ownerKeyRef = useRef(ownerKey)
  ownerKeyRef.current = ownerKey

  // Load the cart belonging to whoever is signed in right now; signing out
  // swaps to the (empty) guest cart, signing in restores that user's cart.
  useEffect(() => {
    if (!hydrated) return
    let cancelled = false
    ;(async () => {
      const saved = parseItems(await storageGet(ownerKey))
      if (!cancelled) {
        itemsRef.current = saved
        setItems(saved)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [ownerKey, hydrated])

  // Persist every change under the current owner's key.
  const commit = useCallback(
    async (nextItems, key = ownerKeyRef.current) => {
      itemsRef.current = nextItems
      setItems(nextItems)
      await storageSet(key, nextItems)
    },
    []
  )

  const addToCart = useCallback(
    (product, qty = 1) => {
      if (!user) return false // guests are stopped earlier by useAddToCart
      const next = mergeItem(itemsRef.current, product, qty)
      if (next === itemsRef.current) return false
      commit(next)
      return true
    },
    [commit, user]
  )

  // Used right after login, when AuthContext state has updated but this
  // context may not have re-rendered yet: re-reads `user`'s stored cart
  // (the source of truth), merges, saves, and refreshes state if it's ours.
  const addToCartForUser = useCallback(
    async (targetUser, product, qty = 1) => {
      if (!targetUser) return false
      const key = cartKeyFor(targetUser)
      const current = parseItems(await storageGet(key))
      const next = mergeItem(current, product, qty)
      if (next === current) return false
      await storageSet(key, next)
      if (key === ownerKeyRef.current) {
        itemsRef.current = next
        setItems(next)
      }
      return true
    },
    []
  )

  const setQty = useCallback(
    (id, qty) => {
      const current = itemsRef.current
      const next =
        qty < 1
          ? current.filter((i) => i.id !== id)
          : current.map((i) => {
              if (i.id !== id) return i
              const capped = i.stock != null ? Math.min(qty, i.stock) : qty
              return { ...i, qty: Math.max(1, capped) }
            })
      commit(next)
    },
    [commit]
  )

  const removeFromCart = useCallback(
    (id) => commit(itemsRef.current.filter((i) => i.id !== id)),
    [commit]
  )

  const clearCart = useCallback(() => commit([]), [commit])

  const count = items.reduce((sum, i) => sum + i.qty, 0)
  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0)

  return (
    <CartContext.Provider
      value={{ items, count, total, addToCart, addToCartForUser, setQty, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
