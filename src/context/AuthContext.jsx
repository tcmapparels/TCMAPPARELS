
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../config/firebase'

import { firebaseAuthService } from '../services/firebaseAuth'
import { firebaseUserService } from '../services/firebaseUser'
import { authService, orderService } from '../services/api'

const AuthContext = createContext(null)

const USER_KEY = 'tcmapparels_user'
const TOKEN_KEY = 'tcmapparels_auth_token'
const ORDERS_KEY = 'tcmapparels_orders'

const USE_FIREBASE_AUTH =
  import.meta.env.VITE_USE_FIREBASE_AUTH === 'true'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (USE_FIREBASE_AUTH) return null

    try {
      const saved = localStorage.getItem(USER_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [authReady, setAuthReady] = useState(!USE_FIREBASE_AUTH)

  // Firebase session management
  useEffect(() => {
    if (!USE_FIREBASE_AUTH) return

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          setUser(null)
          return
        }

        let profile = await firebaseUserService.getProfile(firebaseUser.uid)

        if (!profile) {
          profile = await firebaseUserService.createProfile(firebaseUser)
        }

        setUser({
          ...profile,
          uid: firebaseUser.uid,
          id: firebaseUser.uid,
          fullName: profile.fullName || firebaseUser.displayName || '',
          email: firebaseUser.email || '',
          phone: profile.phone || '',
          addresses: profile.addresses || [],
        })
      } catch (error) {
        console.error('Firebase session error:', error)
        setUser(null)
      } finally {
        setAuthReady(true)
      }
    })

    return unsubscribe
  }, [])

  // Preserve existing local mock session
  useEffect(() => {
    if (USE_FIREBASE_AUTH) return

    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }, [user])

  const login = useCallback(async (credentials) => {
    if (USE_FIREBASE_AUTH) {
      const firebaseUser = await firebaseAuthService.login(credentials)

      let profile = await firebaseUserService.getProfile(firebaseUser.uid)

      if (!profile) {
        profile = await firebaseUserService.createProfile(firebaseUser)
      }

      const loggedInUser = {
        ...profile,
        uid: firebaseUser.uid,
        id: firebaseUser.uid,
        fullName: profile.fullName || firebaseUser.displayName || '',
        email: firebaseUser.email || '',
        phone: profile.phone || '',
        addresses: profile.addresses || [],
      }

      setUser(loggedInUser)
      return loggedInUser
    }

    const res = await authService.login(credentials)
    localStorage.setItem(TOKEN_KEY, res.token)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (payload) => {
    if (USE_FIREBASE_AUTH) {
      const firebaseUser = await firebaseAuthService.register(payload)

      const profile = await firebaseUserService.createProfile(firebaseUser, {
        fullName: payload.fullName,
        phone: payload.phone,
      })

      const registeredUser = {
        ...profile,
        uid: firebaseUser.uid,
        id: firebaseUser.uid,
        fullName: payload.fullName,
        email: firebaseUser.email || payload.email,
        phone: payload.phone || '',
        addresses: [],
      }

      setUser(registeredUser)
      return registeredUser
    }

    const res = await authService.register(payload)
    localStorage.setItem(TOKEN_KEY, res.token)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    if (USE_FIREBASE_AUTH) {
      await firebaseAuthService.logout()
      setUser(null)
      return
    }

    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (USE_FIREBASE_AUTH) {
      if (!user) return

      await firebaseUserService.updateProfile(user.uid, updates)
      setUser((prev) => (prev ? { ...prev, ...updates } : prev))
      return
    }

    setUser((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [user])

  const addAddress = useCallback(async (newAddress) => {
    if (!user) return

    const addresses = user.addresses || []

    const entry = {
      ...newAddress,
      id: `ADDR-${Date.now()}`,
      isDefault: addresses.length === 0 || Boolean(newAddress.isDefault),
    }

    const normalized = entry.isDefault
      ? addresses.map((address) => ({ ...address, isDefault: false }))
      : addresses

    const updatedAddresses = [entry, ...normalized]

    if (USE_FIREBASE_AUTH) {
      await firebaseUserService.updateProfile(user.uid, {
        addresses: updatedAddresses,
      })
    }

    setUser((prev) =>
      prev ? { ...prev, addresses: updatedAddresses } : prev
    )
  }, [user])

  const removeAddress = useCallback(async (addressId) => {
    if (!user) return

    const updatedAddresses = (user.addresses || []).filter(
      (address) => address.id !== addressId
    )

    if (USE_FIREBASE_AUTH) {
      await firebaseUserService.updateProfile(user.uid, {
        addresses: updatedAddresses,
      })
    }

    setUser((prev) =>
      prev ? { ...prev, addresses: updatedAddresses } : prev
    )
  }, [user])

  const placeOrder = useCallback(async (orderPayload) => {
    const created = await orderService.createOrder(orderPayload)

    const existing = JSON.parse(
      localStorage.getItem(ORDERS_KEY) || '[]'
    )

    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify([created, ...existing])
    )

    return created
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authReady,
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

  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return ctx
}
