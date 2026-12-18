import React from 'react'
import productsData from '../data/products.json'
import IMAGES from '../data/images'
import CatalogView from '../components/CatalogView'

const MENS_CATEGORIES = [
  'T-Shirts',
  'Shirts',
  'Jeans',
  'Trousers',
  'Hoodies',
  'Jackets',
  'Casual Wear',
]

export default function MenCollectionPage() {
  return (
    <CatalogView
      products={productsData}
      lockedGender="Men"
      title="Men's Collection"
      subtitle="Heavyweight Supima tees, crisp Oxford shirts, selvedge denim, tailored chinos, and structured outerwear."
      bannerImage={IMAGES.menBanner}
      breadcrumbItems={[{ label: 'Men' }]}
      quickCategories={MENS_CATEGORIES}
    />
  )
}
