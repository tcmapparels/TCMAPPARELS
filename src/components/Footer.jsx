import React from 'react'
import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import BRAND_CONFIG from '../config/brand'
import BrandLogo from './BrandLogo'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-brand-ink text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand Summary */}
          <div>
            <Link to="/" aria-label={`${BRAND_CONFIG.name} Home`} className="inline-block">
              <BrandLogo variant="light" size="md" showTagline />
            </Link>
            <p className="mt-4 text-sm text-white/75 leading-relaxed">
              {BRAND_CONFIG.description}
            </p>
            <div className="mt-5 space-y-2 text-xs text-white/75">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-white/60" />
                <span>{BRAND_CONFIG.headquarters}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-white/60" />
                <span>{BRAND_CONFIG.supportPhone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-white/60" />
                <span>{BRAND_CONFIG.supportEmail}</span>
              </p>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Shop Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link to="/shop" className="hover:text-white transition-colors">All Products</Link></li>
              <li><Link to="/men" className="hover:text-white transition-colors">Men&apos;s Collection</Link></li>
              <li><Link to="/women" className="hover:text-white transition-colors">Women&apos;s Collection</Link></li>
              {BRAND_CONFIG.features.enableKidsCollection && (
                <li><Link to="/kids" className="hover:text-white transition-colors">Kids Collection</Link></li>
              )}
              <li><Link to="/shop?sort=newest" className="hover:text-white transition-colors">New Arrivals</Link></li>
              <li><Link to="/shop?offers=true" className="hover:text-white transition-colors">Seasonal Offers</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Customer Service
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link to="/account" className="hover:text-white transition-colors">My Account</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">My Orders</Link></li>
              <li><Link to="/track-order" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About {BRAND_CONFIG.name}</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">Help &amp; FAQ</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Policies &amp; Trust
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link to="/shipping-policy" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link to="/return-policy" className="hover:text-white transition-colors">Return &amp; Refund Policy</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
            </ul>
            <div className="mt-6 p-3.5 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>100% Secure Shopping</span>
              </div>
              <p className="text-[11px] text-white/65 leading-relaxed">
                Supports UPI, Cards, Netbanking (Razorpay integration ready) &amp; Cash on Delivery.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>&copy; {year} {BRAND_CONFIG.name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Frontend Storefront v1.0</span>
            <span>&bull;</span>
            <span>GST Compliant Billing Ready</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
