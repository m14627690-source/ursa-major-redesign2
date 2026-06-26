# PLAN.md

# Ursa Major Premium 3D Ecommerce Redesign

## Project Goal

Create a premium, modern, highly interactive 3D ecommerce website for Ursa Major Skincare.

The website should feel:

* Premium
* Modern
* Organic
* Interactive
* Smooth
* Luxury
* Product-Focused

Inspired by:

* Apple
* Luxury skincare brands
* Modern 3D product websites

This is NOT a standard ecommerce website.

Products are the main visual experience.

---

# PHASE 1

Foundation

## Setup

Create:

* Next.js App Router
* TypeScript
* Tailwind CSS
* Framer Motion
* GSAP
* Lenis
* React Three Fiber
* Drei

Setup:

* Folder structure
* Routing
* SEO foundation
* Component architecture

---

# PHASE 2

Navigation System

Create navbar.

Pages:

Home

Face

Body & Hair

Extras

Cart

---

Dropdown Menus

Face

* Moisturizers
* Cleansers + Toners
* Eye
* Serums
* SPF
* Treatments
* Men's Favorites

Body & Hair

* Body Care
* Deodorant
* Hair Care
* Hand Care
* Men's Favorites

Extras

* Travel Essentials
* Ursa Major Goods
* Gift Cards

Hover should reveal animated dropdown.

Mobile navigation required.

---

# PHASE 3

Homepage

## Hero

White background.

Floating 3D products.

Products move naturally.

Products react to:

* Mouse
* Touch
* Swipe

Users can:

* Drag
* Rotate
* Explore

---

Best Seller Carousel

Show best sellers.

User can:

* Swipe left
* Swipe right

Products:

* Rotate automatically
* Float automatically

Selected product displays:

* Name
* Description
* Price
* CTA

Information updates dynamically.

---

## Featured Products

Below hero.

Show products as:

3D Product Cards

Each card:

* Product Image
* Product Name
* Product Price

Hover:

* Lift effect
* Shadow effect
* Depth effect

Click:

Open product page.

---

## Reviews

Customer review section.

Animated cards.

Auto-scroll.

Premium styling.

---

## About Us

Temporary content.

Will be replaced later.

Add:

* Brand story
* Sustainability
* Ingredients

---

## Footer

Include:

* Social Links
* Contact
* Help
* Policies
* Newsletter

---

# PHASE 4

Product Detail Pages

Create dynamic product pages.

URL Example:

/product/golden-hour-recovery-cream

---

Page Layout

Left:

Product Gallery

User can:

* Switch images
* Zoom images

Center:

3D Product Viewer

User can:

* Rotate product
* Drag product

Right:

Product Information

* Name
* Price
* Description
* Benefits

Buttons:

Add To Cart

Buy Now

Both buttons require:

* Hover animations
* Press animations
* Depth effects

---

# PHASE 5

Category Pages

Face

Body & Hair

Extras

---

Page Layout

Each category shows:

Subcategories

Products

---

Example

Face

Moisturizers

Product

Product

Product

Then

Cleansers + Toners

Product

Product

Product

And so on.

---

User may also visit:

/face/moisturizers

Only show moisturizer products.

Same design system.

---

# PHASE 6

Cart System

Cart page.

Features:

* Add products
* Remove products
* Update quantity
* Calculate totals

Checkout integration later.

Keep architecture ready.

---

# PHASE 7

Admin Dashboard

Temporary Admin Panel.

Purpose:

Manually upload products.

No coding required.

Admin can add:

* Product Name
* Product Description
* Product Images
* Product Videos
* Product Price
* Product Category
* Product Subcategory
* Best Seller Status
* Featured Status
* Product Benefits
* Product Ingredients

Save product.

Automatically display on website.

Admin pages hidden from users.

---

# PHASE 8

Motion & 3D

Apply throughout site.

Use:

* GSAP
* Framer Motion
* React Three Fiber

Animations:

* Swipe transitions
* Product reveals
* Scroll storytelling
* Floating effects
* Smooth parallax
* Card depth effects

Products should never feel static.

---

# PHASE 9

Optimization

Target:

95+ Lighthouse

Optimize:

* Images
* Lazy loading
* Dynamic imports
* Code splitting

