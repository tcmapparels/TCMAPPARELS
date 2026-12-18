import React from 'react'
import { Navigate } from 'react-router-dom'
import BRAND_CONFIG from '../config/brand'
import productsData from '../data/products.json'
import IMAGES from '../data/images'
import CatalogView from '../components/CatalogView'

const KIDS_CATEGORIES = ['T-Shirts', 'Shirts', 'Jeans', 'Hoodies', 'Casual Wear']
const KIDS_AGE_GROUPS = ['2–6 Years', '4–8 Years', '4–12 Years', '6–12 Years']

export default function KidsCollectionPage() {
  if (!BRAND_CONFIG.features.enableKidsCollection) {
    return <Navigate to="/shop" replace />
  }

  return (
    <CatalogView
      products={productsData}
      lockedGender="Kids"
      title="Kids Collection"
      subtitle="Play-proof GOTS organic cotton tees, soft-washed denim dungarees, and cozy fleece essentials."
      bannerImage={IMAGES.kidsBanner}
      breadcrumbItems={[{ label: 'Kids' }]}
      quickCategories={KIDS_CATEGORIES}
      ageGroups={KIDS_AGE_GROUPS}
    />
  )
}
