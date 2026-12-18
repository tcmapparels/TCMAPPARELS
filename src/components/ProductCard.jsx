import React from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import SmartImage from './SmartImage'
import WishlistButton from './WishlistButton'
import AddToCartButton from './AddToCartButton'
import { formatPrice } from '../utils/formatters'

export default function ProductCard({ product }) {
  const mainImage = product.images?.[0]
  const hoverImage = product.images?.[1] || mainImage

  return (
    <article className="group flex flex-col bg-brand-surface border border-brand-border rounded-xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-300">
      <div className="relative aspect-[3/4] bg-brand-muted overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <SmartImage
            src={mainImage}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {hoverImage !== mainImage && (
            <SmartImage
              src={hoverImage}
              alt={`${product.name} alternate view`}
              className="hidden md:block absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 pointer-events-none">
          {product.isNew && (
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-brand-ink text-white rounded">
              New
            </span>
          )}
          {product.discount > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-brand-accent text-white rounded">
              -{product.discount}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <WishlistButton
          product={product}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-brand-ink shadow-sm backdrop-blur-sm"
        />

        {/* Quick Add Overlay on Desktop Hover */}
        <div className="hidden lg:block absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
          <AddToCartButton
            product={product}
            selectedSize={product.availableSizes?.[0]}
            selectedColor={product.availableColors?.[0]}
            className="w-full py-2.5 px-3 text-xs bg-brand-ink/95 text-white hover:bg-brand-accent shadow-md"
            label={`Quick Add (${product.availableSizes?.[0] || 'M'})`}
          />
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-medium uppercase tracking-wider text-brand-subtle">
            {product.gender} • {product.category}
          </span>
          <div className="flex items-center gap-1 text-xs text-brand-ink font-medium">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating}</span>
          </div>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="font-display text-sm sm:text-[15px] font-semibold text-brand-ink hover:text-brand-accent transition-colors line-clamp-1 mb-1.5"
        >
          {product.name}
        </Link>

        {/* Color Swatches Preview */}
        {product.availableColors?.length > 0 && (
          <div className="flex items-center gap-1.5 mb-2.5">
            {product.availableColors.slice(0, 4).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-3 h-3 rounded-full border border-brand-border"
                style={{ backgroundColor: c.hex }}
              />
            ))}
            {product.availableColors.length > 4 && (
              <span className="text-[10px] text-brand-subtle">+{product.availableColors.length - 4}</span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-sm sm:text-base font-bold text-brand-ink">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-brand-subtle line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Mobile Quick Add */}
        <div className="mt-3 lg:hidden">
          <AddToCartButton
            product={product}
            selectedSize={product.availableSizes?.[0]}
            selectedColor={product.availableColors?.[0]}
            className="w-full py-2 px-2.5 text-xs bg-brand-muted text-brand-ink hover:bg-brand-ink hover:text-white border border-brand-border"
            label="Add to Bag"
          />
        </div>
      </div>
    </article>
  )
}
