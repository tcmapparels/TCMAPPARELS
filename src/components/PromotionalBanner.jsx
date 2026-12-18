import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Tag } from 'lucide-react'
import SmartImage from './SmartImage'

export default function PromotionalBanner({ data, variant = 'dark' }) {
  if (!data) return null
  const isLight = variant === 'light'

  return (
    <section
      className={`relative rounded-2xl overflow-hidden border border-brand-border ${
        isLight ? 'bg-brand-muted text-brand-ink' : 'bg-brand-ink text-white'
      }`}
    >
      <div className="grid md:grid-cols-2 items-center">
        <div className="p-7 sm:p-10 lg:p-14 order-2 md:order-1">
          <span
            className={`inline-block text-[11px] font-semibold uppercase tracking-widest mb-3 ${
              isLight ? 'text-brand-accent' : 'text-amber-300'
            }`}
          >
            {data.eyebrow}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mb-4">
            {data.title}
          </h2>
          <p
            className={`text-sm sm:text-base leading-relaxed mb-6 ${
              isLight ? 'text-brand-subtle' : 'text-white/80'
            }`}
          >
            {data.description}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={data.ctaLink || '/shop'}
              className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md transition-colors ${
                isLight
                  ? 'bg-brand-ink text-white hover:bg-brand-accent'
                  : 'bg-white text-brand-ink hover:bg-brand-accent hover:text-white'
              }`}
            >
              <span>{data.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {data.couponCode && (
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold tracking-wider rounded-md border border-dashed ${
                  isLight
                    ? 'border-brand-ink/40 text-brand-ink bg-white'
                    : 'border-white/40 text-white bg-white/10'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                CODE: {data.couponCode}
              </span>
            )}
          </div>
        </div>

        <div className="aspect-[16/10] md:aspect-auto md:h-full min-h-[260px] max-h-[400px] order-1 md:order-2 overflow-hidden">
          <SmartImage
            src={data.image}
            alt={data.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}
