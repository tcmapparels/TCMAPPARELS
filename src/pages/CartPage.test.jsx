
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'

import CartPage from './CartPage'
import { useCart } from '../hooks/useStore'

vi.mock('../hooks/useStore', () => ({
  useCart: vi.fn(),
}))

vi.mock('../components/Breadcrumb', () => ({
  default: () => <div>Breadcrumb</div>,
}))

vi.mock('../components/CartItem', () => ({
  default: ({ item }) => <div>{item.name}</div>,
}))

vi.mock('../components/EmptyState', () => ({
  default: ({ title, actionLabel, actionTo }) => (
    <div>
      <h2>{title}</h2>
      <a href={actionTo}>{actionLabel}</a>
    </div>
  ),
}))

const totals = {
  itemCount: 2,
  subtotal: 2000,
  mrpTotal: 2400,
  productSavings: 400,
  couponDiscount: 0,
  shippingFee: 0,
  total: 2000,
  freeShippingRemaining: 0,
}

const cartItem = {
  lineId: '101__M__Black',
  name: 'Classic Cotton T-Shirt',
}

function LocationDisplay() {
  const location = useLocation()
  return <div data-testid="current-path">{location.pathname}</div>
}

function renderCartPage() {
  return render(
    <MemoryRouter initialEntries={['/cart']}>
      <Routes>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<h1>Checkout Page</h1>} />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>
  )
}

describe('CartPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should display the empty cart state', () => {
    useCart.mockReturnValue({
      items: [],
      totals: { ...totals, itemCount: 0, total: 0 },
      appliedCoupon: null,
      updateQuantity: vi.fn(),
      removeFromCart: vi.fn(),
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    })

    renderCartPage()

    expect(screen.getByText('Shopping Bag (0)')).toBeInTheDocument()
    expect(screen.getByText('Your shopping bag is empty')).toBeInTheDocument()
    expect(screen.getByText('Start Shopping')).toHaveAttribute('href', '/shop')
  })

  it('should display cart items and order summary', () => {
    useCart.mockReturnValue({
      items: [cartItem],
      totals,
      appliedCoupon: null,
      updateQuantity: vi.fn(),
      removeFromCart: vi.fn(),
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    })

    renderCartPage()

    expect(screen.getByText('Shopping Bag (2)')).toBeInTheDocument()
    expect(screen.getByText('Classic Cotton T-Shirt')).toBeInTheDocument()
    expect(screen.getByText('Order Summary')).toBeInTheDocument()
    expect(screen.getByText('Total Amount')).toBeInTheDocument()
  })

  it('should display the checkout button when cart has items', () => {
    useCart.mockReturnValue({
      items: [cartItem],
      totals,
      appliedCoupon: null,
      updateQuantity: vi.fn(),
      removeFromCart: vi.fn(),
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    })

    renderCartPage()

    expect(
      screen.getByRole('button', { name: /Proceed to Checkout/i })
    ).toBeInTheDocument()
  })

  it('should navigate to checkout when checkout button is clicked', () => {
    useCart.mockReturnValue({
      items: [cartItem],
      totals,
      appliedCoupon: null,
      updateQuantity: vi.fn(),
      removeFromCart: vi.fn(),
      applyCoupon: vi.fn(),
      removeCoupon: vi.fn(),
    })

    renderCartPage()

    fireEvent.click(
      screen.getByRole('button', { name: /Proceed to Checkout/i })
    )

    expect(screen.getByText('Checkout Page')).toBeInTheDocument()
    expect(screen.getByTestId('current-path')).toHaveTextContent('/checkout')
  })
})
