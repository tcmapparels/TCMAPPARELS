import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authService, orderService } from '../services/api'

const AuthContext = createContext(null)
const USER_KEY = 'tcmapparels_user'
const TOKEN_KEY = 'tcmapparels_auth_token'
const ORDERS_KEY = 'tcmapparels_orders'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }, [user])

  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials)
    localStorage.setItem(TOKEN_KEY, res.token)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (payload) => {
    const res = await authService.register(payload)
    localStorage.setItem(TOKEN_KEY, res.token)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback((updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [])

  const addAddress = useCallback((newAddress) => {
    setUser((prev) => {
      if (!prev) return prev
      const addresses = prev.addresses || []
      const entry = {
        ...newAddress,
        id: `ADDR-${Date.now()}`,
        isDefault: addresses.length === 0 || Boolean(newAddress.isDefault),
      }
      const normalized = entry.isDefault
        ? addresses.map((a) => ({ ...a, isDefault: false }))
        : addresses
      return { ...prev, addresses: [entry, ...normalized] }
    })
  }, [])

  const removeAddress = useCallback((addressId) => {
    setUser((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        addresses: (prev.addresses || []).filter((a) => a.id !== addressId),
      }
    })
  }, [])

  const placeOrder = useCallback(async (orderPayload) => {
    const created = await orderService.createOrder(orderPayload)
    const existing = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]')
    localStorage.setItem(ORDERS_KEY, JSON.stringify([created, ...existing]))
    return created
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        removeAddress,
        placeOrder,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
