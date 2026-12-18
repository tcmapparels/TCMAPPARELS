import React, { useState } from 'react'
import SmartImage from './SmartImage'

export default function ImageGallery({ images = [], productName = '' }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const validImages = images.length ? images : ['']
  const current = validImages[activeIndex] || validImages[0]

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
      {/* Thumbnails */}
      {validImages.length > 1 && (
        <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto no-scrollbar sm:w-20 shrink-0">
          {validImages.map((img, idx) => {
            const active = idx === activeIndex
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${productName} image ${idx + 1}`}
                className={`w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 transition-all shrink-0 bg-brand-muted ${
                  active ? 'border-brand-ink' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <SmartImage
                  src={img}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            )
          })}
        </div>
      )}

      {/* Main Image */}
      <div className="flex-1 aspect-[3/4] rounded-xl overflow-hidden bg-brand-muted border border-brand-border">
        <SmartImage
          src={current}
          alt={productName}
          loading="eager"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  )
}
