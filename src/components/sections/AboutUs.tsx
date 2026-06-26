"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const values = [
  {
    icon: "🌿",
    title: "Natural Ingredients",
    description: "We source only the finest plant-based ingredients from around the world.",
  },
  {
    icon: "🧪",
    title: "Science-Backed",
    description: "Every formula is dermatologist-tested and clinically proven effective.",
  },
  {
    icon: "🐰",
    title: "Cruelty Free",
    description: "We never test on animals and are certified by Leaping Bunny.",
  },
  {
    icon: "♻️",
    title: "Sustainable",
    description: "Recyclable packaging and carbon-neutral shipping on every order.",
  },
];

export default function AboutUs() {
  return (
    <section className="py-24" style={{ background: "var(--surface)" }}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Main story section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24 items-center mb-24">
          {/* Image placeholder */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="aspect-[4/3] rounded-3xl overflow-hidden relative"
              style={{ background: "linear-gradient(135deg, #e8f0eb 0%, #d4e6da 50%, #c5d9cc 100%)" }}
            >
              {/* Decorative brand element */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p
                    className="text-6xl font-light mb-4"
                    style={{ fontFamily: "var(--font-serif)", color: "#3d6b4f", opacity: 0.4 }}
                  >
                    Vermont
                  </p>
                  <div className="w-16 h-px mx-auto" style={{ background: "#3d6b4f", opacity: 0.3 }} />
                  <p
                    className="text-sm tracking-widest uppercase mt-4"
                    style={{ fontFamily: "var(--font-sans)", color: "#3d6b4f", opacity: 0.5 }}
                  >
                    Est. 2010
                  </p>
                </div>
              </div>
              {/* Corner decorations */}
              <div className="absolute top-6 left-6 w-12 h-12 rounded-full border-2 opacity-20" style={{ borderColor: "#3d6b4f" }} />
              <div className="absolute bottom-6 right-6 w-20 h-20 rounded-full border opacity-15" style={{ borderColor: "#3d6b4f" }} />
            </div>
          </motion.div>

          {/* Story text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <div>
              <p
                className="text-xs tracking-[0.2em] uppercase mb-4"
                style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
              >
                Our Story
              </p>
              <h2
                className="text-5xl md:text-6xl font-light leading-tight mb-6"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Born in the
                <br />
                <em>Mountains</em>
              </h2>
            </div>

            <p
              className="text-lg leading-relaxed"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}
            >
              Founded in the mountains of Vermont, Ursa Major was born from a simple belief: 
              that effective skincare shouldn't require harsh chemicals or environmental compromise.
            </p>
            <p
              className="text-lg leading-relaxed"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}
            >
              We craft each product with the finest natural ingredients — plants, botanicals, 
              and minerals sourced with care — then back them with modern science to ensure 
              they actually work.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/face"
                className="px-8 py-3 rounded-full text-sm font-medium transition-all hover:opacity-80"
                style={{
                  fontFamily: "var(--font-sans)",
                  background: "#0a0a0a",
                  color: "#fff",
                }}
              >
                Shop Our Products
              </Link>
              <a
                href="#"
                className="px-8 py-3 rounded-full text-sm font-medium border transition-all hover:bg-gray-50"
                style={{
                  fontFamily: "var(--font-sans)",
                  borderColor: "var(--border)",
                  color: "var(--text-primary)",
                }}
              >
                Our Ingredients
              </a>
            </div>
          </motion.div>
        </div>

        {/* Values grid */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3
              className="text-3xl font-light"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              What We Stand For
            </h3>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 rounded-2xl border"
                style={{ background: "#fff", borderColor: "var(--border)" }}
              >
                <div className="text-3xl mb-4">{value.icon}</div>
                <h4
                  className="text-base font-medium mb-2"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {value.title}
                </h4>
                <p
                  className="text-sm leading-relaxed"
                  style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
                >
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
