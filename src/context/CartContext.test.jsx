
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

import { CartProvider, useCart } from './CartContext'
import { cartService } from '../services/api'

vi.mock('../services/api', () => ({
  cartService: {
    addItem: vi.fn(() => Promise.resolve()),
    updateItem: vi.fn(() => Promise.resolve()),
    removeItem: vi.fn(() => Promise.resolve()),
  },
}))

const product = {
  id: 101,
  name: 'Classic Cotton T-Shirt',
  category: 'T-Shirts',
  price: 1000,
  originalPrice: 1200,
  stock: 10,
  images: ['/images/tshirt.jpg'],
  availableSizes: ['M', 'L'],
  availableColors: [
    { name: 'Black', hex: '#000000' },
  ],
}

function setupCart() {
  return renderHook(() => useCart(), {
    wrapper: ({ children }) => (
      <CartProvider>{children}</CartProvider>
    ),
  })
}

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('should initially have an empty cart', () => {
    const { result } = setupCart()

    expect(result.current.items).toHaveLength(0)
    expect(result.current.totals.total).toBe(0)
  })

  it('should add a product to the cart', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 1)
    })

    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].name).toBe(product.name)
    expect(result.current.items[0].quantity).toBe(1)
  })

  it('should increase quantity when the same product is added again', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 1)
      result.current.addToCart(product, 'M', 'Black', 2)
    })

    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].quantity).toBe(3)
  })

  it('should not exceed available stock', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 8)
      result.current.addToCart(product, 'M', 'Black', 5)
    })

    expect(result.current.items[0].quantity).toBe(10)
  })

  it('should update product quantity', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 1)
    })

    const lineId = result.current.items[0].lineId

    act(() => {
      result.current.updateQuantity(lineId, 3)
    })

    expect(result.current.items[0].quantity).toBe(3)
  })

  it('should not allow quantity below one', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 2)
    })

    const lineId = result.current.items[0].lineId

    act(() => {
      result.current.updateQuantity(lineId, 0)
    })

    expect(result.current.items[0].quantity).toBe(2)
  })

  it('should remove a product from the cart', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 1)
    })

    const lineId = result.current.items[0].lineId

    act(() => {
      result.current.removeFromCart(lineId)
    })

    expect(result.current.items).toHaveLength(0)
  })

  it('should calculate subtotal and shipping correctly', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 1)
    })

    expect(result.current.totals.subtotal).toBe(1000)
    expect(result.current.totals.productSavings).toBe(200)
    expect(result.current.totals.shippingFee).toBe(99)
    expect(result.current.totals.total).toBe(1099)
  })

  it('should apply the WELCOME10 coupon', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 1)
    })

    let couponResult

    act(() => {
      couponResult = result.current.applyCoupon('WELCOME10', 1000)
    })

    expect(couponResult.ok).toBe(true)
    expect(result.current.totals.couponDiscount).toBe(100)
    expect(result.current.totals.total).toBe(999)
  })

  it('should reject an invalid coupon', () => {
    const { result } = setupCart()

    let couponResult

    act(() => {
      couponResult = result.current.applyCoupon('INVALID', 2000)
    })

    expect(couponResult.ok).toBe(false)
  })

  it('should clear all cart items', () => {
    const { result } = setupCart()

    act(() => {
      result.current.addToCart(product, 'M', 'Black', 2)
      result.current.clearCart()
    })

    expect(result.current.items).toHaveLength(0)
    expect(result.current.totals.total).toBe(0)
  })
})
