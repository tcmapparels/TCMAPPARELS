import React from 'react'
import { ArrowUpDown } from 'lucide-react'

const SORT_OPTIONS = [
  { value: 'popular', label: 'Popularity' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

export default function SortDropdown({ value, onChange }) {
  return (
    <div className="inline-flex items-center gap-2">
      <label htmlFor="product-sort" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-brand-subtle">
        <ArrowUpDown className="w-3.5 h-3.5" />
        Sort by:
      </label>
      <select
        id="product-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Sort products"
        className="text-xs sm:text-sm font-medium bg-brand-surface border border-brand-border rounded-md px-3 py-2 text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-ink"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