Keep 3D smooth without harming performance.

---

# Phase 10 - One-Time Product Migration & Import Tool (Development Only)

## Objective

Create a **temporary development tool** that imports the existing Ursa Major product catalog into the new project.

This tool is ONLY used during development to avoid manually creating every product.

After the migration is complete, the tool can be disabled or removed without affecting the website.

The production website must never depend on this importer.

---

# Source Website

Import products from:

https://www.ursamajorvt.com/?srsltid=AfmBOoq9ewzrXSXREJcM88X-EeDus39VXsmNcsoKve-c1u3onTYmVN6F

Analyze the website and import all available product information while preserving the existing category structure.

---

# Recommended Technology

Use:

- Node.js
- TypeScript
- Playwright (Primary)
- Native Fetch API
- fs/promises
- path

Do NOT use:

- Database
- Supabase
- External CMS
- Permanent backend services

The importer should be completely independent from the frontend.

---

# Project Structure

Create:

/scripts/import/

Inside:

- import-products.ts
- download-images.ts
- generate-json.ts
- utils.ts

Output folders:

- /data
- /public/images/products

---

# Import Workflow

## Step 1

Open the source website using Playwright.

Wait for the page to fully load before collecting any data.

Navigate through every product category and every product page.

---

## Step 2

Discover every product.

Collect:

- Product Name
- Slug
- Category
- Subcategory
- Short Description
- Full Description
- Price
- Product URL
- Product Images
- Product Metadata (if available)

Ignore:

- Reviews
- Customer accounts
- Shopping cart
- Analytics
- Tracking scripts

---

## Step 3

Download Images

Requirements:

Download every product image.

Store images locally.

Example:

/public/images/products/golden-hour-recovery-cream/

Images:

- 1.webp
- 2.webp
- 3.webp

Never hotlink images from the original website.

The new website must only use locally stored assets.

---

## Step 4

Generate Local JSON

Create:

/data/products.json

Example structure:

```json
{
  "id": "",
  "name": "",
  "slug": "",
  "description": "",
  "price": "",
  "category": "",
  "subcategory": "",
  "images": [],
  "featured": false,
  "bestSeller": false,
  "environment": {
    "background": "#FFFFFF",
    "lighting": "#FFFFFF",
    "particles": "default"
  }
}
```

Also generate:

/data/categories.json

---

## Step 5

Update Image Paths

Replace downloaded image URLs with local paths.

Example:

Original:

https://...

Becomes:

/images/products/golden-hour-recovery-cream/1.webp

The frontend must never request images from the source website after import.

---

# Validation

Verify:

- Product name exists
- Category exists
- Description exists
- At least one image exists
- Price exists (when available)

Skip invalid entries.

---

# Duplicate Detection

Prevent duplicate imports using:

- Product slug
- Product name

---

# Import Report

Display:

=================================

Import Complete

Products Imported:

Categories Imported:

Images Downloaded:

Failed Products:

Missing Images:

Total Time:

=================================

---

# Error Handling

Continue importing even if one product fails.

Retry failed downloads.

Log failures.

---

# Admin Compatibility

After import:

Every product must immediately appear in the Admin Dashboard.

Admin must be able to:

- Edit products
- Delete products
- Upload new images
- Replace images
- Change categories
- Toggle Featured
- Toggle Best Seller
- Configure Hero Environment Colors

No additional conversion should be required.

---

# Frontend Compatibility

The generated JSON must work directly with:

- Hero3D
- Product Cards
- Product Pages
- Search
- Category Filters
- Related Products
- 360 Viewer

No manual editing should be required after import.

---

# Performance

Requirements:

- Parallel image downloads
- Request rate limiting
- Terminal progress indicator
- Automatic retries
- Resume interrupted imports

---

# Temporary Development Tool

This importer is **NOT** part of the production website.

Once the migration is complete:

- Disable it
OR
- Remove it completely

The production website must rely only on:

- /data/products.json
- /data/categories.json
- /public/images/products/

---

# Deliverable

A complete local product catalog containing:

- Products
- Categories
- Descriptions
- Prices
- Images
- Product metadata

ready for the premium Next.js 3D frontend and temporary Admin Dashboard without requiring manual product creation.