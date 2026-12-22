
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import CartItem from './CartItem'

vi.mock('./SmartImage', () => ({
  default: ({ alt }) => <img alt={alt} />,
}))

const item = {
  lineId: '101__M__Black',
  productId: 101,
  name: 'Classic Cotton T-Shirt',
  category: 'T-Shirts',
  image: '/images/tshirt.jpg',
  price: 1000,
  size: 'M',
  color: 'Black',
  colorHex: '#000000',
  quantity: 2,
  maxStock: 10,
}

function renderCartItem(props = {}) {
  const onUpdateQuantity = vi.fn()
  const onRemove = vi.fn()

  render(
    <MemoryRouter>
      <CartItem
        item={item}
        onUpdateQuantity={onUpdateQuantity}
        onRemove={onRemove}
        {...props}
      />
    </MemoryRouter>
  )

  return { onUpdateQuantity, onRemove }
}

describe('CartItem', () => {
  it('should display product information', () => {
    renderCartItem()

    expect(screen.getByText('Classic Cotton T-Shirt')).toBeInTheDocument()
    expect(screen.getByText('T-Shirts')).toBeInTheDocument()
    expect(screen.getByText('Size: M')).toBeInTheDocument()
    expect(screen.getByText('Black')).toBeInTheDocument()
  })

  it('should display the correct product link', () => {
    renderCartItem()

    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveAttribute('href', '/product/101')
  })

  it('should display the current quantity', () => {
    renderCartItem()

    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('should increase quantity when plus is clicked', () => {
    const { onUpdateQuantity } = renderCartItem()

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))

    expect(onUpdateQuantity).toHaveBeenCalledWith(item.lineId, 3)
  })

  it('should decrease quantity when minus is clicked', () => {
    const { onUpdateQuantity } = renderCartItem()

    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }))

    expect(onUpdateQuantity).toHaveBeenCalledWith(item.lineId, 1)
  })

  it('should disable decrease button when quantity is one', () => {
    renderCartItem({
      item: { ...item, quantity: 1 },
    })

    expect(
      screen.getByRole('button', { name: 'Decrease quantity' })
    ).toBeDisabled()
  })

  it('should disable increase button at maximum stock', () => {
    renderCartItem({
      item: { ...item, quantity: 10, maxStock: 10 },
    })

    expect(
      screen.getByRole('button', { name: 'Increase quantity' })
    ).toBeDisabled()
  })

  it('should remove the product when remove button is clicked', () => {
    const { onRemove } = renderCartItem()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remove Classic Cotton T-Shirt from bag',
      })
    )

    expect(onRemove).toHaveBeenCalledWith(item.lineId)
  })

  it('should display the correct item price', () => {
    renderCartItem()

    expect(screen.getByText(/₹2,000/)).toBeInTheDocument()
    expect(screen.getByText(/₹1,000 each/)).toBeInTheDocument()
  })
})
