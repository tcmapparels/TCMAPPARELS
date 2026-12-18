import React from 'react'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function AddToCartButton({
  product,
  selectedSize,
  selectedColor,
  quantity = 1,
  className = '',
  label = 'Add to Cart',
  onAdded,
}) {
  const { addToCart } = useCart()
  const { showToast } = useToast()
  const outOfStock = (product?.stock ?? 0) <= 0

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (outOfStock) return
    addToCart(product, selectedSize, selectedColor, quantity)
    showToast(`${product.name} added to cart`, 'success')
    if (onAdded) onAdded()
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={outOfStock}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <ShoppingBag className="w-4 h-4" />
      <span>{outOfStock ? 'Out of Stock' : label}</span>
    </button>
  )
}
