import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, Mail, MapPin, Phone, Send } from 'lucide-react'
import BRAND_CONFIG from '../config/brand'
import IMAGES from '../data/images'
import Breadcrumb from '../components/Breadcrumb'
import SmartImage from '../components/SmartImage'
import { isValidEmail } from '../utils/formatters'
import { useToast } from '../hooks/useStore'

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <Breadcrumb items={[{ label: 'About Us' }]} />
      <div className="rounded-2xl overflow-hidden border border-brand-border bg-brand-surface">
        <SmartImage
          src={IMAGES.aboutBanner}
          alt={`Inside ${BRAND_CONFIG.name}`}
          className="w-full h-56 sm:h-80 object-cover"
        />
        <div className="p-6 sm:p-10 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">
            Our Story
          </span>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-brand-ink">
            Designed for Real Wardrobes, Crafted with Intention.
          </h1>
          <p className="text-sm sm:text-base text-brand-subtle leading-relaxed">
            {BRAND_CONFIG.name} was founded to bridge the gap between high-craft atelier tailoring and honest everyday pricing. Every garment begins with long-staple combed cotton, European flax linen, or artisanal handloom weaves—tested for breathability, drape, and wash longevity.
          </p>
          <p className="text-sm sm:text-base text-brand-subtle leading-relaxed">
            From crisp office-ready Oxford shirts and structured outerwear to handloom kurtis and play-proof organic kidswear, our collections focus on timeless silhouettes over disposable trends.
          </p>
        </div>
      </div>
    </div>
  )
}

export function ContactPage() {
  const { showToast } = useToast()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !isValidEmail(form.email) || !form.message.trim()) {
      setError('Please complete your name, a valid email address, and your message.')
      return
    }
    setError('')
    setSent(true)
    showToast('Your message has been received by our support desk.', 'success')
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: 'Contact Us' }]} />
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink mb-2">
        Contact Customer Care
      </h1>
      <p className="text-sm text-brand-subtle mb-8">
        Questions about sizing, bulk orders, or an existing shipment? We respond within 24 hours.
      </p>

      <div className="grid md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-brand-surface border border-brand-border space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-brand-ink">Flagship Studio</p>
                <p className="text-brand-subtle mt-0.5">{BRAND_CONFIG.headquarters}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-brand-ink">Support Line</p>
                <p className="text-brand-subtle mt-0.5">{BRAND_CONFIG.supportPhone} (Mon–Sat, 9 AM – 7 PM)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-brand-ink">Email</p>
                <p className="text-brand-subtle mt-0.5">{BRAND_CONFIG.supportEmail}</p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="md:col-span-7 bg-brand-surface border border-brand-border rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold">Send a Message</h2>
          {sent && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              Thank you for writing to {BRAND_CONFIG.name}! Our team will get back to you shortly.
            </div>
          )}
          {error && <p className="text-xs text-brand-danger">{error}</p>}

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Your Name *"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg"
            />
            <input
              type="email"
              placeholder="Your Email *"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg"
            />
          </div>
          <input
            type="text"
            placeholder="Subject (e.g., Order Inquiry, Sizing Help)"
            value={form.subject}
            onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg"
          />
          <textarea
            rows={4}
            placeholder="How can we help? *"
            value={form.message}
            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Submit Inquiry</span>
          </button>
        </form>
      </div>
    </div>
  )
}

