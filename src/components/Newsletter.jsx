import React, { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { isValidEmail } from '../utils/formatters'
import { useToast } from '../context/ToastContext'
import BRAND_CONFIG from '../config/brand'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const { showToast } = useToast()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setSubscribed(true)
    showToast(`Welcome to ${BRAND_CONFIG.name}! Check your inbox for code WELCOME10.`, 'success')
    setEmail('')
  }

  return (
    <section className="bg-brand-muted border border-brand-border rounded-2xl p-7 sm:p-10 lg:p-12">
      <div className="max-w-2xl mx-auto text-center">
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-brand-accent mb-2">
          Join the Community
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-ink mb-2">
          Get 10% Off Your First Order
        </h2>
        <p className="text-sm sm:text-base text-brand-subtle mb-6">
          Receive early access to seasonal lookbooks, restock alerts, and member-only offers.
        </p>

        {subscribed ? (
          <div className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-brand-success" />
            <span>You&apos;re subscribed! Use code <strong>WELCOME10</strong> at checkout.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 text-sm bg-brand-surface border border-brand-border rounded-md focus:outline-none focus:border-brand-ink"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors shrink-0"
              >
                <span>Subscribe</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {error && <p className="text-xs text-brand-danger mt-2 text-left">{error}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
