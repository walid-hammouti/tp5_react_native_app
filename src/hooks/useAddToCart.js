import { useCallback } from 'react'
import { Alert } from 'react-native'
import { router } from 'expo-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { consumePendingCartItem, savePendingCartItem } from '../lib/pendingCart'

/**
 * The single guarded entry-point for adding to the cart — mobile port of
 * tp4 frontend/src/hooks/useAddToCart.js:
 *
 * - Signed-in user  -> item is added, success toast is shown.
 * - Guest           -> nothing is added; a sign-in prompt explains why, the
 *                      product is remembered for 30 min, and
 *                      `resumePendingCartItem()` adds it after authentication.
 * - Out of stock    -> error toast, nothing happens.
 */
export function useAddToCart() {
  const { addToCart, addToCartForUser } = useCart()
  const { isAuthenticated } = useAuth()
  const toast = useToast()

  const addToCartGuarded = useCallback(
    (product, qty = 1) => {
      if (!product?._id) return false

      if (product.stock != null && Number(product.stock) < 1) {
        toast.error('Out of stock', `"${product.name}" is currently unavailable.`)
        return false
      }

      if (!isAuthenticated) {
        Alert.alert(
          'Sign in to add to cart',
          `Sign in to add "${product.name}" to your cart — we'll add it automatically right after you do.`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Create account',
              onPress: async () => {
                await savePendingCartItem(product, qty)
                router.push({ pathname: '/register', params: { reason: 'add-to-cart' } })
              },
            },
            {
              text: 'Sign in',
              onPress: async () => {
                await savePendingCartItem(product, qty)
                router.push({ pathname: '/login', params: { reason: 'add-to-cart' } })
              },
            },
          ]
        )
        return false
      }

      const added = addToCart(product, qty)
      if (added) toast.success('Added to cart', product.name)
      return added
    },
    [addToCart, isAuthenticated, toast]
  )

  /** Call after a successful login with the freshly returned user object. */
  const resumePendingCartItem = useCallback(
    async (user) => {
      const pending = await consumePendingCartItem()
      if (!pending?.product?._id || !user) return false
      const added = await addToCartForUser(user, pending.product, pending.qty)
      if (added) toast.success('Added to your cart', pending.product.name)
      return added
    },
    [addToCartForUser, toast]
  )

  return { addToCartGuarded, resumePendingCartItem, isAuthenticated }
}
