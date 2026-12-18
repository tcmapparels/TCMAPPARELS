import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react'
import { useCart } from '../hooks/useStore'
import Breadcrumb from '../components/Breadcrumb'
import CartItem from '../components/CartItem'
import OrderSummary from '../components/OrderSummary'
import EmptyState from '../components/EmptyState'

export default function CartPage() {
  const navigate = useNavigate()
  const {
    items,
    totals,
    appliedCoupon,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumb items={[{ label: 'Shopping Bag' }]} />

      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">
          Shopping Bag ({totals.itemCount})
        </h1>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-ink hover:text-brand-accent"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping bag is empty"
          description="Looks like you haven't added any garments yet. Explore our latest arrivals and seasonal staples."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <CartItem
                key={item.lineId}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
              />
            ))}
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <OrderSummary
              totals={totals}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={removeCoupon}
            >
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </OrderSummary>
          </div>
        </div>
      )}
    </div>
  )
}
