// Client-side validation mirroring the backend validators
// (tp4 backend/src/middleware/validate.js), so users get instant feedback
// with exactly the same rules the API enforces.

export function validateRegistration({ name, email, password }) {
  const errors = []
  if (typeof name !== 'string' || !name.trim()) errors.push('name is required')
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) errors.push('a valid email is required')
  if (typeof password !== 'string' || password.length < 6) errors.push('password must contain at least 6 characters')
  return errors
}

export function validateLogin({ email, password }) {
  const errors = []
  if (typeof email !== 'string' || !email.trim()) errors.push('email is required')
  if (typeof password !== 'string' || !password) errors.push('password is required')
  return errors
}

export function validateProduct({ name, description, price, category, imageUrl, stock }) {
  const errors = []
  if (typeof name !== 'string' || !name.trim()) errors.push('name is required')
  if (price === undefined || price === '' || !Number.isFinite(Number(price)) || Number(price) < 0)
    errors.push('price must be a number greater than or equal to 0')
  if (description !== undefined && typeof description !== 'string') errors.push('description must be a string')
  if (category !== undefined && typeof category !== 'string') errors.push('category must be a string')
  if (imageUrl !== undefined && (typeof imageUrl !== 'string' || (imageUrl && !/^https?:\/\//.test(imageUrl))))
    errors.push('imageUrl must be a valid http(s) URL')
  if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0))
    errors.push('stock must be a non-negative integer')
  return errors
}
