import React from 'react'

export default function SizeSelector({
  sizes = [],
  selectedSize,
  onSelect,
  onOpenSizeGuide,
}) {
  if (!sizes.length) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-sm font-medium text-brand-ink">
          Select Size: <span className="font-semibold">{selectedSize || 'Choose'}</span>
        </span>
        {onOpenSizeGuide && (
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="text-xs font-medium text-brand-accent underline hover:text-brand-accentHover"
          >
            Size Guide
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => {
          const active = selectedSize === size
          return (
            <button
              key={size}
              type="button"
              onClick={() => onSelect(size)}
              aria-pressed={active}
              className={`min-w-[3rem] px-3.5 py-2 text-sm font-medium rounded-md border transition-all ${
                active
                  ? 'bg-brand-ink text-white border-brand-ink shadow-sm'
                  : 'bg-brand-surface text-brand-ink border-brand-border hover:border-brand-ink'
              }`}
            >
              {size}
            </button>
          )
        })}
      </div>
    </div>
  )
}
