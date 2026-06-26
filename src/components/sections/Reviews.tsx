"use client";

import { motion } from "framer-motion";

const reviews = [
  {
    id: "1",
    name: "Sarah M.",
    location: "New York, NY",
    rating: 5,
    product: "Golden Hour Recovery Cream",
    text: "The Golden Hour Recovery Cream has completely transformed my skin. It's so hydrating and absorbs beautifully. I wake up with a genuine glow every morning.",
    initials: "SM",
  },
  {
    id: "2",
    name: "James T.",
    location: "San Francisco, CA",
    rating: 5,
    product: "Fantastic Face Wash",
    text: "Best face wash I've ever used. Gentle but effective, and my skin has never felt better. The scent is incredible — like a hike through a cedar forest.",
    initials: "JT",
  },
  {
    id: "3",
    name: "Emily R.",
    location: "Austin, TX",
    rating: 5,
    product: "Forest Alchemy Eye Cream",
    text: "The eye cream is a game changer! My dark circles are noticeably lighter after just two weeks. And the packaging is absolutely stunning.",
    initials: "ER",
  },
];

const avatarColors = [
  { bg: "#e8f0eb", color: "#3d6b4f" },
  { bg: "#f0ebe8", color: "#6b4b3d" },
  { bg: "#ebe8f0", color: "#4b3d6b" },
];

export default function Reviews() {
  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p
            className="text-xs tracking-[0.2em] uppercase mb-4"
            style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
          >
            Verified Reviews
          </p>
          <h2
            className="text-5xl md:text-6xl font-light mb-4"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Real Results,
            <br />
            <em>Real People</em>
          </h2>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span
              className="text-sm"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
            >
              4.9 · Over 12,000 reviews
            </span>
          </div>
        </motion.div>

        {/* Reviews grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              className="rounded-3xl p-8 border review-card-3d card-3d-shadow"
              style={{
                background: "#fff",
                borderColor: "var(--border)",
              }}
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-5">
                {[...Array(review.rating)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              {/* Product pill */}
              <span
                className="inline-block px-3 py-1 rounded-full text-xs mb-4 border"
                style={{
                  fontFamily: "var(--font-sans)",
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                {review.product}
              </span>

              {/* Review text */}
              <p
                className="text-base leading-relaxed mb-6"
                style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}
              >
                "{review.text}"
              </p>

              {/* Reviewer */}
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
                  style={{
                    background: avatarColors[index % avatarColors.length].bg,
                    color: avatarColors[index % avatarColors.length].color,
                    fontFamily: "var(--font-sans)",
                  }}
                >
                  {review.initials}
                </div>
                <div>
                  <p
                    className="text-sm font-medium"
                    style={{ fontFamily: "var(--font-sans)", color: "var(--text-primary)" }}
                  >
                    {review.name}
                  </p>
                  <p
                    className="text-xs"
                    style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
                  >
                    {review.location}
                  </p>
                </div>
                <div className="ml-auto">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
