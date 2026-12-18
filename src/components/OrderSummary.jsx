import React, { useState } from 'react'
import { Tag, X } from 'lucide-react'
import { formatPrice } from '../utils/formatters'
import BRAND_CONFIG from '../config/brand'

export default function OrderSummary({
  totals,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  showCouponInput = true,
  children,
}) {
  const [couponCode, setCouponCode] = useState('')
  const [couponFeedback, setCouponFeedback] = useState(null)

  const handleApply = (e) => {
    e.preventDefault()
    if (!onApplyCoupon) return
    const result = onApplyCoupon(couponCode, totals.subtotal)
    setCouponFeedback(result)
    if (result.ok) setCouponCode('')
  }

  return (
    <div className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-5">
      <h2 className="font-display text-lg font-bold text-brand-ink">Order Summary</h2>

      {totals.freeShippingRemaining > 0 && totals.itemCount > 0 && (
        <div className="p-3 rounded-lg bg-brand-accentSoft text-brand-accent text-xs font-medium">
          Add {formatPrice(totals.freeShippingRemaining)} more to unlock{' '}
          <span className="font-bold">FREE Express Shipping</span>!
        </div>
      )}

      {showCouponInput && (
        <div>
          <form onSubmit={handleApply} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-3.5 h-3.5 text-brand-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code (WELCOME10)"
                aria-label="Coupon code"
                className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs sm:text-sm font-semibold bg-brand-ink text-white rounded-md hover:bg-brand-accent transition-colors"
            >
              Apply
            </button>
          </form>

          {couponFeedback && (
            <p
              className={`mt-1.5 text-xs ${
                couponFeedback.ok ? 'text-brand-success' : 'text-brand-danger'
              }`}
            >
              {couponFeedback.message}
            </p>
          )}

          {appliedCoupon && (
            <div className="mt-2.5 flex items-center justify-between px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-900">
              <span>
                Applied <strong>{appliedCoupon.code}</strong> ({appliedCoupon.label})
              </span>
              {onRemoveCoupon && (
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  aria-label="Remove coupon"
                  className="p-0.5 hover:text-brand-danger"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="space-y-2.5 text-sm border-t border-brand-border pt-4">
        <div className="flex justify-between text-brand-subtle">
          <span>Subtotal ({totals.itemCount} items)</span>
          <span className="font-medium text-brand-ink">{formatPrice(totals.subtotal)}</span>
        </div>

        {totals.productSavings > 0 && (
          <div className="flex justify-between text-brand-success">
            <span>Catalog Savings</span>
            <span>-{formatPrice(totals.productSavings)}</span>
          </div>
        )}

        {totals.couponDiscount > 0 && (
          <div className="flex justify-between text-brand-success font-medium">
            <span>Coupon Discount ({appliedCoupon?.code})</span>
            <span>-{formatPrice(totals.couponDiscount)}</span>
          </div>
        )}

        <div className="flex justify-between text-brand-subtle">
          <span>Delivery Charge</span>
          <span className="font-medium text-brand-ink">
            {totals.shippingFee === 0 ? (
              <span className="text-brand-success font-semibold">FREE</span>
            ) : (
              formatPrice(totals.shippingFee)
            )}
          </span>
        </div>

        <div className="flex justify-between items-baseline pt-3 border-t border-brand-border">
          <span className="font-display text-base font-bold text-brand-ink">Total Amount</span>
          <div className="text-right">
            <span className="font-display text-xl font-extrabold text-brand-ink">
              {formatPrice(totals.total)}
            </span>
            <p className="text-[11px] text-brand-subtle">Inclusive of all taxes (GST ready)</p>
          </div>
        </div>
      </div>

      {children}

      <p className="text-[11px] text-brand-subtle text-center">
        Free shipping on orders above {formatPrice(BRAND_CONFIG.shipping.freeThreshold)} &bull; 15-day easy exchange
      </p>
    </div>
  )
}
