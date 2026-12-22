import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, Package, Truck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatPrice } from '../utils/formatters'
import Breadcrumb from '../components/Breadcrumb'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import SmartImage from '../components/SmartImage'

export default function OrdersPage() {
  const { getOrders, authReady, isAuthenticated } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
  if (!authReady) return

  if (!isAuthenticated) {
    setOrders([])
    setLoading(false)
    return
  }

  getOrders()
    .then((data) => {
      setOrders(data)
      if (data[0]) setExpandedId(data[0].id)
    })
    .catch((error) => {
      console.error('Failed to load orders:', error)
      setOrders([])
    })
    .finally(() => setLoading(false))
}, [authReady, isAuthenticated, getOrders])

  if (loading) return <LoadingSpinner fullScreen label="Loading your orders..." />

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumb items={[{ label: 'Account', to: '/account' }, { label: 'My Orders' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">
            My Orders
          </h1>
          <p className="text-sm text-brand-subtle mt-1">
            View your order history and track your purchases.
          </p>
        </div>
        <Link
          to="/track-order"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-surface border border-brand-border rounded-md text-xs sm:text-sm font-semibold hover:border-brand-ink self-start"
        >
          <Truck className="w-4 h-4 text-brand-accent" />
          <span>Track by Order ID</span>
        </Link>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="When you place an order, it will appear here with live tracking details."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const expanded = expandedId === order.id
            return (
              <article
                key={order.id}
                className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden shadow-card"
              >
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-brand-muted/40">
                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 sm:gap-8 text-xs sm:text-sm">
                    <div>
                      <p className="text-brand-subtle">Order ID</p>
                      <p className="font-display font-bold text-brand-ink">{order.id}</p>
                    </div>
                    <div>
                      <p className="text-brand-subtle">Placed On</p>
                      <p className="font-medium text-brand-ink">{formatDate(order.date)}</p>
                    </div>
                    <div>
                      <p className="text-brand-subtle">Total Amount</p>
                      <p className="font-bold text-brand-ink">{formatPrice(order.totalAmount)}</p>
                    </div>
                    <div>
                      <p className="text-brand-subtle">Payment</p>
                      <p className="font-medium text-brand-ink">{order.paymentStatus}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-brand-accentSoft text-brand-accent">
                      {order.status}
                    </span>
                    <Link
                      to={`/track-order/${order.id}`}
                      className="px-3.5 py-2 bg-brand-ink text-white text-xs font-semibold rounded-md hover:bg-brand-accent transition-colors"
                    >
                      Track Order
                    </Link>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : order.id)}
                      aria-label="Toggle order details"
                      className="p-2 rounded-md border border-brand-border bg-brand-surface hover:bg-brand-muted"
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="p-5 border-t border-brand-border space-y-4">
                    <div className="divide-y divide-brand-border">
                      {order.items.map((item, idx) => (
                        <div key={`${item.productId}-${idx}`} className="py-3 first:pt-0 last:pb-0 flex items-center gap-4">
                          <SmartImage
                            src={item.image}
                            alt={item.name}
                            className="w-14 h-18 rounded object-cover bg-brand-muted shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/product/${item.productId}`}
                              className="text-sm font-semibold text-brand-ink hover:text-brand-accent"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-brand-subtle mt-0.5">
                              Size: {item.size} &bull; Color: {item.color} &bull; Qty: {item.quantity}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-brand-ink">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.shippingAddress && (
                      <div className="pt-3 border-t border-brand-border text-xs text-brand-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span>
                          <strong className="text-brand-ink">Deliver to:</strong>{' '}
                          {order.shippingAddress.fullName}, {order.shippingAddress.line1},{' '}
                          {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                          {order.shippingAddress.pincode}
                        </span>
                        <span className="font-medium text-brand-ink">
                          {order.couponCode ? `Coupon: ${order.couponCode}` : 'Standard Checkout'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
