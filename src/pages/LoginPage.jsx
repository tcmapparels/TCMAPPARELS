import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useAuth, useToast } from '../hooks/useStore'
import { isValidEmail } from '../utils/formatters'
import BRAND_CONFIG from '../config/brand'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { showToast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [forgotNotice, setForgotNotice] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const next = {}
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.'
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await login({ email, password, rememberMe })
      showToast(`Signed in to ${BRAND_CONFIG.name}`, 'success')
      navigate('/account')
    } catch {
      showToast('Sign in failed. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-brand-surface border border-brand-border rounded-2xl p-6 sm:p-8 shadow-card">
        <div className="text-center mb-6">
          <span className="text-[11px] font-bold uppercase tracking-widest text-brand-accent">
            Welcome Back
          </span>
          <h1 className="font-display text-2xl font-extrabold text-brand-ink mt-1">
            Sign In to {BRAND_CONFIG.name}
          </h1>
          <p className="text-xs sm:text-sm text-brand-subtle mt-1">
            Access your orders, saved addresses, and wishlist.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-brand-ink mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-brand-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }))
                }}
                placeholder="you@tcmapparels.com"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
              />
            </div>
            {errors.email && <p className="text-xs text-brand-danger mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-brand-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) setErrors((p) => ({ ...p, password: '' }))
                }}
                placeholder="Minimum 6 characters"
                className="w-full pl-9 pr-10 py-2.5 text-sm border border-brand-border rounded-md bg-brand-bg focus:outline-none focus:border-brand-ink"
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

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-brand-subtle">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-brand-ink rounded"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setForgotNotice(true)}
              className="font-semibold text-brand-accent hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {forgotNotice && (
            <p className="text-xs p-3 rounded-lg bg-brand-muted text-brand-ink">
              Password reset links will be sent via Member 2&apos;s auth service once backend APIs are connected.
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-ink text-white text-sm font-semibold rounded-md hover:bg-brand-accent transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-brand-border text-center text-xs sm:text-sm text-brand-subtle">
          New to {BRAND_CONFIG.name}?{' '}
          <Link to="/register" className="font-semibold text-brand-ink hover:text-brand-accent underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  )
}
