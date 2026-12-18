import React from 'react'
import productsData from '../data/products.json'
import IMAGES from '../data/images'
import CatalogView from '../components/CatalogView'

const WOMENS_CATEGORIES = [
  'Tops',
  'Dresses',
  'Jeans',
  'Ethnic Wear',
  'Western Wear',
  'Kurtis',
  'Casual Wear',
]

export default function WomenCollectionPage() {
  return (
    <CatalogView
      products={productsData}
      lockedGender="Women"
      title="Women's Collection"
      subtitle="Fluid linen dresses, handloom kurtis, structured tailoring, and effortless everyday separates."
      bannerImage={IMAGES.womenBanner}
      breadcrumbItems={[{ label: 'Women' }]}
      quickCategories={WOMENS_CATEGORIES}
    />
  )
}
