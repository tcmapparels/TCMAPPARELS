import React from 'react'
import ProductCard from './ProductCard'
import EmptyState from './EmptyState'

export default function ProductGrid({
  products = [],
  columns = 'default',
  emptyTitle = 'No products match your filters',
  emptyDescription = 'Try clearing one or more filters or searching for a different keyword.',
  onResetFilters,
}) {
  if (!products.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onResetFilters ? 'Clear All Filters' : undefined}
        onAction={onResetFilters}
      />
    )
  }

  const gridClasses =
    columns === 'four'
      ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6'
      : 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6'

  return (
    <div className={gridClasses}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
