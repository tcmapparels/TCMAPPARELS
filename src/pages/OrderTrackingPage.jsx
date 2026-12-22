import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Check, CheckCircle2, PackageCheck, Search, Truck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatPrice } from '../utils/formatters'
import Breadcrumb from '../components/Breadcrumb'
import LoadingSpinner from '../components/LoadingSpinner'
import SmartImage from '../components/SmartImage'

const DEFAULT_STEPS = [
  'Order placed',
  'Payment confirmed',
  'Packed',
  'Shipped',
  'Out for delivery',
  'Delivered',
]

export default function OrderTrackingPage() {
  const { getOrderById } = useAuth()
  const { orderId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const newlyPlaced = location.state?.newlyPlaced

  const [lookupId, setLookupId] = useState(orderId || 'TCM-849201')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const targetId = orderId || 'TCM-849201'
    setLookupId(targetId)
    setLoading(true)
    setNotFound(false)

    getOrderById(targetId)
      .then((found) => {
        if (!found) {
          setOrder(null)
          setNotFound(true)
        } else {
          setOrder(found)
        }
      })
      .finally(() => setLoading(false))
  }, [orderId, getOrderById])

  const handleLookup = (e) => {
    e.preventDefault()
    const clean = lookupId.trim()
    if (!clean) return
    navigate(`/track-order/${encodeURIComponent(clean)}`)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumb items={[{ label: 'My Orders', to: '/orders' }, { label: 'Track Order' }]} />

      {newlyPlaced && order && (
        <div className="mb-6 p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3.5 text-emerald-950">
          <CheckCircle2 className="w-6 h-6 text-brand-success shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-base font-bold">Thank you! Your order is confirmed.</h2>
            <p className="text-xs sm:text-sm mt-1">
              Order ID <strong>{order.id}</strong> has been recorded. You can monitor shipment milestones below.
            </p>
          </div>
        </div>
      )}

      {/* Search / Lookup Bar */}
      <div className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 mb-6">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-ink mb-1">
          Order Tracking
        </h1>
        <p className="text-xs sm:text-sm text-brand-subtle mb-4">
          Enter your Order ID (sample IDs: <strong>TCM-849201</strong> or <strong>TCM-842119</strong>).
        </p>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-brand-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter Order ID (e.g., TCM-849201)"
              aria-label="Order ID"
              className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors"
          >
            Track Status
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner label="Fetching order tracking status..." />
      ) : notFound || !order ? (
        <div className="bg-brand-surface border border-brand-border rounded-xl p-8 text-center">
          <PackageCheck className="w-10 h-10 text-brand-subtle mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-brand-ink">Order Not Found</h2>
          <p className="text-sm text-brand-subtle mt-1 mb-5">
            No order matched &ldquo;{lookupId}&rdquo;. Try <strong>TCM-849201</strong> or check{' '}
            <Link to="/orders" className="text-brand-accent underline font-semibold">
              My Orders
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Progress Timeline */}
          <div className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-brand-border mb-6">
              <div>
                <p className="text-xs text-brand-subtle">Tracking Order</p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-brand-ink">
                  {order.id} &bull; <span className="text-brand-accent">{order.status}</span>
                </h2>
              </div>
              <div className="text-xs sm:text-sm text-brand-subtle sm:text-right">
                <p>Placed on {formatDate(order.date)}</p>
                <p className="font-semibold text-brand-ink">{order.paymentStatus}</p>
              </div>
            </div>

            {/* 6-Stage Tracking Stepper */}
            <ol className="grid grid-cols-1 sm:grid-cols-6 gap-4 sm:gap-2">
              {(order.trackingSteps ||
                DEFAULT_STEPS.map((label, idx) => ({ label, completed: idx === 0 }))
              ).map((step, index) => (
                <li
                  key={step.label}
                  className="flex sm:flex-col items-start sm:items-center gap-3 sm:gap-2 relative"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                      step.completed
                        ? 'bg-brand-success border-brand-success text-white'
                        : 'bg-brand-muted border-brand-border text-brand-subtle'
                    }`}
                  >
                    {step.completed ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <span className="text-xs font-bold">{index + 1}</span>
                    )}
                  </div>
                  <div className="sm:text-center">
                    <p
                      className={`text-xs font-semibold ${
                        step.completed ? 'text-brand-ink' : 'text-brand-subtle'
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.timestamp && (
                      <p className="text-[10px] text-brand-subtle mt-0.5">
                        {formatDate(step.timestamp)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 pt-4 border-t border-brand-border flex items-center gap-2 text-xs text-brand-subtle">
              <Truck className="w-4 h-4 text-brand-accent shrink-0" />
              <span>
                Frontend tracking representation — live courier milestones will sync from Member 3&apos;s shipping integration.
              </span>
            </div>
          </div>

          {/* Items & Shipping Address */}
          <div className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-brand-ink">Order Items</h3>
            <div className="divide-y divide-brand-border">
              {order.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="py-3 first:pt-0 last:pb-0 flex items-center gap-4">
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-18 rounded object-cover bg-brand-muted shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-brand-ink truncate">{item.name}</p>
                    <p className="text-xs text-brand-subtle">
                      Size {item.size} &bull; {item.color} &bull; Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-brand-ink">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-brand-border flex justify-between text-sm font-bold">
              <span>Order Total</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
