// Ported unchanged from tp4 frontend/src/lib/format.js
export const FREE_SHIPPING_THRESHOLD = 75
export const SHIPPING_FEE = 4.99

export function formatPrice(value) {
  return `$${Number(value || 0).toFixed(2)}`
}

export function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || '?'
  )
}
