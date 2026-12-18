import React, { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Breadcrumb from './Breadcrumb'
import FilterSidebar from './FilterSidebar'
import MobileFilterDrawer from './MobileFilterDrawer'
import SortDropdown from './SortDropdown'
import ProductGrid from './ProductGrid'
import SmartImage from './SmartImage'

const PAGE_SIZE = 9

export default function CatalogView({
  products = [],
  title,
  subtitle,
  bannerImage,
  breadcrumbItems = [],
  lockedGender = null,
  quickCategories = [],
  ageGroups = [],
  initialCategory = '',
  initialQuery = '',
  initialSort = 'popular',
  initialOffersOnly = false,
  initialGender = 'All',
}) {
  const [searchTerm, setSearchTerm] = useState(initialQuery)
  const [sortBy, setSortBy] = useState(initialSort)
  const [offersOnly, setOffersOnly] = useState(initialOffersOnly)
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('All')
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const [filters, setFilters] = useState({
    gender: lockedGender || initialGender || 'All',
    categories: initialCategory ? [initialCategory] : [],
    sizes: [],
    colors: [],
    minPrice: 0,
    maxPrice: 6000,
    inStockOnly: false,
  })

  useEffect(() => {
    setSearchTerm(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    setSortBy(initialSort || 'popular')
  }, [initialSort])

  useEffect(() => {
    setOffersOnly(initialOffersOnly)
  }, [initialOffersOnly])

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      gender: lockedGender || initialGender || 'All',
      categories: initialCategory ? [initialCategory] : [],
    }))
    setVisibleCount(PAGE_SIZE)
  }, [lockedGender, initialGender, initialCategory])

  // Scoped base products (if locked to Men/Women/Kids)
  const baseProducts = useMemo(() => {
    if (!lockedGender) return products
    return products.filter((p) => p.gender === lockedGender)
  }, [products, lockedGender])

  // Extract filter options dynamically from base products
  const filterOptions = useMemo(() => {
    const categories = new Set()
    const sizes = new Set()
    const colorMap = new Map()

    baseProducts.forEach((p) => {
      if (p.category) categories.add(p.category)
      p.availableSizes?.forEach((s) => sizes.add(s))
      p.availableColors?.forEach((c) => {
        if (!colorMap.has(c.name)) colorMap.set(c.name, c)
      })
    })

    return {
      categories: Array.from(categories),
      sizes: Array.from(sizes),
      colors: Array.from(colorMap.values()),
    }
  }, [baseProducts])

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setVisibleCount(PAGE_SIZE)
  }

  const handleReset = () => {
    setSearchTerm('')
    setOffersOnly(false)
    setSelectedAgeGroup('All')
    setSortBy('popular')
    setFilters({
      gender: lockedGender || 'All',
      categories: [],
      sizes: [],
      colors: [],
      minPrice: 0,
      maxPrice: 6000,
      inStockOnly: false,
    })
    setVisibleCount(PAGE_SIZE)
  }

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const result = baseProducts.filter((p) => {
      if (filters.gender !== 'All' && p.gender !== filters.gender) return false
      if (filters.categories.length && !filters.categories.includes(p.category)) return false
      if (filters.sizes.length && !p.availableSizes?.some((s) => filters.sizes.includes(s))) {
        return false
      }
      if (
        filters.colors.length &&
        !p.availableColors?.some((c) => filters.colors.includes(c.name))
      ) {
        return false
      }
      if (p.price < filters.minPrice || p.price > filters.maxPrice) return false
      if (filters.inStockOnly && (p.stock ?? 0) <= 0) return false
      if (offersOnly && (p.discount ?? 0) <= 0) return false
      if (selectedAgeGroup !== 'All' && p.ageGroup !== selectedAgeGroup) return false
      if (q) {
        const hay = `${p.name} ${p.category} ${p.gender} ${p.description}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    const sorted = [...result]
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    else if (sortBy === 'newest') sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew))
    else sorted.sort((a, b) => (b.reviews || 0) - (a.reviews || 0))

    return sorted
  }, [baseProducts, filters, searchTerm, sortBy, offersOnly, selectedAgeGroup])

  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const activeFilterCount =
    filters.categories.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.gender !== 'All' && !lockedGender ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.minPrice > 0 || filters.maxPrice < 6000 ? 1 : 0) +
    (offersOnly ? 1 : 0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumb items={breadcrumbItems} />

      {/* Collection Banner */}
      {bannerImage ? (
        <div className="relative rounded-2xl overflow-hidden bg-brand-ink text-white mb-8 border border-brand-border">
          <SmartImage
            src={bannerImage}
            alt={title}
            loading="eager"
            className="w-full h-48 sm:h-64 object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent flex flex-col justify-center p-6 sm:p-10">
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold">{title}</h1>
            {subtitle && (
              <p className="mt-2 text-xs sm:text-base text-white/85 max-w-xl">{subtitle}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="mb-6 pb-5 border-b border-brand-border">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-brand-subtle max-w-2xl">{subtitle}</p>}
        </div>
      )}

      {/* Quick Category Pills (Great for Men / Women / Kids pages) */}
      {quickCategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4">
          <button
            type="button"
            onClick={() => handleFilterChange('categories', [])}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border whitespace-nowrap transition-colors ${
              filters.categories.length === 0
                ? 'bg-brand-ink text-white border-brand-ink'
                : 'bg-brand-surface text-brand-ink border-brand-border hover:border-brand-ink'
            }`}
          >
            All {lockedGender || 'Items'}
          </button>
          {quickCategories.map((cat) => {
            const active = filters.categories.length === 1 && filters.categories[0] === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleFilterChange('categories', active ? [] : [cat])}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-brand-ink text-white border-brand-ink'
                    : 'bg-brand-surface text-brand-ink border-brand-border hover:border-brand-ink'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      )}

      {/* Age Group Pills (Kids Page) */}
      {ageGroups.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-subtle mr-1">
            Age:
          </span>
          {['All', ...ageGroups].map((age) => (
            <button
              key={age}
              type="button"
              onClick={() => setSelectedAgeGroup(age)}
              className={`px-3 py-1 rounded-md text-xs font-medium border whitespace-nowrap ${
                selectedAgeGroup === age
                  ? 'bg-brand-accent text-white border-brand-accent'
                  : 'bg-brand-surface text-brand-subtle border-brand-border hover:border-brand-ink'
              }`}
            >
              {age}
            </button>
          ))}
        </div>
      )}

      {/* Toolbar: Search, Mobile Filter Trigger, Product Count, Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5 flex-1">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-brand-surface border border-brand-border rounded-md hover:border-brand-ink"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-brand-accent text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-brand-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              placeholder="Filter within results..."
              aria-label="Filter catalog by keyword"
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-brand-surface border border-brand-border rounded-md focus:outline-none focus:border-brand-ink"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear filter text"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4">
          <p className="text-xs sm:text-sm text-brand-subtle">
            Showing <strong className="text-brand-ink">{visibleProducts.length}</strong> of{' '}
            <strong className="text-brand-ink">{filteredProducts.length}</strong> products
          </p>
          <SortDropdown value={sortBy} onChange={setSortBy} />
        </div>
      </div>

      {/* Main Content: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-brand-surface border border-brand-border rounded-xl p-5 sticky top-24">
          <FilterSidebar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleReset}
            availableCategories={filterOptions.categories}
            availableSizes={filterOptions.sizes}
            availableColors={filterOptions.colors}
            hideGenderFilter={Boolean(lockedGender)}
          />
        </aside>

        <div className="lg:col-span-9">
          <ProductGrid
            products={visibleProducts}
            onResetFilters={handleReset}
          />

          {visibleCount < filteredProducts.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-8 py-3 bg-brand-surface border border-brand-ink text-brand-ink text-sm font-semibold rounded-md hover:bg-brand-ink hover:text-white transition-colors"
              >
                Load More Products ({filteredProducts.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      </div>

      <MobileFilterDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        resultCount={filteredProducts.length}
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
        availableCategories={filterOptions.categories}
        availableSizes={filterOptions.sizes}
        availableColors={filterOptions.colors}
        hideGenderFilter={Boolean(lockedGender)}
      />
    </div>
  )
}
