import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, MapPin, RefreshCw, Ruler, ShieldCheck, Star, Truck, X, Zap } from 'lucide-react'
import productsData from '../data/products.json'
import { productService } from '../services/api'
import { useCart, useToast } from '../hooks/useStore'
import { formatPrice, isValidPinCode } from '../utils/formatters'
import Breadcrumb from '../components/Breadcrumb'
import ImageGallery from '../components/ImageGallery'
import ColorSelector from '../components/ColorSelector'
import SizeSelector from '../components/SizeSelector'
import QuantitySelector from '../components/QuantitySelector'
import AddToCartButton from '../components/AddToCartButton'
import WishlistButton from '../components/WishlistButton'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { showToast } = useToast()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('details')

  const [pinCode, setPinCode] = useState('')
  const [pinStatus, setPinStatus] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    productService
      .getById(id)
      .then((item) => {
        if (!active) return
        setProduct(item)
        setSelectedSize(item.availableSizes?.[0] || '')
        setSelectedColor(item.availableColors?.[0] || null)
        setQuantity(1)
        setPinStatus(null)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setProduct(null)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const relatedProducts = useMemo(() => {
    if (!product) return []
    return productsData
      .filter((p) => p.id !== product.id && (p.gender === product.gender || p.category === product.category))
      .slice(0, 4)
  }, [product])

  const handlePinCheck = (e) => {
    e.preventDefault()
    if (!isValidPinCode(pinCode)) {
      setPinStatus({
        ok: false,
        message: 'Enter a valid 6-digit Indian PIN code (e.g., 560038).',
      })
      return
    }
    setPinStatus({
      ok: true,
      message: `Delivery available to ${pinCode}. Estimated arrival in 3–5 business days. COD eligible.`,
    })
  }

  const handleBuyNow = () => {
    if (!product || product.stock <= 0) return
    addToCart(product, selectedSize, selectedColor, quantity)
    showToast(`${product.name} added — proceeding to checkout`, 'success')
    navigate('/checkout')
  }

  if (loading) return <LoadingSpinner fullScreen label="Loading garment details..." />

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Product not found"
          description="This garment may have moved or is no longer available."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    )
  }

  const genderPath =
    product.gender === 'Men' ? '/men' : product.gender === 'Women' ? '/women' : '/kids'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumb
        items={[
          { label: product.gender, to: genderPath },
          { label: product.category, to: `/shop?category=${encodeURIComponent(product.category)}` },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Product Image Gallery */}
        <div className="lg:col-span-6">
          <ImageGallery images={product.images} productName={product.name} />
        </div>

        {/* Right: Product Configuration & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">
                {product.gender} &bull; {product.category}
              </span>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium bg-brand-muted px-2.5 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating}</span>
                <span className="text-brand-subtle">({product.reviews} reviews)</span>
              </div>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 flex-wrap">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-brand-ink">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-base text-brand-subtle line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-bold bg-brand-accentSoft text-brand-accent rounded">
                    Save {product.discount}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-brand-subtle mt-1">Inclusive of all taxes</p>
          </div>

          <p className="text-sm sm:text-base text-brand-subtle leading-relaxed">
            {product.description}
          </p>

          {/* Stock Indicator */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-brand-success">
                <Check className="w-4 h-4" />
                In Stock ({product.stock} pieces ready to ship)
              </span>
            ) : (
              <span className="text-brand-danger">Currently Out of Stock</span>
            )}
          </div>

          {/* Color & Size Selectors */}
          <div className="space-y-5 pt-2 border-t border-brand-border">
            <ColorSelector
              colors={product.availableColors}
              selectedColor={selectedColor}
              onSelect={setSelectedColor}
            />

            <SizeSelector
              sizes={product.availableSizes}
              selectedSize={selectedSize}
              onSelect={setSelectedSize}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
            />

            <div>
              <span className="block text-sm font-medium text-brand-ink mb-2">Quantity</span>
              <QuantitySelector
                quantity={quantity}
                max={Math.min(product.stock || 10, 10)}
                onChange={setQuantity}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <AddToCartButton
              product={product}
              selectedSize={selectedSize}
              selectedColor={selectedColor}
              quantity={quantity}
              className="flex-1 py-3.5 px-6 bg-brand-ink text-white hover:bg-brand-accent text-sm"
            />
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-brand-accent text-white text-sm font-semibold rounded-md hover:bg-brand-accentHover transition-colors disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>Buy Now</span>
            </button>
            <WishlistButton
              product={product}
              showLabel
              className="py-3.5 px-5 border border-brand-border rounded-md bg-brand-surface hover:border-brand-ink text-sm font-medium"
            />
          </div>

          {/* PIN Code Delivery Checker */}
          <div className="p-4 rounded-xl bg-brand-muted/70 border border-brand-border">
            <label htmlFor="pincode-input" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-ink mb-2.5">
              <MapPin className="w-3.5 h-3.5 text-brand-accent" />
              Check Delivery Availability
            </label>
            <form onSubmit={handlePinCheck} className="flex gap-2">
              <input
                id="pincode-input"
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN code"
                className="flex-1 px-3 py-2 text-sm bg-brand-surface border border-brand-border rounded-md focus:outline-none focus:border-brand-ink"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs sm:text-sm font-semibold bg-brand-ink text-white rounded-md hover:bg-brand-accent transition-colors"
              >
                Check
              </button>
            </form>
            {pinStatus && (
              <p
                className={`mt-2 text-xs font-medium ${
                  pinStatus.ok ? 'text-brand-success' : 'text-brand-danger'
                }`}
              >
                {pinStatus.message}
              </p>
            )}
          </div>

          {/* Product & Shipping Tabs */}
          <div className="border border-brand-border rounded-xl bg-brand-surface overflow-hidden">
            <div className="flex border-b border-brand-border">
              {[
                { id: 'details', label: 'Product Details' },
                { id: 'shipping', label: 'Shipping & Returns' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-3 px-4 text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-brand-muted text-brand-ink border-b-2 border-brand-ink'
                      : 'text-brand-subtle hover:text-brand-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 text-sm text-brand-subtle space-y-2.5">
              {activeTab === 'details' ? (
                <>
                  <p>
                    <strong className="text-brand-ink">Fabric:</strong>{' '}
                    {product.fabric || '100% Combed Natural Cotton'}
                  </p>
                  <p>
                    <strong className="text-brand-ink">Fit:</strong> {product.fit || 'Regular Modern Fit'}
                  </p>
                  <p>
                    <strong className="text-brand-ink">Care:</strong> Machine wash cold with similar colors, gentle cycle, dry in shade.
                  </p>
                </>
              ) : (
                <>
                  <p className="flex items-start gap-2">
                    <Truck className="w-4 h-4 shrink-0 mt-0.5 text-brand-ink" />
                    <span>Free express shipping on orders above ₹1,499; standard ₹99 below threshold.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <RefreshCw className="w-4 h-4 shrink-0 mt-0.5 text-brand-ink" />
                    <span>15-day hassle-free returns &amp; instant size exchanges with doorstep pickup.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-brand-ink" />
                    <span>100% authentic garment guarantee with GST invoice.</span>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-brand-border">
          <h2 className="font-display text-2xl font-extrabold text-brand-ink mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
        >
          <div className="bg-brand-surface rounded-2xl max-w-lg w-full p-6 shadow-elevated border border-brand-border">
            <div className="flex items-center justify-between pb-3 border-b border-brand-border mb-4">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Ruler className="w-5 h-5 text-brand-accent" />
                Standard Garment Size Guide (Inches)
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="p-1 rounded-md hover:bg-brand-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-brand-muted text-brand-ink">
                    <th className="p-2.5 font-semibold">Size</th>
                    <th className="p-2.5 font-semibold">Chest / Bust</th>
                    <th className="p-2.5 font-semibold">Waist</th>
                    <th className="p-2.5 font-semibold">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border text-brand-subtle">
                  <tr><td className="p-2.5 font-semibold text-brand-ink">XS</td><td className="p-2.5">34–36</td><td className="p-2.5">26–28</td><td className="p-2.5">26.5</td></tr>
                  <tr><td className="p-2.5 font-semibold text-brand-ink">S</td><td className="p-2.5">36–38</td><td className="p-2.5">28–30</td><td className="p-2.5">27.5</td></tr>
                  <tr><td className="p-2.5 font-semibold text-brand-ink">M</td><td className="p-2.5">38–40</td><td className="p-2.5">30–32</td><td className="p-2.5">28.5</td></tr>
                  <tr><td className="p-2.5 font-semibold text-brand-ink">L</td><td className="p-2.5">40–42</td><td className="p-2.5">32–34</td><td className="p-2.5">29.5</td></tr>
                  <tr><td className="p-2.5 font-semibold text-brand-ink">XL</td><td className="p-2.5">42–44</td><td className="p-2.5">34–36</td><td className="p-2.5">30.5</td></tr>
                  <tr><td className="p-2.5 font-semibold text-brand-ink">XXL</td><td className="p-2.5">44–46</td><td className="p-2.5">36–38</td><td className="p-2.5">31.5</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-brand-subtle">
              Tip: If you are between sizes, choose the larger size for a relaxed drape.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
