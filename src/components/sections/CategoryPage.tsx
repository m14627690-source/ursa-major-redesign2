"use client";

import { motion } from "framer-motion";
import { Product } from "@/types";
import Link from "next/link";
import { useState } from "react";

interface CategoryPageProps {
  title: string;
  description: string;
  products: Product[];
  subcategories: string[];
  categorySlug: string;
}

export default function CategoryPage({
  title,
  description,
  products,
  subcategories,
  categorySlug,
}: CategoryPageProps) {
  const [activeSubcat, setActiveSubcat] = useState<string>("all");

  const subcatSlugMap: Record<string, string> = {
    "Moisturizers": "moisturizers",
    "Cleansers + Toners": "cleansers-toners",
    "Eye": "eye",
    "Serums": "serums",
    "SPF": "spf",
    "Treatments": "treatments",
    "Men's Favorites": "mens-favorites",
    "Body Care": "body-care",
    "Deodorant": "deodorant",
    "Hair Care": "hair-care",
    "Hand Care": "hand-care",
    "Travel Essentials": "travel-essentials",
    "Ursa Major Goods": "goods",
    "Gift Cards": "gift-cards",
  };

  const filteredProducts = activeSubcat === "all"
    ? products
    : products.filter(p => p.subcategory === subcatSlugMap[activeSubcat] || p.subcategory === activeSubcat.toLowerCase().replace(/\s+/g, "-"));

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative py-24 overflow-hidden"
        style={{ background: "var(--surface)" }}
      >
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-green-800 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-amber-600 blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Link href="/" className="text-sm transition-colors" style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}>
                Home
              </Link>
              <span style={{ color: "var(--border-strong)" }}>/</span>
              <span className="text-sm" style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}>{title}</span>
            </div>
            <h1
              className="text-6xl md:text-7xl font-light mb-4"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {title}
            </h1>
            <p
              className="text-xl max-w-2xl leading-relaxed"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}
            >
              {description}
            </p>
            <p className="mt-4 text-sm" style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}>
              {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Filter Pills */}
      <div className="sticky top-20 z-30 py-4 border-b" style={{ background: "rgba(255,255,255,0.9)", backdropFilter: "blur(16px)", borderColor: "var(--border)" }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <FilterPill
              label={`All (${products.length})`}
              active={activeSubcat === "all"}
              onClick={() => setActiveSubcat("all")}
            />
            {subcategories.map((subcat) => {
              const slug = subcatSlugMap[subcat] || subcat.toLowerCase().replace(/\s+/g, "-");
              const count = products.filter(p => p.subcategory === slug).length;
              if (count === 0) return null;
              return (
                <FilterPill
                  key={subcat}
                  label={`${subcat} (${count})`}
                  active={activeSubcat === subcat}
                  onClick={() => setActiveSubcat(subcat)}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {filteredProducts.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredProducts.map((product, index) => (
              <CategoryProductCard key={product.id} product={product} index={index} />
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-32">
            <p className="text-2xl mb-4" style={{ fontFamily: "var(--font-serif)", color: "var(--text-muted)" }}>
              No products found
            </p>
            <button
              onClick={() => setActiveSubcat("all")}
              className="text-sm underline underline-offset-4"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}
            >
              View all products
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex-shrink-0"
      style={{
        fontFamily: "var(--font-sans)",
        backgroundColor: active ? "#0a0a0a" : "var(--surface)",
        color: active ? "#ffffff" : "var(--text-secondary)",
        border: `1px solid ${active ? "#0a0a0a" : "var(--border)"}`,
      }}
    >
      {label}
    </button>
  );
}

function CategoryProductCard({ product, index }: { product: Product; index: number }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      layout
    >
      <Link href={`/product/${product.slug}`} className="block group">
        <div className="rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
          {/* Image */}
          <div className="aspect-square relative overflow-hidden bg-gray-50">
            {!imageLoaded && (
              <div className="absolute inset-0 shimmer" />
            )}
            {product.images.length > 0 ? (
              <img
                src={product.images[0]}
                alt={product.name}
                onLoad={() => setImageLoaded(true)}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-20 h-28 bg-gradient-to-b from-gray-300 to-gray-400 rounded-lg" />
              </div>
            )}
            {/* Badges */}
            {product.isBestSeller && (
              <div className="absolute top-3 left-3">
                <span
                  className="px-2 py-0.5 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  Best Seller
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-4">
            <h3
              className="font-medium mb-1 line-clamp-2 group-hover:opacity-70 transition-opacity"
              style={{ fontFamily: "var(--font-serif)", fontSize: "1rem" }}
            >
              {product.name}
            </h3>
            <div className="flex items-center justify-between mt-2">
              <span
                className="font-medium"
                style={{ fontFamily: "var(--font-sans)", color: "var(--text-primary)" }}
              >
                ${product.price}
              </span>
              <span
                className="text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
              >
                View →
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
