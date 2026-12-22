
import { describe, it, expect } from 'vitest'

import {
  formatPrice,
  calculateDiscount,
  formatDate,
  isValidPinCode,
  isValidEmail,
  isValidPhone,
} from '../formatters'

describe('formatPrice', () => {
  it('should format a numeric price', () => {
    expect(formatPrice(1000)).toBeTruthy()
    expect(typeof formatPrice(1000)).toBe('string')
  })

  it('should handle invalid price values', () => {
    expect(formatPrice('invalid')).toBeTruthy()
  })
})

describe('calculateDiscount', () => {
  it('should calculate discount percentage correctly', () => {
    expect(calculateDiscount(1000, 800)).toBe(20)
  })

  it('should return zero when there is no discount', () => {
    expect(calculateDiscount(1000, 1000)).toBe(0)
  })

  it('should return zero when original price is lower', () => {
    expect(calculateDiscount(800, 1000)).toBe(0)
  })
})

describe('formatDate', () => {
  it('should format a valid date', () => {
    expect(formatDate('2026-12-22')).toContain('2026')
  })

  it('should return empty string for empty input', () => {
    expect(formatDate('')).toBe('')
  })
})

describe('isValidPinCode', () => {
  it('should accept a valid Indian PIN code', () => {
    expect(isValidPinCode('641001')).toBe(true)
  })

  it('should reject an invalid PIN code', () => {
    expect(isValidPinCode('12345')).toBe(false)
    expect(isValidPinCode('012345')).toBe(false)
  })
})

describe('isValidEmail', () => {
  it('should accept a valid email', () => {
    expect(isValidEmail('test@example.com')).toBe(true)
  })

  it('should reject an invalid email', () => {
    expect(isValidEmail('test@')).toBe(false)
  })
})

describe('isValidPhone', () => {
  it('should accept a valid 10-digit mobile number', () => {
    expect(isValidPhone('9876543210')).toBe(true)
  })

  it('should accept a 12-digit number starting with 91', () => {
    expect(isValidPhone('919876543210')).toBe(true)
  })

  it('should reject an invalid mobile number', () => {
    expect(isValidPhone('12345')).toBe(false)
  })
})
