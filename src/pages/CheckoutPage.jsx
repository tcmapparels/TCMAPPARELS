import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, Lock, ShieldCheck, Truck } from 'lucide-react'
import { useAuth, useCart, useToast } from '../hooks/useStore'
import { isValidEmail, isValidPhone, isValidPinCode } from '../utils/formatters'
import Breadcrumb from '../components/Breadcrumb'
import OrderSummary from '../components/OrderSummary'
import EmptyState from '../components/EmptyState'
import SmartImage from '../components/SmartImage'
import { formatPrice } from '../utils/formatters'

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, totals, appliedCoupon, applyCoupon, removeCoupon, clearCart } = useCart()
  const { user, placeOrder } = useAuth()
  const { showToast } = useToast()

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0]

  const [form, setForm] = useState({
    fullName: defaultAddr?.fullName || user?.fullName || '',
    phone: defaultAddr?.phone || user?.phone?.replace(/\D/g, '').slice(-10) || '',
    email: user?.email || '',
    address: defaultAddr?.line1 || '',
    pincode: defaultAddr?.pincode || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || 'Karnataka',
    paymentMethod: 'online',
  })

  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Breadcrumb items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
        <EmptyState
          title="Nothing to checkout"
          description="Add clothing items to your bag before proceeding to checkout."
          actionLabel="Browse Collection"
          actionTo="/shop"
        />
      </div>
    )
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const validate = () => {
    const next = {}
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.'
    }
    if (!isValidPhone(form.phone)) {
      next.phone = 'Enter a valid 10-digit mobile number.'
    }
    if (!isValidEmail(form.email)) {
      next.email = 'Enter a valid email address for order updates.'
    }
    if (!form.address.trim() || form.address.trim().length < 8) {
      next.address = 'Please enter complete street / house / apartment address.'
    }
    if (!isValidPinCode(form.pincode)) {
      next.pincode = 'Enter a valid 6-digit PIN code.'
    }
    if (!form.city.trim()) {
      next.city = 'City is required.'
    }
    if (!form.state) {
      next.state = 'Please select your state.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!validate()) {
      showToast('Please check the highlighted delivery fields.', 'error')
      return
    }

    setSubmitting(true)
    try {
      // INTEGRATION POINT (Member 3 - Razorpay):
      // When paymentMethod === 'online', invoke Razorpay checkout modal here before confirming order.
      const orderPayload = {
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          image: i.image,
          size: i.size,
          color: i.color,
          price: i.price,
          quantity: i.quantity,
        })),
        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          line1: form.address,
          pincode: form.pincode,
          city: form.city,
          state: form.state,
        },
        paymentMethod: form.paymentMethod,
        couponCode: appliedCoupon?.code || null,
        subtotal: totals.subtotal,
        discount: totals.couponDiscount,
        shippingFee: totals.shippingFee,
        totalAmount: totals.total,
      }

      const createdOrder = await placeOrder(orderPayload)
      clearCart()
      showToast(`Order ${createdOrder.id} placed successfully!`, 'success')
      navigate(`/track-order/${createdOrder.id}`, { state: { newlyPlaced: true } })
    } catch {
      showToast('Could not complete checkout. Please try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumb items={[{ label: 'Shopping Bag', to: '/cart' }, { label: 'Checkout' }]} />

      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">
          Secure Checkout
        </h1>
        <p className="text-sm text-brand-subtle mt-1">
          Complete your delivery details and select a payment method.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Customer & Shipping Form + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer & Shipping */}
          <section className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-brand-ink">
                1. Customer &amp; Delivery Information
              </h2>
              {!user && (
                <Link to="/login" className="text-xs font-semibold text-brand-accent hover:underline">
                  Sign in for faster checkout
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-name" className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
                />
                {errors.fullName && <p className="text-xs text-brand-danger mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
                />
                {errors.phone && <p className="text-xs text-brand-danger mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="customer@tcmapparels.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
                />
                {errors.email && <p className="text-xs text-brand-danger mt-1">{errors.email}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-address" className="block text-xs font-semibold text-brand-ink mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="House / Flat No., Street, Landmark"
                  className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
                />
                {errors.address && <p className="text-xs text-brand-danger mt-1">{errors.address}</p>}
              </div>

              <div>
                <label htmlFor="chk-pin" className="block text-xs font-semibold text-brand-ink mb-1.5">
                  PIN Code *
                </label>
                <input
                  id="chk-pin"
                  type="text"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => updateField('pincode', e.target.value.replace(/\D/g, ''))}
                  placeholder="560038"
                  className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
                />
                {errors.pincode && <p className="text-xs text-brand-danger mt-1">{errors.pincode}</p>}
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-xs font-semibold text-brand-ink mb-1.5">
                  City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
                />
                {errors.city && <p className="text-xs text-brand-danger mt-1">{errors.city}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-state" className="block text-xs font-semibold text-brand-ink mb-1.5">
                  State *
                </label>
                <select
                  id="chk-state"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {errors.state && <p className="text-xs text-brand-danger mt-1">{errors.state}</p>}
              </div>
            </div>
          </section>

          {/* Shipping Info Banner */}
          <section className="bg-brand-surface border border-brand-border rounded-xl p-5 flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-brand-ink">
                Standard Express Delivery (3–5 Business Days)
              </h3>
              <p className="text-xs text-brand-subtle mt-1">
                Dispatched within 24 hours with live SMS &amp; email tracking updates.
              </p>
            </div>
          </section>

          {/* Payment Method Selection */}
          <section className="bg-brand-surface border border-brand-border rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-brand-ink">
                2. Payment Method
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-subtle">
                <Lock className="w-3.5 h-3.5" />
                Encrypted
              </span>
            </div>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-colors ${
                  form.paymentMethod === 'online'
                    ? 'border-brand-ink bg-brand-muted/60'
                    : 'border-brand-border hover:border-brand-ink/50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={form.paymentMethod === 'online'}
                  onChange={() => updateField('paymentMethod', 'online')}
                  className="mt-1 accent-brand-ink"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-brand-ink flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-brand-accent" />
                      Online Payment (UPI, Cards, Netbanking)
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-accentSoft text-brand-accent">
                      Razorpay Ready
                    </span>
                  </div>
                  <p className="text-xs text-brand-subtle mt-1">
                    Frontend mock mode active — Member 3 will connect live Razorpay checkout &amp; webhooks here.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-colors ${
                  form.paymentMethod === 'cod'
                    ? 'border-brand-ink bg-brand-muted/60'
                    : 'border-brand-border hover:border-brand-ink/50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={form.paymentMethod === 'cod'}
                  onChange={() => updateField('paymentMethod', 'cod')}
                  className="mt-1 accent-brand-ink"
                />
                <div className="flex-1">
                  <span className="font-semibold text-sm text-brand-ink flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-brand-success" />
                    Cash on Delivery (COD)
                  </span>
                  <p className="text-xs text-brand-subtle mt-1">
                    Pay via cash or UPI QR code at your doorstep upon delivery.
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Items Preview & Order Summary */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <div className="bg-brand-surface border border-brand-border rounded-xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-brand-ink">
              Items in Your Order ({totals.itemCount})
            </h3>
            <div className="divide-y divide-brand-border max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.lineId} className="py-2.5 flex items-center gap-3">
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-16 rounded object-cover bg-brand-muted shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-brand-ink truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-brand-subtle">
                      Size {item.size} &bull; {item.color} &bull; Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-brand-ink shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <OrderSummary
            totals={totals}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={applyCoupon}
            onRemoveCoupon={removeCoupon}
          >
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Placing Order...'
                  : form.paymentMethod === 'online'
                  ? `Pay ${formatPrice(totals.total)} (Demo)`
                  : `Place COD Order (${formatPrice(totals.total)})`}
              </span>
            </button>
          </OrderSummary>
        </div>
      </form>
    </div>
  )
}
