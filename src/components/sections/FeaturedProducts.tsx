"use client";

import { motion } from "framer-motion";
import { Product } from "@/types";
import ProductCard from "@/components/ui/ProductCard";
import Link from "next/link";

interface FeaturedProductsProps {
  products: Product[];
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  const featured = products.filter(p => p.isFeatured).slice(0, 6);

  if (featured.length === 0) return null;

  return (
    <section className="py-24 spotlight-section section-depth">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
        >
          <div>
            <p
              className="text-xs tracking-[0.2em] uppercase mb-3"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
            >
              Curated for You
            </p>
            <h2
              className="text-5xl md:text-6xl font-light"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Featured
              <br />
              <em>Products</em>
            </h2>
          </div>
          <Link
            href="/face"
            className="text-sm border-b pb-0.5 transition-opacity hover:opacity-60 self-start md:self-end"
            style={{
              fontFamily: "var(--font-sans)",
              color: "var(--text-secondary)",
              borderColor: "var(--border-strong)",
            }}
          >
            View all products →
          </Link>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
