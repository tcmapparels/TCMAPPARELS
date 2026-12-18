import React, { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import BRAND_CONFIG from '../config/brand'
import { useAuth, useCart, useWishlist } from '../hooks/useStore'
import SearchBar from './SearchBar'
import MobileMenu from './MobileMenu'
import BrandLogo from './BrandLogo'

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const { totals } = useCart()
  const { wishlistCount } = useWishlist()
  const { user } = useAuth()

  const navLinks = [
    { label: 'All Shop', to: '/shop' },
    { label: 'Men', to: '/men' },
    { label: 'Women', to: '/women' },
    ...(BRAND_CONFIG.features.enableKidsCollection ? [{ label: 'Kids', to: '/kids' }] : []),
    { label: 'New Arrivals', to: '/shop?sort=newest' },
    { label: 'Offers', to: '/shop?offers=true' },
  ]

  return (
    <>
      <header className="sticky top-0 z-30 bg-brand-surface/95 backdrop-blur-md border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2 sm:gap-3 lg:gap-6">
            {/* Left: Mobile Hamburger + Brand Logo */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-1.5 sm:p-2 -ml-1 sm:-ml-2 rounded-md text-brand-ink hover:bg-brand-muted"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                to="/"
                aria-label={`${BRAND_CONFIG.name} Home`}
                className="flex items-center py-1"
              >
                <BrandLogo variant="dark" size="md" />
              </Link>
            </div>

            {/* Center: Desktop Navigation */}
            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 xl:gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  className={({ isActive }) =>
                    `text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-brand-accent font-semibold'
                        : 'text-brand-ink hover:text-brand-accent'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Right: Desktop Search + Actions */}
            <div className="flex items-center gap-0.5 min-[375px]:gap-1.5 sm:gap-2.5 flex-1 lg:flex-initial justify-end">
              <SearchBar className="hidden md:block w-48 lg:w-60 xl:w-72" />

              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Toggle mobile search"
                className="md:hidden p-1.5 sm:p-2 rounded-md text-brand-ink hover:bg-brand-muted"
              >
                {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>

              <Link
                to={user ? '/account' : '/login'}
                aria-label={user ? 'Customer account' : 'Login'}
                className="inline-flex items-center gap-1.5 p-1.5 sm:p-2 rounded-md text-brand-ink hover:bg-brand-muted transition-colors"
              >
                <User className="w-5 h-5" />
                {user && (
                  <span className="hidden xl:inline text-xs font-semibold max-w-[80px] truncate">
                    {user.fullName.split(' ')[0]}
                  </span>
                )}
              </Link>

              <Link
                to="/account?tab=wishlist"
                aria-label={`Wishlist (${wishlistCount} items)`}
                className="relative p-1.5 sm:p-2 rounded-md text-brand-ink hover:bg-brand-muted transition-colors"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 text-[10px] font-bold bg-brand-accent text-white rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label={`Shopping cart (${totals.itemCount} items)`}
                className="relative inline-flex items-center gap-1.5 p-1.5 sm:p-2 rounded-md text-brand-ink hover:bg-brand-muted transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                {totals.itemCount > 0 && (
                  <span className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 text-[10px] font-bold bg-brand-ink text-white rounded-full flex items-center justify-center">
                    {totals.itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Expandable Mobile Search */}
          {mobileSearchOpen && (
            <div className="md:hidden pb-3 pt-1">
              <SearchBar autoFocus onSubmitDone={() => setMobileSearchOpen(false)} />
            </div>
          )}
        </div>
      </header>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navLinks={navLinks}
        user={user}
        cartCount={totals.itemCount}
        wishlistCount={wishlistCount}
      />
    </>
  )
}
