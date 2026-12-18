import React from 'react'
import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 10,
  compact = false,
}) {
  const heightClass = compact ? 'h-8' : 'h-10'
  const btnWidth = compact ? 'w-8' : 'w-10'

  return (
    <div
      className={`inline-flex items-center border border-brand-border rounded-md bg-brand-surface ${heightClass}`}
      role="group"
      aria-label="Quantity selector"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-brand-ink hover:bg-brand-muted disabled:opacity-35 disabled:cursor-not-allowed transition-colors`}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="px-3 text-sm font-semibold tabular-nums min-w-[2rem] text-center">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-brand-ink hover:bg-brand-muted disabled:opacity-35 disabled:cursor-not-allowed transition-colors`}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
