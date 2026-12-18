import React from 'react'
import { RotateCcw } from 'lucide-react'
import PriceFilter from './PriceFilter'

export default function FilterSidebar({
  filters,
  onFilterChange,
  onReset,
  availableCategories = [],
  availableSizes = [],
  availableColors = [],
  hideGenderFilter = false,
}) {
  const toggleArrayValue = (key, value) => {
    const current = filters[key] || []
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onFilterChange(key, next)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-brand-border">
        <h2 className="font-display text-base font-bold text-brand-ink">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-brand-accent hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear all
        </button>
      </div>

      {/* Gender Filter */}
      {!hideGenderFilter && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-ink mb-3">
            Collection
          </h3>
          <div className="space-y-2">
            {['All', 'Men', 'Women', 'Kids'].map((g) => (
              <label key={g} className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="gender-filter"
                  checked={filters.gender === g}
                  onChange={() => onFilterChange('gender', g)}
                  className="accent-brand-ink w-4 h-4"
                />
                <span className={filters.gender === g ? 'font-semibold text-brand-ink' : 'text-brand-subtle'}>
                  {g === 'All' ? 'All Collections' : g}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter */}
      {availableCategories.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-ink mb-3">
            Category
          </h3>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {availableCategories.map((cat) => {
              const checked = filters.categories.includes(cat)
              return (
                <label key={cat} className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleArrayValue('categories', cat)}
                    className="accent-brand-ink w-4 h-4 rounded"
                  />
                  <span className={checked ? 'font-semibold text-brand-ink' : 'text-brand-subtle'}>
                    {cat}
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Size Filter */}
      {availableSizes.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-ink mb-3">
            Size
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.map((size) => {
              const active = filters.sizes.includes(size)
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleArrayValue('sizes', size)}
                  className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
                    active
                      ? 'bg-brand-ink text-white border-brand-ink'
                      : 'bg-brand-surface text-brand-ink border-brand-border hover:border-brand-ink'
                  }`}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Color Filter */}
      {availableColors.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-brand-ink mb-3">
            Color
          </h3>
          <div className="flex flex-wrap gap-2">
            {availableColors.map((color) => {
              const active = filters.colors.includes(color.name)
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => toggleArrayValue('colors', color.name)}
                  title={color.name}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border transition-colors ${
                    active
                      ? 'bg-brand-ink text-white border-brand-ink'
                      : 'bg-brand-surface text-brand-subtle border-brand-border hover:border-brand-ink'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="truncate max-w-[90px]">{color.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Price Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-ink mb-3">
          Price Range
        </h3>
        <PriceFilter
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onMaxPriceChange={(val) => onFilterChange('maxPrice', val)}
          onRangeSelect={(min, max) => {
            onFilterChange('minPrice', min)
            onFilterChange('maxPrice', max)
          }}
        />
      </div>

      {/* Availability Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-ink mb-2.5">
          Availability
        </h3>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onFilterChange('inStockOnly', e.target.checked)}
            className="accent-brand-ink w-4 h-4 rounded"
          />
          <span className="text-brand-subtle">In Stock Only</span>
        </label>
      </div>
    </div>
  )
}
