import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth, useToast } from '../hooks/useStore'
import { isValidEmail, isValidPhone } from '../utils/formatters'
import BRAND_CONFIG from '../config/brand'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const { showToast } = useToast()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const validate = () => {
    const next = {}
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.'
    }
    if (!isValidEmail(form.email)) {
      next.email = 'Please enter a valid email address.'
    }
    if (!isValidPhone(form.phone)) {
      next.phone = 'Enter a valid 10-digit mobile number.'
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    if (!form.acceptTerms) {
      next.acceptTerms = 'Please accept the Terms & Conditions to continue.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })
      showToast(`Account created! Welcome to ${BRAND_CONFIG.name}.`, 'success')
      navigate('/account')
    } catch {
      showToast('Registration failed. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 sm:p-8 shadow-card">
        <div className="text-center mb-6">
          <span className="text-[11px] font-bold uppercase tracking-widest text-brand-accent">
            Create Account
          </span>
          <h1 className="font-display text-2xl font-extrabold text-brand-ink mt-1">
            Join {BRAND_CONFIG.name}
          </h1>
          <p className="text-xs sm:text-sm text-brand-subtle mt-1">
            Track orders effortlessly, save your wishlist, and speed through checkout.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-brand-ink mb-1.5">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="Ananya Menon"
              className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
            />
            {errors.fullName && <p className="text-xs text-brand-danger mt-1">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-brand-ink mb-1.5">
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="ananya@tcmapparels.com"
              className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
            />
            {errors.email && <p className="text-xs text-brand-danger mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-brand-ink mb-1.5">
              Phone Number *
            </label>
            <input
              id="reg-phone"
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
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-brand-ink mb-1.5">
              Password *
            </label>
            <div className="relative">
              <input
                id="reg-pass"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-ink"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-brand-danger mt-1">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-brand-ink mb-1.5">
              Confirm Password *
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              placeholder="Re-enter password"
              className="w-full px-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-brand-danger mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          <div>
            <label className="flex items-start gap-2.5 text-xs text-brand-subtle cursor-pointer">
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={(e) => updateField('acceptTerms', e.target.checked)}
                className="mt-0.5 accent-brand-ink rounded"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="font-semibold text-brand-ink underline">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy-policy" className="font-semibold text-brand-ink underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.acceptTerms && (
              <p className="text-xs text-brand-danger mt-1">{errors.acceptTerms}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-brand-border text-center text-xs sm:text-sm text-brand-subtle">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-ink hover:text-brand-accent underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
