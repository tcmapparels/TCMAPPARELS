import { useEffect, useState } from 'react'

/**
 * Debounce hook for live search and filter inputs.
 */
export function useDebounce(value, delay = 250) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

export { useCart } from '../context/CartContext'
export { useWishlist } from '../context/WishlistContext'
export { useAuth } from '../context/AuthContext'
export { useToast } from '../context/ToastContext'
