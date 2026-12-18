import React from 'react'
import { Check } from 'lucide-react'

export default function ColorSelector({ colors = [], selectedColor, onSelect }) {
  if (!colors.length) return null

  return (
    <div>
      <span className="block text-sm font-medium text-brand-ink mb-2.5">
        Color: <span className="font-semibold">{selectedColor?.name || selectedColor}</span>
      </span>
      <div className="flex flex-wrap items-center gap-2.5">
        {colors.map((color) => {
          const name = typeof color === 'string' ? color : color.name
          const hex = typeof color === 'string' ? '#141414' : color.hex
          const selectedName = typeof selectedColor === 'string' ? selectedColor : selectedColor?.name
          const isSelected = selectedName === name
          const isLight = ['#FFFFFF', '#F5F2EB', '#F4EFE6', '#F3EFE6', '#F3EFE4', '#ECE8DF', '#EAE0CE', '#E7E0D3'].includes(
            hex?.toUpperCase()
          )

          return (
            <button
              key={name}
              type="button"
              onClick={() => onSelect(color)}
              title={name}
              aria-label={`Select color ${name}`}
              aria-pressed={isSelected}
              className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-transform ${
                isSelected ? 'ring-2 ring-offset-2 ring-brand-ink scale-105' : 'hover:scale-105'
              } border border-brand-border`}
              style={{ backgroundColor: hex }}
            >
              {isSelected && (
                <Check className={`w-4 h-4 ${isLight ? 'text-brand-ink' : 'text-white'}`} />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
