import React, { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import BRAND_CONFIG from '../config/brand'

/**
 * SmartImage renders clothing photography with lazy loading and an editorial fallback
 * if an external network image fails to load.
 */
export default function SmartImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  aspectClass = '',
}) {
  const [failed, setFailed] = useState(false)

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-brand-muted text-brand-subtle ${aspectClass} ${className}`}
        role="img"
        aria-label={alt || 'Apparel image'}
      >
        <ShoppingBag className="w-8 h-8 mb-2 opacity-40" />
        <span className="text-xs font-medium px-3 text-center line-clamp-2 opacity-75">
          {alt || `${BRAND_CONFIG.name} Apparel`}
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
