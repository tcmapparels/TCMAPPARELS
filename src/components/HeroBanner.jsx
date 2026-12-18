import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SmartImage from './SmartImage'
import BRAND_CONFIG from '../config/brand'

export default function HeroBanner({ data }) {
  if (!data) return null

  return (
    <section className="relative overflow-hidden bg-brand-ink text-white">
      <div className="absolute inset-0">
        <SmartImage
          src={data.image}
          alt={data.headline}
          loading="eager"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/25" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-28">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="inline-block px-3 py-1 text-[11px] sm:text-xs font-semibold tracking-widest uppercase bg-white/15 backdrop-blur-sm border border-white/20 rounded-full text-white">
              {data.badge}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-amber-200">
              {BRAND_CONFIG.name} &bull; {BRAND_CONFIG.tagline}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight mb-5">
            {data.headline}
          </h1>
          <p className="text-sm sm:text-lg text-white/85 leading-relaxed mb-8 max-w-xl">
            {data.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              to={data.primaryCta?.link || '/shop'}
              className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 bg-white text-brand-ink font-semibold text-sm rounded-md hover:bg-brand-accent hover:text-white transition-colors"
            >
              <span>{data.primaryCta?.label || 'Shop Now'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={data.secondaryCta?.link || '/women'}
              className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 bg-transparent text-white font-semibold text-sm rounded-md border border-white/40 hover:bg-white/10 transition-colors"
            >
              <span>{data.secondaryCta?.label || 'Explore Collection'}</span>
            </Link>
          </div>

          {data.stats?.length > 0 && (
            <div className="grid grid-cols-3 gap-4 sm:gap-8 mt-10 pt-8 border-t border-white/20 max-w-lg">
              {data.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-xl sm:text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-white/75 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
