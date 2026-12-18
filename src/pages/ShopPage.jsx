import React from 'react'
import { useSearchParams } from 'react-router-dom'
import productsData from '../data/products.json'
import CatalogView from '../components/CatalogView'

export default function ShopPage() {
  const [searchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const initialCategory = searchParams.get('category') || ''
  const initialGender = searchParams.get('gender') || 'All'
  const initialSort = searchParams.get('sort') || 'popular'
  const initialOffersOnly = searchParams.get('offers') === 'true'

  return (
    <CatalogView
      products={productsData}
      title={
        initialOffersOnly
          ? 'Seasonal Offers & Markdowns'
          : initialQuery
          ? `Search Results for "${initialQuery}"`
          : 'All Clothing & Apparel'
      }
      subtitle="Explore our complete range of tailored essentials, casualwear, ethnic wear, and outerwear."
      breadcrumbItems={[{ label: 'Shop All' }]}
      initialCategory={initialCategory}
      initialGender={initialGender}
      initialQuery={initialQuery}
      initialSort={initialSort}
      initialOffersOnly={initialOffersOnly}
    />
  )
}
