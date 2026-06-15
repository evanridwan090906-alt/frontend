import axios from 'axios'

/**
 * api.js — ApexPOS Interface
 *
 * Konfigurasi Axios instance terpusat untuk semua request ke Laravel API.
 *
 * Fitur:
 * - baseURL otomatis mengarah ke http://127.0.0.1:8000
 * - Request interceptor: inject Bearer token dari localStorage
 * - Response interceptor: tangkap 401 Unauthorized → redirect ke login
 */

const api = axios.create({
  baseURL: 'https://backend-production-0045.up.railway.app',
  headers: {
    'Content-Type': 'application/json',
    'Accept':       'application/json',
  },
  timeout: 15000,
})

// =============================================================================
// REQUEST INTERCEPTOR — Inject Authorization Bearer Token
// =============================================================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('apexpos_token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// =============================================================================
// RESPONSE INTERCEPTOR — Handle Global Errors
// =============================================================================
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Token expired / tidak valid → paksa logout & redirect ke login
    if (error.response?.status === 401) {
      localStorage.removeItem('apexpos_token')
      localStorage.removeItem('apexpos_user')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

// =============================================================================
// ENDPOINT HELPERS — Fungsi ringkas per resource
// =============================================================================

/** Auth */
export const authAPI = {
  login:          (payload) => api.post('/api/auth/login', payload),
  register:       (payload) => api.post('/api/auth/register', payload),
  me:             ()        => api.get('/api/auth/me'),
  logout:         ()        => api.post('/api/auth/logout'),
}

/** Products */
export const productAPI = {
  list:   (params) => api.get('/api/products', { params }),
  show:   (id)     => api.get(`/api/products/${id}`),
  create: (data)   => api.post('/api/products', data),
  update: (id, data) => api.put(`/api/products/${id}`, data),
  delete: (id)     => api.delete(`/api/products/${id}`),
}

/** Transactions */
export const transactionAPI = {
  checkout: (payload) => api.post('/api/transactions/checkout', payload),
  list:     (params)  => api.get('/api/transactions', { params }),
  show:     (id)      => api.get(`/api/transactions/${id}`),
}

/** Stock Transfers */
export const transferAPI = {
  send:    (payload) => api.post('/api/transfers/send', payload),
  receive: (id, payload) => api.post(`/api/transfers/${id}/receive`, payload),
  list:    ()        => api.get('/api/transfers'),
  show:    (id)      => api.get(`/api/transfers/${id}`),
}

export default api
