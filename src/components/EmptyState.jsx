import React from 'react'
import { Link } from 'react-router-dom'
import { PackageOpen } from 'lucide-react'

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or explore our latest arrivals.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-brand-surface border border-brand-border rounded-xl">
      <div className="w-14 h-14 rounded-full bg-brand-muted flex items-center justify-center mb-4 text-brand-subtle">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="font-display text-lg font-semibold text-brand-ink mb-1">{title}</h3>
      <p className="text-sm text-brand-subtle max-w-md mb-6">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center px-6 py-2.5 bg-brand-ink text-white text-sm font-medium rounded-md hover:bg-brand-accent transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center px-6 py-2.5 bg-brand-ink text-white text-sm font-medium rounded-md hover:bg-brand-accent transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
