"use client";

import { motion } from "framer-motion";
import { Product } from "@/types";
import Link from "next/link";
import { useState } from "react";
import Card3D from "@/components/ui/Card3D";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <Link href={`/product/${product.slug}`} className="block">
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 8 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ delay: index * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
      >
        <Card3D intensity={14} className="rounded-3xl">
          <div
            className="group cursor-pointer rounded-3xl overflow-hidden border card-3d-shadow transition-all duration-400"
            style={{
              borderColor: hovered ? "var(--border-strong)" : "var(--border)",
              background: "#fff",
              transform: hovered ? "translateZ(20px)" : "translateZ(0)",
            }}
          >
            {/* Image container with depth layer */}
            <div
              className="aspect-square relative overflow-hidden"
              style={{ background: "var(--surface)" }}
            >
              {!imageLoaded && <div className="absolute inset-0 shimmer" />}

              {product.images.length > 0 ? (
                <motion.img
                  src={product.images[0]}
                  alt={product.name}
                  onLoad={() => setImageLoaded(true)}
                  animate={{
                    scale: hovered ? 1.08 : 1,
                    rotateZ: hovered ? 1 : 0,
                  }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full h-full object-cover card-3d-inner ${
                    imageLoaded ? "opacity-100" : "opacity-0"
                  }`}
                  style={{ transition: "opacity 0.3s" }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div
                    className="w-24 h-32 rounded-2xl animate-tilt-float"
                    style={{ background: "linear-gradient(160deg, var(--surface-2), var(--border))" }}
                  />
                </div>
              )}

              {/* Reflection overlay */}
              <motion.div
                animate={{ opacity: hovered ? 0.6 : 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 50%, rgba(255,255,255,0.1) 100%)",
                }}
              />

              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                {product.isBestSeller && (
                  <span className="px-2.5 py-1 text-xs font-medium rounded-full border glass text-amber-800 border-amber-200/40 font-sans">
                    Best Seller
                  </span>
                )}
                {product.isFeatured && !product.isBestSeller && (
                  <span className="px-2.5 py-1 text-xs font-medium rounded-full border glass text-accent border-accent/30 font-sans">
                    Featured
                  </span>
                )}
              </div>

              {/* Quick view overlay */}
              <motion.div
                animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 8 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-x-0 bottom-0 p-4 flex justify-center z-20"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 100%)",
                }}
              >
                <span className="text-white text-sm font-medium tracking-wide font-sans">
                  View Product →
                </span>
              </motion.div>
            </div>

            {/* Card body */}
            <div className="p-5" style={{ transform: "translateZ(8px)" }}>
              <h3 className="text-lg font-light mb-1 line-clamp-2 leading-snug font-serif text-foreground">
                {product.name}
              </h3>
              <p className="text-sm mb-4 line-clamp-2 leading-relaxed font-sans text-muted">
                {product.description}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xl font-medium font-serif text-foreground">
                  ${product.price}
                </span>
                <motion.div
                  animate={{ x: hovered ? 0 : -4, opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.8 }}
                  transition={{ duration: 0.25 }}
                  className="w-9 h-9 rounded-full flex items-center justify-center shadow-depth-2"
                  style={{ background: "#0a0a0a", color: "#fff" }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </motion.div>
              </div>
            </div>
          </div>
        </Card3D>
      </motion.div>
    </Link>
  );
}
