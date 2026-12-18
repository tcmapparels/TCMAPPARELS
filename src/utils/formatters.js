import BRAND_CONFIG from '../config/brand'

/**
 * Format numeric price into store currency (INR by default).
 */
export function formatPrice(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat(BRAND_CONFIG.currency.locale, {
    style: 'currency',
    currency: BRAND_CONFIG.currency.code,
    maximumFractionDigits: 0,
  }).format(num)
}

/**
 * Compute discount percentage from originalPrice and current price.
 */
export function calculateDiscount(originalPrice, price) {
  if (!originalPrice || originalPrice <= price) return 0
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

/**
 * Format ISO date string into readable date.
 */
export function formatDate(dateString) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Validate standard Indian 6-digit PIN code.
 */
export function isValidPinCode(pin) {
  return /^[1-9][0-9]{5}$/.test(String(pin || '').trim())
}

/**
 * Validate email address.
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

/**
 * Validate Indian 10-digit mobile number.
 */
export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'))
}
