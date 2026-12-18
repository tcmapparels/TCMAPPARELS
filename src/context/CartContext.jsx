import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import BRAND_CONFIG from '../config/brand'
import { cartService } from '../services/api'

const CartContext = createContext(null)
const CART_STORAGE_KEY = 'tcmapparels_cart'
const COUPON_STORAGE_KEY = 'tcmapparels_coupon'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon))
    } else {
      localStorage.removeItem(COUPON_STORAGE_KEY)
    }
  }, [appliedCoupon])

  const addToCart = useCallback((product, selectedSize, selectedColor, quantity = 1) => {
    const size = selectedSize || product.availableSizes?.[0] || 'M'
    const colorName =
      typeof selectedColor === 'string'
        ? selectedColor
        : selectedColor?.name || product.availableColors?.[0]?.name || 'Default'
    const colorHex =
      typeof selectedColor === 'object'
        ? selectedColor?.hex
        : product.availableColors?.find((c) => c.name === colorName)?.hex || '#141414'

    const lineId = `${product.id}__${size}__${colorName}`

    setItems((prev) => {
      const existing = prev.find((item) => item.lineId === lineId)
      if (existing) {
        return prev.map((item) =>
          item.lineId === lineId
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock || 10) }
            : item
        )
      }
      return [
        ...prev,
        {
          lineId,
          productId: product.id,
          name: product.name,
          category: product.category,
          image: product.images?.[0] || '',
          price: product.price,
          originalPrice: product.originalPrice,
          size,
          color: colorName,
          colorHex,
          quantity,
          maxStock: product.stock || 10,
        },
      ]
    })

    cartService.addItem({ productId: product.id, size, color: colorName, quantity }).catch(() => {})
  }, [])

  const updateQuantity = useCallback((lineId, newQuantity) => {
    if (newQuantity < 1) return
    setItems((prev) =>
      prev.map((item) =>
        item.lineId === lineId
          ? { ...item, quantity: Math.min(newQuantity, item.maxStock || 10) }
          : item
      )
    )
    cartService.updateItem(lineId, { quantity: newQuantity }).catch(() => {})
  }, [])

  const removeFromCart = useCallback((lineId) => {
    setItems((prev) => prev.filter((item) => item.lineId !== lineId))
    cartService.removeItem(lineId).catch(() => {})
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setAppliedCoupon(null)
  }, [])

  const applyCoupon = useCallback((codeInput, currentSubtotal) => {
    const code = String(codeInput || '').trim().toUpperCase()
    if (!code) {
      return { ok: false, message: 'Please enter a coupon code.' }
    }
    const coupon = BRAND_CONFIG.coupons[code]
    if (!coupon) {
      return { ok: false, message: `Invalid coupon "${code}". Try WELCOME10 or TCM250.` }
    }
    if (currentSubtotal < coupon.minOrder) {
      return {
        ok: false,
        message: `Minimum order of ₹${coupon.minOrder.toLocaleString('en-IN')} required for ${code}.`,
      }
    }
    setAppliedCoupon(coupon)
    return { ok: true, message: `Coupon ${code} applied (${coupon.label}).` }
  }, [])

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null)
  }, [])

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const mrpTotal = items.reduce(
      (sum, item) => sum + (item.originalPrice || item.price) * item.quantity,
      0
    )
    const productSavings = Math.max(0, mrpTotal - subtotal)

    let couponDiscount = 0
    if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
      couponDiscount =
        appliedCoupon.type === 'percent'
          ? Math.round((subtotal * appliedCoupon.value) / 100)
          : appliedCoupon.value
    }

    const discountedSubtotal = Math.max(0, subtotal - couponDiscount)
    const shippingFee =
      items.length === 0
        ? 0
        : discountedSubtotal >= BRAND_CONFIG.shipping.freeThreshold
        ? 0
        : BRAND_CONFIG.shipping.standardFee

    const total = discountedSubtotal + shippingFee

    return {
      itemCount,
      subtotal,
      mrpTotal,
      productSavings,
      couponDiscount,
      shippingFee,
      total,
      freeShippingRemaining: Math.max(0, BRAND_CONFIG.shipping.freeThreshold - discountedSubtotal),
    }
  }, [items, appliedCoupon])

  const value = {
    items,
    appliedCoupon,
    totals,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
