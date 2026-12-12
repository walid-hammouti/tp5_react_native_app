import axios from 'axios'
import api, { apiError } from './client'
import { API_ORIGIN } from '../config'

// Every call unwraps the TP4 envelope { success, message, data, errors }
// exactly like the web Redux thunks (frontend/src/features/**).

export async function registerUser(form) {
  try {
    const response = await api.post('/auth/register', form)
    return response.data.data.user // note: registration returns no token (same as web)
  } catch (error) {
    throw new Error(apiError(error))
  }
}

export async function loginUser(form) {
  try {
    const response = await api.post('/auth/login', form)
    return response.data.data // { token, user }
  } catch (error) {
    throw new Error(apiError(error))
  }
}

export async function fetchProducts() {
  try {
    const response = await api.get('/products')
    return response.data.data.products
  } catch (error) {
    throw new Error(apiError(error))
  }
}

export async function fetchProduct(id) {
  try {
    const response = await api.get(`/products/${id}`)
    return response.data.data.product
  } catch (error) {
    throw new Error(apiError(error))
  }
}

export async function createProduct(product) {
  try {
    const response = await api.post('/products', product)
    return response.data.data.product
  } catch (error) {
    throw new Error(apiError(error))
  }
}

export async function updateProduct(id, product) {
  try {
    const response = await api.put(`/products/${id}`, product)
    return response.data.data.product
  } catch (error) {
    throw new Error(apiError(error))
  }
}

export async function deleteProduct(id) {
  try {
    await api.delete(`/products/${id}`)
    return id
  } catch (error) {
    throw new Error(apiError(error))
  }
}

/** GET /health on the TP4 backend root (outside /api). */
export async function checkHealth() {
  try {
    const response = await axios.get(`${API_ORIGIN}/health`, { timeout: 60000 })
    return response.data?.status === 'ok'
  } catch {
    return false
  }
}
