import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, RefreshCw, ShieldCheck, Star, Truck } from 'lucide-react'
import productsData from '../data/products.json'
import categoriesData from '../data/categories.json'
import bannersData from '../data/banners.json'
import testimonialsData from '../data/testimonials.json'
import HeroBanner from '../components/HeroBanner'
import CategoryCard from '../components/CategoryCard'
import ProductCard from '../components/ProductCard'
import PromotionalBanner from '../components/PromotionalBanner'
import Newsletter from '../components/Newsletter'
import BRAND_CONFIG from '../config/brand'

function SectionHeader({ eyebrow, title, linkTo, linkLabel = 'View All' }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-8">
      <div>
        {eyebrow && (
          <span className="block text-[11px] font-bold uppercase tracking-widest text-brand-accent mb-1">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">
          {title}
        </h2>
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:text-brand-accent transition-colors"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  )
}

const VALUE_PROPS = [
  {
    icon: Award,
    title: 'Natural Combed Fabrics',
    description: 'Breathable Supima cottons, European flax linen, and handloom weaves crafted to last.',
  },
  {
    icon: Truck,
    title: 'Fast Pan-India Dispatch',
    description: 'Orders ship within 24 hours with free express delivery above ₹1,499.',
  },
  {
    icon: RefreshCw,
    title: '15-Day Easy Exchanges',
    description: 'Free doorstep pickup for size exchanges or instant store-credit refunds.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure & Transparent',
    description: 'Verified quality checks, GST-ready invoicing, and flexible COD or online payments.',
  },
]

export default function HomePage() {
  const mensProducts = productsData.filter((p) => p.gender === 'Men').slice(0, 4)
  const womensProducts = productsData.filter((p) => p.gender === 'Women').slice(0, 4)
  const newArrivals = productsData.filter((p) => p.isNew).slice(0, 4)
  const trendingProducts = productsData.filter((p) => p.trending).slice(0, 4)
  const bestSellers = productsData.filter((p) => p.bestSeller).slice(0, 4)
  const featuredProducts = productsData.filter((p) => p.featured).slice(0, 4)

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* 1. Hero Banner */}
      <HeroBanner data={bannersData.hero} />

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Curated Departments"
          title="Shop by Category"
          linkTo="/shop"
          linkLabel="Browse Full Catalog"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {categoriesData.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* 3. Men's Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Refined Menswear"
          title="Men's Collection"
          linkTo="/men"
          linkLabel="Shop All Men"
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:[&>*:nth-child(4)]:hidden lg:[&>*:nth-child(4)]:flex">
          {mensProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 4. Women's Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Contemporary Womenswear"
          title="Women's Collection"
          linkTo="/women"
          linkLabel="Shop All Women"
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:[&>*:nth-child(4)]:hidden lg:[&>*:nth-child(4)]:flex">
          {womensProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="bg-brand-muted/60 py-12 sm:py-16 border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Just Dropped"
            title="New Arrivals"
            linkTo="/shop?sort=newest"
            linkLabel="See All New"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:[&>*:nth-child(4)]:hidden lg:[&>*:nth-child(4)]:flex">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Community Favorites"
          title="Trending Now"
          linkTo="/shop?sort=popular"
          linkLabel="Explore Trending"
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:[&>*:nth-child(4)]:hidden lg:[&>*:nth-child(4)]:flex">
          {trendingProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 7. Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Most Loved"
          title="Best Sellers"
          linkTo="/shop?sort=popular"
          linkLabel="View Best Sellers"
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:[&>*:nth-child(4)]:hidden lg:[&>*:nth-child(4)]:flex">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 8. Seasonal Collection Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PromotionalBanner data={bannersData.seasonalBanner} variant="light" />
      </div>

      {/* 9. Promotional Offer Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PromotionalBanner data={bannersData.promoBanner} variant="dark" />
      </div>

      {/* 10. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Editor's Pick"
          title="Featured Products"
          linkTo="/shop"
          linkLabel="Shop All"
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:[&>*:nth-child(4)]:hidden lg:[&>*:nth-child(4)]:flex">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 11. Why Shop With Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow={`The ${BRAND_CONFIG.name} Standard`} title="Why Shop With Us" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VALUE_PROPS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-6 bg-brand-surface border border-brand-border rounded-xl shadow-card"
              >
                <div className="w-11 h-11 rounded-lg bg-brand-accentSoft text-brand-accent flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-brand-ink mb-1.5">
                  {item.title}
                </h3>
                <p className="text-sm text-brand-subtle leading-relaxed">{item.description}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* 12. Customer Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="Verified Reviews" title="What Customers Say" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {testimonialsData.map((review) => (
            <article
              key={review.id}
              className="p-6 bg-brand-surface border border-brand-border rounded-xl flex flex-col justify-between shadow-card"
            >
              <div>
                <div className="flex items-center gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-brand-border'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-brand-ink leading-relaxed mb-4">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-brand-border">
                <p className="text-sm font-bold text-brand-ink">{review.name}</p>
                <p className="text-xs text-brand-subtle">
                  {review.city} &bull; {review.verifiedProduct}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 13. Newsletter Subscription */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Newsletter />
      </div>
    </div>
  )
}
