import React from 'react'
import BRAND_CONFIG from '../config/brand'

/**
 * Professional text-based brand logo for TCMAPPARELS.
 * Adapts cleanly from 320px mobile screens up to 1440px+ desktops while keeping one consistent identity.
 */
export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className = '',
}) {
  const brandName = (BRAND_CONFIG.name || 'TCMAPPARELS').trim()
  const isTcmApparels = brandName.toUpperCase() === 'TCMAPPARELS'

  const textColor = variant === 'light' ? 'text-white' : 'text-brand-ink'
  const subTextColor = variant === 'light' ? 'text-white/75' : 'text-brand-subtle'
  const sizeClasses =
    size === 'lg'
      ? 'text-lg sm:text-2xl'
      : size === 'sm'
      ? 'text-sm min-[375px]:text-base sm:text-lg'
      : 'text-[13px] min-[375px]:text-base sm:text-xl lg:text-[22px]'

  return (
    <span className={`inline-flex flex-col leading-none select-none ${className}`}>
      <span
        className={`inline-flex items-center gap-1.5 font-display font-extrabold tracking-[0.06em] sm:tracking-[0.12em] uppercase whitespace-nowrap ${sizeClasses} ${textColor}`}
      >
        <span
          aria-hidden="true"
          className="inline-flex items-center justify-center w-5 h-5 min-[375px]:w-6 min-[375px]:h-6 sm:w-7 sm:h-7 rounded-md bg-brand-accent text-white text-[10px] sm:text-xs font-extrabold tracking-tighter shrink-0"
        >
          T
        </span>
        {isTcmApparels ? (
          <span>
            <span className="font-extrabold">TCM</span>
            <span className="font-semibold tracking-[0.08em] sm:tracking-[0.16em]">APPARELS</span>
          </span>
        ) : (
          <span>{brandName}</span>
        )}
      </span>

      {showTagline && (
        <span
          className={`mt-1 text-[10px] sm:text-[11px] font-medium tracking-wider uppercase ${subTextColor}`}
        >
          {BRAND_CONFIG.tagline}
        </span>
      )}
    </span>
  )
}
