import axios from 'axios'
import productsData from '../data/products.json'
import ordersData from '../data/orders.json'
import categoriesData from '../data/categories.json'

/**
 * Axios Instance Configuration
 * Base URL reads from VITE_API_BASE_URL (.env / .env.example).
 * Member 2 (Backend Team) can switch VITE_USE_MOCK_API=false once endpoints are live.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach auth token automatically when Member 2's JWT auth is connected
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('tcmapparels_auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Simulated network latency for realistic mock behavior
const mockDelay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Product APIs (Provisional Contract for Member 2)
 * GET /api/products
 * GET /api/products/:id
 */
export const productService = {
  async getAll(params = {}) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get('/products', { params })
      return data
    }
    await mockDelay(150)
    return productsData
  },

  async getById(id) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get(`/products/${id}`)
      return data
    }
    await mockDelay(120)
    const found = productsData.find((p) => String(p.id) === String(id))
    if (!found) throw new Error('Product not found')
    return found
  },

  async getCategories() {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get('/categories')
      return data
    }
    return categoriesData
  },
}

/**
 * Authentication APIs (Provisional Contract for Member 2)
 * POST /api/auth/register
 * POST /api/auth/login
 * GET  /api/auth/me
 */
export const authService = {
  async login(credentials) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post('/auth/login', credentials)
      return data
    }
    await mockDelay(350)
    // Demo/mock user response
    return {
      token: 'mock-jwt-token-member2-integration-pending',
      user: {
        id: 'USR-1001',
        fullName: 'Aarav Sharma',
        email: credentials.email,
        phone: '+91 98765 43210',
        addresses: [
          {
            id: 'ADDR-1',
            label: 'Home',
            fullName: 'Aarav Sharma',
            phone: '9876543210',
            line1: '42, 12th Main Road, Indiranagar',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560038',
            isDefault: true,
          },
        ],
      },
    }
  },

  async register(payload) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post('/auth/register', payload)
      return data
    }
    await mockDelay(400)
    return {
      token: 'mock-jwt-token-member2-integration-pending',
      user: {
        id: `USR-${Date.now()}`,
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        addresses: [],
      },
    }
  },

  async getMe() {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get('/auth/me')
      return data
    }
    await mockDelay(150)
    const saved = localStorage.getItem('tcmapparels_user')
    return saved ? JSON.parse(saved) : null
  },
}

/**
 * Cart APIs (Provisional Contract for Member 2)
 * GET    /api/cart
 * POST   /api/cart
 * PUT    /api/cart/:id
 * DELETE /api/cart/:id
 */
export const cartService = {
  async getCart() {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get('/cart')
      return data
    }
    const saved = localStorage.getItem('tcmapparels_cart')
    return saved ? JSON.parse(saved) : []
  },

  async addItem(item) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post('/cart', item)
      return data
    }
    return item
  },

  async updateItem(id, payload) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.put(`/cart/${id}`, payload)
      return data
    }
    return payload
  },

  async removeItem(id) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.delete(`/cart/${id}`)
      return data
    }
    return { removed: id }
  },
}

/**
 * Order & Payment Integration APIs (Provisional Contract for Member 2 & Member 3)
 * POST /api/orders
 * GET  /api/orders
 * GET  /api/orders/:id
 */
export const orderService = {
  async createOrder(orderPayload) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post('/orders', orderPayload)
      return data
    }
    await mockDelay(450)
    // Clean integration point for Member 3 (Razorpay order creation & webhook verification)
    const newOrder = {
      id: `TCM-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      status: 'Order placed',
      paymentStatus: orderPayload.paymentMethod === 'cod' ? 'Pending (COD)' : 'Mock Paid (Razorpay Pending)',
      paymentMethod: orderPayload.paymentMethod,
      items: orderPayload.items,
      shippingAddress: orderPayload.shippingAddress,
      subtotal: orderPayload.subtotal,
      discount: orderPayload.discount,
      shippingFee: orderPayload.shippingFee,
      totalAmount: orderPayload.totalAmount,
      couponCode: orderPayload.couponCode || null,
      trackingSteps: [
        { label: 'Order placed', completed: true, timestamp: new Date().toISOString() },
        { label: 'Payment confirmed', completed: orderPayload.paymentMethod !== 'cod', timestamp: null },
        { label: 'Packed', completed: false, timestamp: null },
        { label: 'Shipped', completed: false, timestamp: null },
        { label: 'Out for delivery', completed: false, timestamp: null },
        { label: 'Delivered', completed: false, timestamp: null },
      ],
    }
    return newOrder
  },

  async getOrders() {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get('/orders')
      return data
    }
    await mockDelay(200)
    const customOrders = JSON.parse(localStorage.getItem('tcmapparels_orders') || '[]')
    return [...customOrders, ...ordersData]
  },

  async getOrderById(id) {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get(`/orders/${id}`)
      return data
    }
    await mockDelay(150)
    const all = await this.getOrders()
    return all.find((o) => String(o.id).toLowerCase() === String(id).toLowerCase()) || null
  },
}

export default apiClient
