"use client";

import { motion, AnimatePresence, PanInfo } from "framer-motion";
import dynamic from "next/dynamic";
import { useState, useCallback, useMemo } from "react";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useProducts } from "@/lib/products-context";
import { Product } from "@/types";

const FloatingProduct = dynamic(() => import("@/components/three/FloatingProduct"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-12 h-12 border-2 border-gray-200 border-t-accent rounded-full animate-spin" />
    </div>
  ),
});

const HERO_SIGNATURE_SLUGS = [
  "golden-hour-recovery-cream",
  "fantastic-face-wash",
  "forest-alchemy-eye-cream",
];

function getHeroProducts(products: Product[]): Product[] {
  const signature = HERO_SIGNATURE_SLUGS.map((slug) =>
    products.find((p) => p.slug === slug)
  ).filter((p): p is Product => Boolean(p));

  const rest = products.filter(
    (p) => p.isBestSeller && !HERO_SIGNATURE_SLUGS.includes(p.slug)
  );

  const combined = [...signature, ...rest];
  if (combined.length >= 1) return combined.slice(0, 5);
  return products.filter((p) => p.images.length > 0).slice(0, 3);
}

export default function Hero() {
  const { products } = useProducts();
  const displayProducts = useMemo(() => getHeroProducts(products), [products]);
  const [productIndex, setProductIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const current = displayProducts[productIndex];

  const goTo = useCallback(
    (index: number) => {
      if (index === productIndex || !displayProducts.length) return;
      setDirection(index > productIndex ? 1 : -1);
      setProductIndex(index);
    },
    [productIndex, displayProducts.length]
  );

  const handleSwipe = (_: unknown, info: PanInfo) => {
    const threshold = 60;
    if (info.offset.x < -threshold && productIndex < displayProducts.length - 1) {
      goTo(productIndex + 1);
    } else if (info.offset.x > threshold && productIndex > 0) {
      goTo(productIndex - 1);
    }
  };

  if (!current?.images[0]) return null;

  return (
    <section className="relative min-h-screen overflow-hidden z-10">
      {/* Hydroflow-style: full-viewport 3D product as the hero */}
      <div
        className="absolute inset-0 pt-[var(--nav-height)]"
        onPointerDown={() => {}}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 pt-[var(--nav-height)]"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragEnd={handleSwipe}
          >
            <FloatingProduct imageUrl={current.images[0]} fullScreen />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Gradient overlays for text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-white/40 via-transparent to-white/40 pointer-events-none" />

      {/* Rotate hint — Hydroflow style */}
      <div className="absolute top-1/2 right-6 md:right-12 -translate-y-1/2 pointer-events-none hidden md:block">
        <motion.p
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="text-[10px] tracking-[0.25em] uppercase text-muted font-sans [writing-mode:vertical-rl] rotate-180"
        >
          Rotate Product
        </motion.p>
      </div>

      {/* Bottom content overlay */}
      <div className="relative z-20 min-h-screen flex flex-col justify-end pb-10 md:pb-16 px-6 pointer-events-none">
        <div className="max-w-7xl mx-auto w-full pointer-events-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
            <div>
              <p className="text-xs tracking-[0.25em] uppercase text-muted font-sans mb-3">
                {current.subcategory.replace(/-/g, " ")}
              </p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                >
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-light font-serif leading-[0.95] mb-4">
                    {current.name.split(" ").slice(0, Math.ceil(current.name.split(" ").length / 2)).join(" ")}
                    <br />
                    <em className="text-gradient">
                      {current.name.split(" ").slice(Math.ceil(current.name.split(" ").length / 2)).join(" ")}
                    </em>
                  </h1>
                  <p className="text-base md:text-lg text-muted font-sans max-w-md leading-relaxed line-clamp-2 mb-4">
                    {current.description}
                  </p>
                  <p className="text-2xl md:text-3xl font-light font-serif mb-6">${current.price}</p>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap gap-3">
                <Link href={`/product/${current.slug}`}>
                  <Button variant="primary">Shop Now</Button>
                </Link>
                <Link href="/face">
                  <Button variant="secondary">Explore All</Button>
                </Link>
              </div>
            </div>

            {/* Product switcher dots */}
            <div className="flex md:justify-end items-center gap-3 flex-wrap">
              {displayProducts.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => goTo(i)}
                  className={`relative w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-300 ${
                    i === productIndex ? "border-accent scale-110 shadow-depth-2" : "border-border opacity-50 hover:opacity-80"
                  }`}
                  aria-label={`View ${p.name}`}
                >
                  {p.images[0] && (
                    <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-12 pointer-events-none">
            <span className="text-[10px] tracking-[0.2em] uppercase text-muted font-sans">Swipe to explore</span>
            <motion.div
              animate={{ x: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-muted"
            >
              →
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
