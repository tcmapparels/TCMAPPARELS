import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Heart, Package, ShoppingBag, User, X } from 'lucide-react'
import BRAND_CONFIG from '../config/brand'
import BrandLogo from './BrandLogo'

export default function MobileMenu({ isOpen, onClose, navLinks = [], user, cartCount, wishlistCount }) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xs bg-brand-surface h-full flex flex-col shadow-elevated">
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
          <Link to="/" onClick={onClose} aria-label={`${BRAND_CONFIG.name} Home`}>
            <BrandLogo variant="dark" size="sm" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="p-1.5 rounded-md hover:bg-brand-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={onClose}
              className="flex items-center justify-between px-3 py-3 rounded-lg text-sm font-semibold text-brand-ink hover:bg-brand-muted transition-colors"
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 text-brand-subtle" />
            </Link>
          ))}

          <div className="pt-4 mt-4 border-t border-brand-border space-y-1">
            <Link
              to={user ? '/account' : '/login'}
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-ink hover:bg-brand-muted"
            >
              <User className="w-4 h-4" />
              <span>{user ? `Hi, ${user.fullName.split(' ')[0]}` : 'Sign In / Register'}</span>
            </Link>
            <Link
              to="/orders"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-ink hover:bg-brand-muted"
            >
              <Package className="w-4 h-4" />
              <span>My Orders &amp; Tracking</span>
            </Link>
            <Link
              to="/account?tab=wishlist"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-brand-ink hover:bg-brand-muted"
            >
              <span className="flex items-center gap-3">
                <Heart className="w-4 h-4" />
                Wishlist
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-muted">
                {wishlistCount}
              </span>
            </Link>
            <Link
              to="/cart"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-brand-ink hover:bg-brand-muted"
            >
              <span className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4" />
                Shopping Bag
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-ink text-white">
                {cartCount}
              </span>
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-brand-border bg-brand-bg text-xs text-brand-subtle">
          <p className="font-medium text-brand-ink">{BRAND_CONFIG.tagline}</p>
          <p className="mt-1">Need help? {BRAND_CONFIG.supportEmail}</p>
        </div>
      </div>
    </div>
  )
}
