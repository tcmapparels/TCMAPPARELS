
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

import AddToCartButton from './AddToCartButton'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

vi.mock('../context/CartContext', () => ({
  useCart: vi.fn(),
}))

vi.mock('../context/ToastContext', () => ({
  useToast: vi.fn(),
}))

describe('AddToCartButton', () => {
  const mockAddToCart = vi.fn()
  const mockShowToast = vi.fn()

  const product = {
    id: 101,
    name: 'Classic Cotton T-Shirt',
    price: 799,
    stock: 10,
  }

  beforeEach(() => {
    vi.clearAllMocks()

    useCart.mockReturnValue({
      addToCart: mockAddToCart,
    })

    useToast.mockReturnValue({
      showToast: mockShowToast,
    })
  })

  it('should display Add to Cart button', () => {
    render(<AddToCartButton product={product} />)

    expect(
      screen.getByRole('button', { name: 'Add to Cart' })
    ).toBeInTheDocument()
  })

  it('should add product to cart when clicked', () => {
    render(
      <AddToCartButton
        product={product}
        selectedSize="L"
        selectedColor="Black"
        quantity={2}
      />
    )

    fireEvent.click(screen.getByRole('button'))

    expect(mockAddToCart).toHaveBeenCalledWith(
      product,
      'L',
      'Black',
      2
    )
  })

  it('should show success notification', () => {
    render(<AddToCartButton product={product} />)

    fireEvent.click(screen.getByRole('button'))

    expect(mockShowToast).toHaveBeenCalledWith(
      'Classic Cotton T-Shirt added to cart',
      'success'
    )
  })

  it('should call onAdded callback after adding product', () => {
    const mockOnAdded = vi.fn()

    render(
      <AddToCartButton
        product={product}
        onAdded={mockOnAdded}
      />
    )

    fireEvent.click(screen.getByRole('button'))

    expect(mockOnAdded).toHaveBeenCalledTimes(1)
  })

  it('should disable button when product is out of stock', () => {
    const outOfStockProduct = {
      ...product,
      stock: 0,
    }

    render(<AddToCartButton product={outOfStockProduct} />)

    const button = screen.getByRole('button', {
      name: 'Out of Stock',
    })

    expect(button).toBeDisabled()

    fireEvent.click(button)

    expect(mockAddToCart).not.toHaveBeenCalled()
    expect(mockShowToast).not.toHaveBeenCalled()
  })
})