const FAQS = [
  {
    q: 'How long does shipping take?',
    a: 'Orders are dispatched within 24 business hours and typically arrive in 3–5 business days across metro and tier-2 cities.',
  },
  {
    q: 'What is your return and size exchange policy?',
    a: 'We offer a 15-day hassle-free return and instant size exchange policy on all unworn garments with original tags intact.',
  },
  {
    q: 'Do you offer Cash on Delivery (COD)?',
    a: 'Yes! Cash on Delivery as well as UPI, Credit/Debit Cards, and Netbanking are supported at checkout.',
  },
  {
    q: 'How do I check if my PIN code is serviceable?',
    a: 'Every product detail page includes a live PIN code checker right below the Add to Cart and Buy Now actions.',
  },
]

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: 'FAQ' }]} />
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink mb-6">
        Frequently Asked Questions
      </h1>
      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx
          return (
            <div key={item.q} className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? -1 : idx)}
                className="w-full flex items-center justify-between gap-4 p-5 text-left font-display text-sm sm:text-base font-bold text-brand-ink"
              >
                <span>{item.q}</span>
                {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
              </button>
              {open && (
                <div className="px-5 pb-5 text-sm text-brand-subtle leading-relaxed border-t border-brand-border pt-3">
                  {item.a}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PolicyLayout({ title, updated, sections }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: title }]} />
      <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">{title}</h1>
          <p className="text-xs text-brand-subtle mt-1">Last updated: {updated}</p>
        </div>
        <div className="space-y-5 text-sm sm:text-base text-brand-subtle leading-relaxed">
          {sections.map((sec) => (
            <div key={sec.heading}>
              <h2 className="font-display text-base sm:text-lg font-bold text-brand-ink mb-1.5">
                {sec.heading}
              </h2>
              <p>{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          heading: '1. Information We Collect',
          body: `${BRAND_CONFIG.name} collects only the details required to fulfill your clothing orders, manage your account, and improve product recommendations.`,
        },
        {
          heading: '2. Payment Security',
          body: 'We do not store raw card numbers on our servers. Online transactions are processed securely through PCI-DSS compliant payment partners.',
        },
        {
          heading: '3. Data Protection',
          body: `For data deletion or privacy requests, contact ${BRAND_CONFIG.supportEmail}.`,
        },
      ]}
    />
  )
}

export function TermsPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      updated="December 2026"
      sections={[
        {
          heading: '1. Storefront Usage',
          body: `By accessing ${BRAND_CONFIG.name}, you agree to provide accurate delivery and contact information when placing orders.`,
        },
        {
          heading: '2. Pricing & Taxes',
          body: 'All garment prices are listed in INR (₹) inclusive of applicable GST unless stated otherwise.',
        },
        {
          heading: '3. Product Representation',
          body: 'We make every effort to display fabric colors accurately; minor screen variations may occur across devices.',
        },
      ]}
    />
  )
}

export function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping Policy"
      updated="December 2026"
      sections={[
        {
          heading: '1. Processing & Dispatch',
          body: 'In-stock garments are packed and dispatched within 24 business hours from our Bengaluru fulfillment hub.',
        },
        {
          heading: '2. Shipping Rates',
          body: `Orders above ₹${BRAND_CONFIG.shipping.freeThreshold.toLocaleString('en-IN')} qualify for complimentary express delivery. Standard delivery below this threshold is ₹${BRAND_CONFIG.shipping.standardFee}.`,
        },
        {
          heading: '3. Delivery Windows',
          body: `Estimated delivery across India is ${BRAND_CONFIG.shipping.estimatedDays}.`,
        },
      ]}
    />
  )
}

export function ReturnPolicyPage() {
  return (
    <PolicyLayout
      title="Return & Refund Policy"
      updated="December 2026"
      sections={[
        {
          heading: '1. 15-Day Easy Returns',
          body: 'You may request a return or size exchange within 15 days of delivery provided items are unworn, unwashed, and have original tags attached.',
        },
        {
          heading: '2. Refund Timeline',
          body: 'Once picked up and quality-checked, refunds to the original payment method are initiated within 3–5 business days.',
        },
      ]}
    />
  )
}

export function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <p className="font-display text-6xl font-extrabold text-brand-accent mb-3">404</p>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-ink mb-2">
        Page Not Found
      </h1>
      <p className="text-sm sm:text-base text-brand-subtle mb-8">
        The page you are looking for might have been moved or doesn&apos;t exist.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="px-6 py-3 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors"
        >
          Back to Home
        </Link>
        <Link
          to="/shop"
          className="px-6 py-3 border border-brand-border bg-brand-surface text-brand-ink text-sm font-semibold rounded-md hover:border-brand-ink transition-colors"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  )
}
