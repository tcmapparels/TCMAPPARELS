import React from 'react'
import { formatPrice } from '../utils/formatters'

const PRICE_RANGES = [
  { label: 'All Prices', min: 0, max: 10000 },
  { label: 'Under ₹1,500', min: 0, max: 1500 },
  { label: '₹1,500 – ₹2,500', min: 1500, max: 2500 },
  { label: '₹2,500 – ₹4,000', min: 2500, max: 4000 },
  { label: 'Above ₹4,000', min: 4000, max: 10000 },
]

export default function PriceFilter({ maxPrice, onMaxPriceChange, minPrice = 0, onRangeSelect }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-brand-subtle">
        <span>Up to</span>
        <span className="font-semibold text-brand-ink">{formatPrice(maxPrice)}</span>
      </div>
      <input
        type="range"
        min={500}
        max={6000}
        step={100}
        value={maxPrice}
        onChange={(e) => onMaxPriceChange(Number(e.target.value))}
        aria-label="Maximum price filter"
        className="w-full accent-brand-ink cursor-pointer"
      />
      <div className="flex flex-wrap gap-1.5 pt-1">
        {PRICE_RANGES.map((range) => {
          const active = minPrice === range.min && maxPrice === range.max
          return (
            <button
              key={range.label}
              type="button"
              onClick={() => onRangeSelect(range.min, range.max)}
              className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                active
                  ? 'bg-brand-ink text-white border-brand-ink'
                  : 'bg-brand-surface text-brand-subtle border-brand-border hover:border-brand-ink'
              }`}
            >
              {range.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
