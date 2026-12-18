import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import SmartImage from './SmartImage'

export default function CategoryCard({ category }) {
  const linkPath =
    category.gender === 'Kids'
      ? '/kids'
      : `/shop?category=${encodeURIComponent(category.slug)}${
          category.gender !== 'All' ? `&gender=${encodeURIComponent(category.gender)}` : ''
        }`

  return (
    <Link
      to={linkPath}
      className="group relative flex flex-col bg-brand-surface border border-brand-border rounded-xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-300"
    >
      <div className="aspect-[4/5] bg-brand-muted overflow-hidden relative">
        <SmartImage
          src={category.image}
          alt={category.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-white/80 font-medium">
              {category.count}+ Styles
            </p>
            <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
              {category.name}
            </h3>
          </div>
          <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-brand-accent transition-colors shrink-0">
            <ArrowUpRight className="w-4 h-4 text-white" />
          </span>
        </div>
      </div>
    </Link>
  )
}
