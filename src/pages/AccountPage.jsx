import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Heart, LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react'
import { useAuth, useToast, useWishlist } from '../hooks/useStore'
import { orderService } from '../services/api'
import { formatDate, formatPrice, isValidPhone, isValidPinCode } from '../utils/formatters'
import Breadcrumb from '../components/Breadcrumb'
import ProductCard from '../components/ProductCard'
import EmptyState from '../components/EmptyState'

export default function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') || 'profile'
  const [activeTab, setActiveTab] = useState(initialTab)

  const navigate = useNavigate()
  const { user, logout, updateProfile, addAddress, removeAddress } = useAuth()
  const { wishlist } = useWishlist()
  const { showToast } = useToast()

  const [editing, setEditing] = useState(false)
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  })

  const [orders, setOrders] = useState([])
  const [addrFormOpen, setAddrFormOpen] = useState(false)
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: user?.fullName || '',
    phone: '',
    line1: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
  })

  useEffect(() => {
    const tabParam = searchParams.get('tab')
    if (tabParam) setActiveTab(tabParam)
  }, [searchParams])

  useEffect(() => {
    orderService.getOrders().then(setOrders).catch(() => {})
  }, [])

  const switchTab = (tab) => {
    setActiveTab(tab)
    setSearchParams({ tab })
  }

  
  const handleSaveProfile = async (e) => {
    e.preventDefault()

    if (!profileForm.fullName.trim()) {
      showToast('Full name cannot be empty.', 'error')
      return
    }

    try {
      await updateProfile(profileForm)
      setEditing(false)
      showToast('Profile details updated.', 'success')
    } catch (error) {
      console.error('Profile update failed:', error)
      showToast('Unable to update profile. Please try again.', 'error')
    }
  }


  
  const handleAddAddress = async (e) => {
    e.preventDefault()

    if (
      !newAddr.line1.trim() ||
      !newAddr.city.trim() ||
      !isValidPinCode(newAddr.pincode) ||
      !isValidPhone(newAddr.phone)
    ) {
      showToast(
        'Please enter a valid address, phone, and 6-digit PIN code.',
        'error'
      )
      return
    }

    try {
      await addAddress(newAddr)

      setAddrFormOpen(false)
      setNewAddr({
        label: 'Home',
        fullName: user?.fullName || '',
        phone: '',
        line1: '',
        city: '',
        state: 'Karnataka',
        pincode: '',
      })

      showToast('Address saved.', 'success')
    } catch (error) {
      console.error('Address save failed:', error)
      showToast('Unable to save address. Please try again.', 'error')
    }
  }


  const handleRemoveAddress = async (addressId) => {
    try {
      await removeAddress(addressId)
      showToast('Address deleted.', 'success')
    } catch (error) {
      console.error('Address deletion failed:', error)
      showToast('Unable to delete address. Please try again.', 'error')
    }
  }



  
  const handleLogout = async () => {
    try {
      await logout()
      showToast('You have been signed out.', 'info')
      navigate('/')
    } catch (error) {
      console.error('Logout failed:', error)
      showToast('Unable to sign out. Please try again.', 'error')
    }
  }


  // Allow wishlist access even before sign-in, while prompting sign-in for profile/addresses
  if (!user && activeTab !== 'wishlist') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Breadcrumb items={[{ label: 'Account' }]} />
        <EmptyState
          icon={User}
          title="Sign in to view your account"
          description="Manage your profile, saved delivery addresses, and order history."
          actionLabel="Sign In"
          actionTo="/login"
        />
      </div>
    )
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumb items={[{ label: 'My Account' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">
            {user ? `Hello, ${user.fullName}` : 'Your Saved Wishlist'}
          </h1>
          {user && <p className="text-sm text-brand-subtle mt-0.5">{user.email}</p>}
        </div>

        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 border border-brand-border rounded-md text-xs sm:text-sm font-semibold text-brand-ink hover:bg-brand-muted self-start"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`inline-flex items-center gap-2.5 px-4 py-3 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-brand-ink text-white'
                    : 'bg-brand-surface border border-brand-border text-brand-ink hover:bg-brand-muted'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </aside>

        {/* Tab Content */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && user && (
            <div className="bg-brand-surface border border-brand-border rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-brand-border pb-4">
                <h2 className="font-display text-lg font-bold">Profile Information</h2>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileForm({ fullName: user.fullName, phone: user.phone || '' })
                      setEditing(true)
                    }}
                    className="text-xs font-semibold text-brand-accent hover:underline"
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3.5 py-2 text-sm border border-brand-border rounded-md bg-brand-bg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3.5 py-2 text-sm border border-brand-border rounded-md bg-brand-bg"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-brand-ink text-white text-xs font-semibold rounded-md hover:bg-brand-accent"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-4 py-2 border border-brand-border text-xs font-semibold rounded-md"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-brand-subtle">Full Name</dt>
                    <dd className="font-semibold text-brand-ink mt-0.5">{user.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-brand-subtle">Email</dt>
                    <dd className="font-semibold text-brand-ink mt-0.5">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-brand-subtle">Mobile</dt>
                    <dd className="font-semibold text-brand-ink mt-0.5">{user.phone || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-brand-subtle">Member ID</dt>
                    <dd className="font-semibold text-brand-ink mt-0.5">{user.id}</dd>
                  </div>
                </dl>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Recent Orders</h2>
                <Link to="/orders" className="text-xs font-semibold text-brand-accent hover:underline">
                  View Full Order History
                </Link>
              </div>
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-brand-surface border border-brand-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-brand-ink">{order.id}</p>
                    <p className="text-xs text-brand-subtle mt-0.5">
                      Placed on {formatDate(order.date)} &bull; {order.items.length} item(s) &bull;{' '}
                      <span className="font-semibold text-brand-ink">{order.status}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-brand-ink">
                      {formatPrice(order.totalAmount)}
                    </span>
                    <Link
                      to={`/track-order/${order.id}`}
                      className="px-4 py-2 bg-brand-ink text-white text-xs font-semibold rounded-md hover:bg-brand-accent"
                    >
                      Track Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'addresses' && user && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Saved Addresses</h2>
                <button
                  type="button"
                  onClick={() => setAddrFormOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-ink text-white text-xs font-semibold rounded-md hover:bg-brand-accent"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Address</span>
                </button>
              </div>

              {addrFormOpen && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-brand-surface border border-brand-border rounded-xl p-5 grid sm:grid-cols-2 gap-3.5"
                >
                  <input
                    type="text"
                    placeholder="Label (Home / Office)"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr((p) => ({ ...p, label: e.target.value }))}
                    className="px-3 py-2 text-sm border border-brand-border rounded-md bg-brand-bg"
                  />
                  <input
                    type="text"
                    placeholder="10-digit Mobile"
                    maxLength={10}
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))}
                    className="px-3 py-2 text-sm border border-brand-border rounded-md bg-brand-bg"
                  />
                  <input
                    type="text"
                    placeholder="Street Address"
                    value={newAddr.line1}
                    onChange={(e) => setNewAddr((p) => ({ ...p, line1: e.target.value }))}
                    className="sm:col-span-2 px-3 py-2 text-sm border border-brand-border rounded-md bg-brand-bg"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr((p) => ({ ...p, city: e.target.value }))}
                    className="px-3 py-2 text-sm border border-brand-border rounded-md bg-brand-bg"
                  />
                  <input
                    type="text"
                    placeholder="6-digit PIN Code"
                    maxLength={6}
                    value={newAddr.pincode}
                    onChange={(e) => setNewAddr((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))}
                    className="px-3 py-2 text-sm border border-brand-border rounded-md bg-brand-bg"
                  />
                  <div className="sm:col-span-2 flex gap-2">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-brand-ink text-white text-xs font-semibold rounded-md"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddrFormOpen(false)}
                      className="px-4 py-2 border border-brand-border text-xs font-semibold rounded-md"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {(user.addresses || []).length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="No saved addresses"
                  description="Add a shipping address for one-click checkout."
                />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {user.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-brand-surface border border-brand-border rounded-xl p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-brand-muted">
                            {addr.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAddress(addr.id)}
                            aria-label="Delete address"
                            className="p-1 text-brand-subtle hover:text-brand-danger"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm font-bold text-brand-ink">{addr.fullName}</p>
                        <p className="text-xs text-brand-subtle mt-1">
                          {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                        <p className="text-xs text-brand-subtle mt-1">Phone: {addr.phone}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              {wishlist.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Your wishlist is empty"
                  description="Tap the heart icon on any garment to save it for later."
                  actionLabel="Explore Catalog"
                  actionTo="/shop"
                />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {wishlist.map((item) => (
                    <ProductCard key={item.id} product={item} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
