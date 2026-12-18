/**
 * Central Brand & Storefront Configuration
 * Update BRAND_CONFIG (or VITE_BRAND_NAME in .env) to manage TCMAPPARELS identity from one place.
 */
export const BRAND_CONFIG = {
  name: import.meta.env.VITE_BRAND_NAME || 'TCMAPPARELS',
  tagline: 'Style That Defines You.',
  shortTagline: 'Style That Defines You.',
  description:
    'Thoughtfully tailored essentials, elevated casuals, and seasonal staples designed for comfort, longevity, and effortless everyday dressing.',
  supportEmail: 'support@tcmapparels.com',
  ordersEmail: 'orders@tcmapparels.com',
  supportPhone: '+91 80 4123 8900',
  headquarters: 'Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038',
  currency: {
    code: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
  shipping: {
    freeThreshold: 1499,
    standardFee: 99,
    expressFee: 199,
    estimatedDays: '3–5 business days',
  },
  features: {
    enableKidsCollection: true,
    enableVoiceSearchHint: true,
    enableCashOnDelivery: true,
  },
  coupons: {
    WELCOME10: { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 999, label: '10% off on orders above ₹999' },
    TCM250: { code: 'TCM250', type: 'flat', value: 250, minOrder: 1999, label: 'Flat ₹250 off above ₹1,999' },
    FESTIVE15: { code: 'FESTIVE15', type: 'percent', value: 15, minOrder: 2499, label: '15% off festive special above ₹2,499' },
  },
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
}

export default BRAND_CONFIG
