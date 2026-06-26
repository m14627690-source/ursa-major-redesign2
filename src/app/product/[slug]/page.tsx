"use client";

import { useParams } from "next/navigation";
import { notFound } from "next/navigation";
import { useProducts } from "@/lib/products-context";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Button from "@/components/ui/Button";
import { useCart } from "@/lib/cart-context";
import { useState } from "react";
import Link from "next/link";

const ProductViewer3D = dynamic(() => import("@/components/three/ProductViewer3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[420px] flex items-center justify-center rounded-3xl shimmer" />
  ),
});

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { products } = useProducts();
  const product = products.find((p) => p.slug === slug);
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  if (!product) {
    notFound();
  }

  const handleAddToCart = () => {
    addToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const displayImage = selectedImage || product.images[0];
  const categoryNames: Record<string, string> = {
    face: "Face",
    "body-hair": "Body & Hair",
    extras: "Extras",
  };

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  return (
    <div className="py-20 min-h-screen spotlight-section">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm mb-12 font-sans text-muted"
        >
          <Link href="/" className="hover:text-gray-800 transition-colors">Home</Link>
          <span>/</span>
          <Link href={`/${product.category}`} className="hover:text-gray-800 transition-colors">
            {categoryNames[product.category] || product.category}
          </Link>
          <span>/</span>
          <span style={{ color: "var(--text-secondary)" }}>{product.name}</span>
        </motion.div>

        {/* Three-column layout: Gallery | 3D Viewer | Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12">
          {/* Left — Image Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 space-y-4"
          >
            <div className="aspect-square rounded-3xl overflow-hidden relative group card-3d-shadow border border-border">
              {product.images.length > 0 ? (
                <motion.img
                  key={displayImage}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  src={displayImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full shimmer" />
              )}

              <div className="absolute top-4 left-4 flex gap-2">
                {product.isBestSeller && (
                  <span className="px-3 py-1 text-xs font-medium tracking-wide rounded-full glass text-amber-700 border border-amber-200/50 font-sans">
                    Best Seller
                  </span>
                )}
                {product.isFeatured && (
                  <span className="px-3 py-1 text-xs font-medium tracking-wide rounded-full glass text-accent border border-accent/30 font-sans">
                    Featured
                  </span>
                )}
              </div>
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.slice(0, 4).map((image, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setSelectedImage(image)}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 shadow-depth-1 ${
                      displayImage === image
                        ? "border-gray-900 shadow-depth-2"
                        : "border-transparent hover:border-gray-300 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Center — 3D Viewer */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4"
          >
            {product.images.length > 0 ? (
              <ProductViewer3D
                imageUrl={displayImage}
                backgroundColor={product.environment?.background ?? "#f9f9f8"}
                height="420px"
              />
            ) : (
              <div className="h-[420px] rounded-3xl shimmer" />
            )}
          </motion.div>

          {/* Right — Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 space-y-8 lg:pt-4"
          >
            <div>
              <span className="text-xs tracking-[0.15em] uppercase font-sans text-muted">
                {categoryNames[product.category]} · {product.subcategory.replace(/-/g, " ")}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl md:text-5xl font-light leading-tight font-serif">
                {product.name}
              </h1>
              <p className="text-3xl font-light font-serif" style={{ color: "var(--text-secondary)" }}>
                ${product.price}
              </p>
            </div>

            <p className="text-lg leading-relaxed font-sans" style={{ color: "var(--text-secondary)" }}>
              {product.description}
            </p>

            {product.benefits && product.benefits.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold tracking-widest uppercase font-sans text-muted">
                  Benefits
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.benefits.map((benefit, index) => (
                    <span
                      key={index}
                      className="flex items-center gap-2 px-4 py-2 bg-accent-light border border-accent/20 rounded-full text-sm text-accent font-sans"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.ingredients && product.ingredients.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold tracking-widest uppercase font-sans text-muted">
                  Key Ingredients
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ingredient, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 rounded-full text-sm border font-sans bg-surface border-border"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {ingredient}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-border" />

            <div className="space-y-3">
              <motion.button
                onClick={handleAddToCart}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 rounded-full font-medium text-lg btn-3d btn-3d-primary font-sans !text-white"
              >
                {addedToCart ? "✓ Added to Cart" : `Add to Cart — $${product.price}`}
              </motion.button>
              <Button variant="secondary" className="w-full text-lg py-4">
                Buy Now
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              {[
                { icon: "🌿", label: "Natural Ingredients" },
                { icon: "🔬", label: "Dermatologist Tested" },
                { icon: "🐰", label: "Cruelty Free" },
              ].map(({ icon, label }) => (
                <div key={label} className="text-center">
                  <div className="text-2xl mb-1">{icon}</div>
                  <p className="text-xs font-sans text-muted">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-24 pt-16 border-t border-border"
          >
            <h2 className="text-3xl font-light font-serif mb-8">You May Also Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`}>
                  <motion.div
                    whileHover={{ y: -6, rotateX: 2 }}
                    className="rounded-2xl overflow-hidden border border-border card-3d-shadow bg-white"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div className="aspect-square overflow-hidden">
                      {p.images[0] && (
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-serif text-lg">{p.name}</h3>
                      <p className="font-sans text-sm text-muted">${p.price}</p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
