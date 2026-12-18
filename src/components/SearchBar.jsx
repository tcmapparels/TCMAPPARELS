import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import productsData from '../data/products.json'
import SmartImage from './SmartImage'
import { formatPrice } from '../utils/formatters'
import { useDebounce } from '../hooks/useStore'

export default function SearchBar({ className = '', onSubmitDone, autoFocus = false }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const debouncedQuery = useDebounce(query, 180)
  const wrapperRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const suggestions = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()
    if (!q) return []
    return productsData
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.gender.toLowerCase().includes(q)
      )
      .slice(0, 5)
  }, [debouncedQuery])

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = query.trim()
    setOpen(false)
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/shop')
    }
    if (onSubmitDone) onSubmitDone()
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search className="w-4 h-4 text-brand-subtle absolute left-3.5 pointer-events-none" />
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          placeholder="Search shirts, kurtis, hoodies, denim..."
          aria-label="Search clothing products"
          className="w-full pl-10 pr-9 py-2 text-sm bg-brand-muted/75 border border-brand-border rounded-lg text-brand-ink placeholder:text-brand-subtle/80 focus:outline-none focus:bg-brand-surface focus:border-brand-ink transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 p-1 text-brand-subtle hover:text-brand-ink"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </form>

      {/* Live Suggestions Dropdown */}
      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-brand-surface border border-brand-border rounded-xl shadow-elevated z-50 overflow-hidden">
          {suggestions.length > 0 ? (
            <>
              <div className="divide-y divide-brand-border">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      setQuery('')
                      navigate(`/product/${item.id}`)
                      if (onSubmitDone) onSubmitDone()
                    }}
                    className="w-full flex items-center gap-3 p-2.5 text-left hover:bg-brand-muted/70 transition-colors"
                  >
                    <SmartImage
                      src={item.images?.[0]}
                      alt={item.name}
                      className="w-11 h-14 object-cover rounded bg-brand-muted shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-brand-ink truncate">{item.name}</p>
                      <p className="text-xs text-brand-subtle">
                        {item.gender} • {item.category}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-brand-ink shrink-0">
                      {formatPrice(item.price)}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 px-3 text-xs font-semibold text-center bg-brand-muted text-brand-accent hover:bg-brand-accentSoft transition-colors"
              >
                View all results for &ldquo;{query.trim()}&rdquo;
              </button>
            </>
          ) : (
            <div className="p-4 text-center text-sm text-brand-subtle">
              No matching garments found for &ldquo;{query.trim()}&rdquo;
            </div>
          )}
        </div>
      )}
    </div>
  )
}
