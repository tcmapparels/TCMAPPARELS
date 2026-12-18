import React from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import SmartImage from './SmartImage'
import QuantitySelector from './QuantitySelector'
import { formatPrice } from '../utils/formatters'

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  return (
    <div className="flex gap-4 p-4 bg-brand-surface border border-brand-border rounded-xl">
      <Link
        to={`/product/${item.productId}`}
        className="w-24 h-32 sm:w-28 sm:h-36 rounded-lg overflow-hidden bg-brand-muted shrink-0"
      >
        <SmartImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-brand-subtle font-medium">
              {item.category}
            </p>
            <Link
              to={`/product/${item.productId}`}
              className="font-display text-sm sm:text-base font-semibold text-brand-ink hover:text-brand-accent transition-colors line-clamp-1"
            >
              {item.name}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.lineId)}
            aria-label={`Remove ${item.name} from bag`}
            className="p-1.5 text-brand-subtle hover:text-brand-danger transition-colors shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-brand-subtle">
          <span className="px-2 py-0.5 rounded bg-brand-muted text-brand-ink font-medium">
            Size: {item.size}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-brand-muted text-brand-ink font-medium">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/20"
              style={{ backgroundColor: item.colorHex || '#141414' }}
            />
            {item.color}
          </span>
        </div>

        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">
          <QuantitySelector
            compact
            quantity={item.quantity}
            max={item.maxStock || 10}
            onChange={(qty) => onUpdateQuantity(item.lineId, qty)}
          />

          <div className="text-right">
            <p className="text-sm sm:text-base font-bold text-brand-ink">
              {formatPrice(item.price * item.quantity)}
            </p>
            <p className="text-[11px] text-brand-subtle">
              {formatPrice(item.price)} each
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
