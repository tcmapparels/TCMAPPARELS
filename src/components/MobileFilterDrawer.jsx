import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import FilterSidebar from './FilterSidebar'

export default function MobileFilterDrawer({
  isOpen,
  onClose,
  resultCount,
  ...filterProps
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Product filters">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-xs bg-brand-surface h-full flex flex-col shadow-elevated">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-brand-border">
          <span className="font-display font-bold text-base">Filter Products</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="p-1.5 rounded-md hover:bg-brand-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <FilterSidebar {...filterProps} />
        </div>

        <div className="p-4 border-t border-brand-border bg-brand-bg">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors"
          >
            Show {resultCount} Results
          </button>
        </div>
      </div>
    </div>
  )
}
