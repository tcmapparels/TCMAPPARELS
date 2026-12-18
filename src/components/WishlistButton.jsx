import React from 'react'
import { Heart } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'

export default function WishlistButton({ product, className = '', showLabel = false }) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { showToast } = useToast()
  const active = isWishlisted(product.id)

  const handleClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const added = toggleWishlist(product)
    showToast(
      added ? `${product.name} added to wishlist` : `${product.name} removed from wishlist`,
      'info'
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={active ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      aria-pressed={active}
      className={`inline-flex items-center justify-center gap-2 transition-colors ${className}`}
    >
      <Heart
        className={`w-4 h-4 transition-colors ${
          active ? 'fill-brand-accent text-brand-accent' : 'text-current'
        }`}
      />
      {showLabel && <span>{active ? 'Saved' : 'Wishlist'}</span>}
    </button>
  )
}
