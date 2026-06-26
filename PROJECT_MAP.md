# PROJECT_MAP.md

## Folder Structure

```
ursa-major/
├── data/
│   ├── products.json              # Imported product catalog (55 products)
│   └── categories.json            # Category/subcategory structure
├── public/
│   └── images/products/           # Local product images (465 files)
├── scripts/
│   └── import/                    # Phase 10 dev-only import tool
│       ├── run.ts                 # Full import pipeline orchestrator
│       ├── import-products.ts     # Fetch from Shopify JSON API
│       ├── download-images.ts     # Parallel image downloads
│       ├── generate-json.ts         # Generate products.json + categories.json
│       └── utils.ts               # Shared utilities
├── src/
│   ├── app/                       # Next.js App Router pages
│   │   ├── page.tsx               # Homepage
│   │   ├── layout.tsx             # Root layout
│   │   ├── globals.css            # Global styles + 3D design system
│   │   ├── face/                  # Face category
│   │   ├── body-hair/             # Body & Hair category
│   │   ├── extras/                # Extras category
│   │   ├── [category]/[subcategory]/ # Subcategory pages
│   │   ├── product/[slug]/        # Product detail
│   │   ├── cart/                  # Cart page
│   │   └── admin/                 # Admin dashboard
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx         # Premium 3D depth buttons
│   │   │   ├── Card3D.tsx         # Mouse-tilt 3D card wrapper
│   │   │   ├── ProductCard.tsx    # 3D product cards with depth
│   │   │   └── ScrollReveal.tsx
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── LenisProvider.tsx
│   │   ├── sections/
│   │   │   ├── Hero.tsx           # 3D hero with real products + swipe
│   │   │   ├── BestSellerCarousel.tsx # 3D perspective carousel
│   │   │   ├── FeaturedProducts.tsx
│   │   │   ├── Reviews.tsx
│   │   │   ├── AboutUs.tsx
│   │   │   └── CategoryPage.tsx
│   │   └── three/
│   │       ├── ProductImage3D.tsx   # Product-only 3D image (no box block)
│   │       ├── FloatingProduct.tsx  # Hero 3D product viewer
│   │       ├── ProductViewer3D.tsx  # Product page 3D viewer
│   │       └── AmbientBackground3D.tsx # Global reactive 3D background
│   ├── hooks/
│   │   └── useGlobalPointer.ts    # Page-wide mouse/touch tracking for 3D
│   ├── lib/
│   │   ├── products.ts            # Product data loader
│   │   ├── products-context.tsx   # Product state + CRUD
│   │   └── cart-context.tsx       # Cart state
│   └── types/
│       └── index.ts
├── package.json
├── instruction.md
└── plan.md
```

## Phase Completion Status

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Foundation (Next.js, Tailwind, Framer, GSAP, Lenis, R3F) | ✅ Complete |
| 2 | Navigation System | ✅ Complete |
| 3 | Homepage (Hero, Carousel, Featured, Reviews, About, Footer) | ✅ Complete |
| 4 | Product Detail Pages | ✅ Complete |
| 5 | Category Pages | ✅ Complete |
| 6 | Cart System | ✅ Complete |
| 7 | Admin Dashboard | ✅ Complete |
| 8 | Motion & 3D throughout site | ✅ Complete (ambient 3D bg, product-only hero, reactive shapes) |
| 9 | Optimization (lazy load, dynamic imports, code splitting) | ✅ Complete (no HDR env maps, visibility pause, Lenis tuning) |
| 10 | Product Migration & Import Tool | ✅ Complete |

## Phase 10 Import Tool

- **55 products** imported to `/data/products.json`
- **465 images** stored in `/public/images/products/`
- Run: `npm run import` (full pipeline)
- Individual steps: `import:products`, `import:images`, `import:json`
- Development-only — production uses local JSON + images only

## Pages (Routing)

| Route | Page | Status |
|-------|------|--------|
| / | Home | ✅ Complete |
| /face | Face Category | ✅ Complete |
| /body-hair | Body & Hair Category | ✅ Complete |
| /extras | Extras Category | ✅ Complete |
| /[category]/[subcategory] | Subcategory Page | ✅ Complete |
| /product/[slug] | Product Detail | ✅ Complete |
| /cart | Cart | ✅ Complete |
| /admin | Admin Dashboard | ✅ Complete |

## Components

- ✅ Navbar (animated dropdowns, mobile nav)
- ✅ Footer (newsletter, links)
- ✅ Hero (3D floating products, swipe, drag, rotate, live product info)
- ✅ BestSellerCarousel (3D perspective, swipe, drag, snap)
- ✅ FeaturedProducts (3D cards)
- ✅ Reviews (3D lift cards)
- ✅ AboutUs
- ✅ CategoryPage
- ✅ FloatingProduct (product-only 3D image via Drei Image, no box geometry)
- ✅ ProductViewer3D (drag-to-rotate product-only viewer)
- ✅ AmbientBackground3D (floating shapes on every page, mouse/touch reactive)
- ✅ BackgroundLayer (lazy-loaded global 3D background wrapper)
- ✅ Card3D (mouse-tilt perspective cards)
- ✅ Button (depth, glow, press effects)
- ✅ ProductCard (3D hover, reflection, depth shadows)
- ✅ LenisProvider
- ✅ ScrollReveal

## 3D & CSS Design System

Defined in `globals.css`:

- **Perspective containers** — `.perspective-container`, `.perspective-container-lg`
- **3D cards** — `.card-3d`, `.card-3d-shadow`, `.card-3d-glare`, `.card-3d-inner`
- **3D buttons** — `.btn-3d`, `.btn-3d-primary`, `.btn-3d-secondary`
- **3D carousel** — `.carousel-3d-track`, `.carousel-3d-item-active/inactive`
- **Product viewer** — `.product-viewer-3d`, `.product-viewer-hint`
- **Spotlight sections** — `.spotlight-section`, `.hero-orb`
- **Review cards** — `.review-card-3d`
- **Shadow depth layers** — `.shadow-depth-1/2/3`, `.shadow-float`, `.shadow-premium`
- **Animations** — float, tilt-float, pulse-glow, shimmer, marquee

## Features

- ✅ Smooth scrolling with Lenis
- ✅ Premium animations with Framer Motion + GSAP
- ✅ 3D interactions with React Three Fiber & Drei
- ✅ UI/UX Pro Max skill installed via `uipro-cli init --ai cursor`
- ✅ Real product images as floating 3D planes (not textured boxes)
- ✅ Global ambient 3D background (reactive to mouse, touch, click)
- ✅ Mouse-tilt 3D product cards
- ✅ 3D perspective carousel with depth
- ✅ Cart system (add/remove/update/clear)
- ✅ Admin dashboard with product CRUD
- ✅ Dynamic product management from imported JSON
- ✅ Scroll storytelling with ScrollReveal
- ✅ Code splitting with dynamic imports
- ✅ Lazy loading placeholders
- ✅ Performance optimized 3D rendering

## Technologies Used

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- GSAP
- Lenis
- React Three Fiber
- Drei
- Three.js
