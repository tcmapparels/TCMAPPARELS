# TCMAPPARELS — Contemporary Clothing E-Commerce Frontend

A responsive, commercial-grade clothing e-commerce storefront built with **React.js**, **Vite**, **Tailwind CSS**, **React Router DOM**, **Axios**, and **Context API**.

> **Team Scope:** Member 1 — Frontend & UI/UX Development  
> **Git Branch Convention:** `member-1-frontend` (do not push directly to `main`; integrate via Pull Request)

---

## Features Implemented

- **Configurable Brand Identity:** Change the store name, contact details, shipping thresholds, coupons, and Kidswear toggle from a single file (`src/config/brand.js`) or `VITE_BRAND_NAME` in `.env`.
- **Responsive Design (Mobile-First):** Adapts smoothly from `320px` small mobile screens up to `1440px+` large desktops with zero horizontal overflow, slide-out mobile navigation, expandable mobile search, and a slide-out filter drawer.
- **Complete Customer-Facing Pages:**
  - **Home Page (`/`):** Announcement bar, Hero banner, Shop by Category, Men's & Women's Collections, New Arrivals, Trending Products, Best Sellers, Seasonal & Promotional Banners, Featured Products, Why Shop With Us, Customer Testimonials, Newsletter signup, and Footer.
  - **Catalog & Collections (`/shop`, `/men`, `/women`, `/kids`):** Live search, category/gender/size/color/price/availability filters, sorting (Popularity, Newest, Price Low-High, Price High-Low), product count, and Load More pagination.
  - **Product Details (`/product/:id`):** Multi-image thumbnail gallery, size & color selectors, Size Guide modal, stock indicator, PIN code delivery checker, Add to Cart, Buy Now, Wishlist toggle, Product & Shipping tabs, and Related Products.
  - **Shopping Cart (`/cart`):** Persistent cart (`localStorage`), quantity controls, line-item removal, coupon validation (`WELCOME10`, `TCM250`, `FESTIVE15`), free-shipping progress, and order summary.
  - **Checkout (`/checkout`):** Validated customer & shipping form, Online Payment (Razorpay integration ready for Member 3) and Cash on Delivery selection, and instant demo order creation.
  - **Auth & Account (`/login`, `/register`, `/account`, `/orders`, `/track-order`):** Form validation, show/hide password, editable profile, saved addresses, wishlist tab, order history, and a 6-stage visual order tracking timeline.
  - **Additional Pages:** `/about`, `/contact`, `/faq`, `/privacy-policy`, `/terms`, `/shipping-policy`, `/return-policy`, and 404 Not Found.

---

## Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS** (centralized palette & typography in `tailwind.config.js` and `src/config/theme.js`)
- **React Router DOM v6**
- **Axios** (`src/services/api.js`)
- **Context API** (`CartContext`, `WishlistContext`, `AuthContext`, `ToastContext`)
- **Lucide React** icons

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Default values:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK_API=true
VITE_BRAND_NAME=TCMAPPARELS
```

### 3. Run Development Server

```bash
npm run dev
```

### 4. Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
tcm_apparels/
├── public/
│   ├── favicon.svg           # TCMAPPARELS SVG monogram favicon
│   ├── banners/              # Local banner assets
│   ├── images/               # General static assets
│   └── products/             # Local product images
├── src/
│   ├── components/           # Reusable UI components (BrandLogo, Navbar, ProductCard, FilterSidebar, etc.)
│   ├── config/               # brand.js (store config) & theme.js (design tokens)
│   ├── context/              # CartContext, WishlistContext, AuthContext, ToastContext
│   ├── data/                 # products.json, categories.json, banners.json, orders.json, testimonials.json, images.js
│   ├── hooks/                # useStore.js (custom context & debounce hooks)
│   ├── pages/                # Route-level page components
│   ├── services/             # api.js (Axios client + mock/live API switch)
│   ├── utils/                # formatters.js (INR currency, PIN/email/phone validation)
│   ├── App.jsx               # Router configuration
│   ├── index.css             # Tailwind entry & base styles
│   └── main.jsx              # App mount & context providers
├── .env.example
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## Backend & Team Integration Guide

All API calls are abstracted in `src/services/api.js`. While `VITE_USE_MOCK_API=true`, the frontend uses local mock data (`src/data/*.json`) and `localStorage`.

### Member 2 (Backend & PostgreSQL APIs)

Switch `VITE_USE_MOCK_API=false` and point `VITE_API_BASE_URL` to your backend server. Expected provisional endpoints:

| Area | Method & Endpoint | Notes |
| --- | --- | --- |
| Products | `GET /api/products` | Supports query filtering |
| Product Detail | `GET /api/products/:id` | Single product object |
| Auth Register | `POST /api/auth/register` | Returns `{ token, user }` |
| Auth Login | `POST /api/auth/login` | Returns `{ token, user }` |
| Current User | `GET /api/auth/me` | Uses `Authorization: Bearer <token>` |
| Cart | `GET/POST /api/cart`, `PUT/DELETE /api/cart/:id` | Authenticated cart sync |
| Orders | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id` | Order creation & history |

### Member 3 (Razorpay, Notifications & Shipping)

- **Payment Integration Hook:** See `handlePlaceOrder` in `src/pages/CheckoutPage.jsx` (`paymentMethod === 'online'`) to invoke the Razorpay Checkout SDK before calling `placeOrder`.
- **Tracking Milestones:** `src/pages/OrderTrackingPage.jsx` consumes `trackingSteps` (`Order placed`, `Payment confirmed`, `Packed`, `Shipped`, `Out for delivery`, `Delivered`).
