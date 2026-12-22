
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import ProductCard from './ProductCard'

vi.mock('./SmartImage', () => ({
  default: ({ alt }) => <img alt={alt} />,
}))

vi.mock('./WishlistButton', () => ({
  default: () => <button type="button">Wishlist</button>,
}))

vi.mock('./AddToCartButton', () => ({
  default: ({ label }) => (
    <button type="button">{label}</button>
  ),
}))

const product = {
  id: 101,
  name: 'Classic Cotton T-Shirt',
  gender: 'Men',
  category: 'T-Shirts',
  price: 799,
  originalPrice: 999,
  rating: 4.5,
  discount: 20,
  isNew: true,
  images: ['/images/tshirt.jpg'],
  availableSizes: ['M', 'L'],
  availableColors: [
    { name: 'Black', hex: '#000000' },
  ],
}

function renderProductCard() {
  return render(
    <MemoryRouter>
      <ProductCard product={product} />
    </MemoryRouter>
  )
}

describe('ProductCard', () => {
  it('should display the product name', () => {
    renderProductCard()

    expect(
      screen.getByText('Classic Cotton T-Shirt')
    ).toBeInTheDocument()
  })

  it('should display the product rating', () => {
    renderProductCard()

    expect(screen.getByText('4.5')).toBeInTheDocument()
  })

  it('should display the New badge', () => {
    renderProductCard()

    expect(screen.getByText('New')).toBeInTheDocument()
  })

  it('should display the discount badge', () => {
    renderProductCard()

    expect(screen.getByText('-20%')).toBeInTheDocument()
  })

  it('should display the original price', () => {
    renderProductCard()

    expect(screen.getByText(/999/)).toBeInTheDocument()
  })

  it('should link to the correct product page', () => {
    renderProductCard()

    const links = screen.getAllByRole('link', {
      name: /Classic Cotton T-Shirt/i,
    })

    expect(links[0]).toHaveAttribute(
      'href',
      '/product/101'
    )
  })

  it('should display the quick add button', () => {
    renderProductCard()

    expect(
      screen.getByRole('button', {
        name: 'Quick Add (M)',
      })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Add to Bag',
      })
    ).toBeInTheDocument()
  })
})
