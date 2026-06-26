"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { Product } from "@/types";
import Link from "next/link";
import Button from "@/components/ui/Button";

interface BestSellerCarouselProps {
  products: Product[];
}

/** Split product name into two lines like Ciao Energy ("Double" / "Litchi") */
function splitProductName(name: string): [string, string] {
  const words = name.split(" ");
  if (words.length <= 1) return [name, ""];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export default function BestSellerCarousel({ products }: BestSellerCarouselProps) {
  const bestSellers = products.filter((p) => p.isBestSeller && p.images.length > 0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 200, damping: 30 });
  const dragStartX = useRef(0);

  const ITEM_WIDTH = 280;
  const GAP = 40;
  const STEP = ITEM_WIDTH + GAP;

  const goTo = useCallback(
    (index: number) => {
      setCurrentIndex(Math.max(0, Math.min(index, bestSellers.length - 1)));
    },
    [bestSellers.length]
  );

  useEffect(() => {
    x.set(-currentIndex * STEP);
  }, [currentIndex, x, STEP]);

  // Wheel scroll to change product — Ciao Energy scroll-to-discover feel
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || bestSellers.length <= 1) return;

    let cooldown = false;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 20) return;
      if (cooldown) return;
      cooldown = true;
      setTimeout(() => { cooldown = false; }, 400);

      if (e.deltaY > 0 && currentIndex < bestSellers.length - 1) {
        goTo(currentIndex + 1);
      } else if (e.deltaY < 0 && currentIndex > 0) {
        goTo(currentIndex - 1);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: true });
    return () => el.removeEventListener("wheel", onWheel);
  }, [currentIndex, bestSellers.length, goTo]);

  const handleDragStart = () => {
    dragStartX.current = x.get();
  };

  const handleDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    const newIndex = Math.round((dragStartX.current - info.offset.x) / STEP);
    goTo(newIndex);
  };

  if (bestSellers.length === 0) return null;

  const active = bestSellers[currentIndex];
  const progress = bestSellers.length > 1 ? (currentIndex / (bestSellers.length - 1)) * 100 : 100;
  const [line1, line2] = splitProductName(active.name);

  return (
    <section
      ref={sectionRef}
      className="ciao-bestsellers relative z-10 min-h-screen flex flex-col justify-center py-20"
    >
      <div className="max-w-7xl mx-auto px-6 w-full flex-1 flex flex-col">
        {/* Progress bar — Ciao Energy 0% style */}
        <div className="flex items-center gap-4 mb-8">
          <span className="text-xs font-sans text-muted tabular-nums w-10">
            {Math.round(progress)}%
          </span>
          <div className="flex-1 h-px bg-border relative overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-accent"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <span className="text-xs tracking-[0.2em] uppercase text-muted font-sans hidden sm:block">
            Scroll to discover
          </span>
        </div>

        {/* Product carousel — large center product */}
        <div className="flex-1 flex items-center overflow-hidden py-6">
          <motion.div
            className="flex items-center cursor-grab active:cursor-grabbing"
            style={{ x: xSpring, gap: GAP }}
            drag="x"
            dragConstraints={{
              left: -(bestSellers.length - 1) * STEP,
              right: 0,
            }}
            dragElastic={0.06}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            {bestSellers.map((product, index) => {
              const offset = index - currentIndex;
              const isActive = index === currentIndex;

              return (
                <motion.div
                  key={product.id}
                  style={{ width: ITEM_WIDTH, flexShrink: 0 }}
                  animate={{
                    scale: isActive ? 1.15 : 0.75,
                    opacity: isActive ? 1 : Math.max(0.25, 0.6 - Math.abs(offset) * 0.15),
                    y: isActive ? -20 : Math.abs(offset) * 12,
                    rotateY: offset * -8,
                  }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="perspective-container"
                  onClick={() => goTo(index)}
                >
                  <Link href={`/product/${product.slug}`} draggable={false}>
                    <div
                      className={`ciao-product-stage ${isActive ? "ciao-product-active" : ""}`}
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        draggable={false}
                        className="w-full h-full object-contain p-4 drop-shadow-2xl"
                      />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Name + description — Ciao split typography */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 mt-8 items-end">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.45 }}
            >
              <h2 className="ciao-product-name">
                <span className="block text-5xl md:text-7xl font-light font-serif leading-none">
                  {line1}
                </span>
                {line2 && (
                  <span className="block text-5xl md:text-7xl font-light font-serif italic text-gradient leading-none mt-1">
                    {line2}
                  </span>
                )}
              </h2>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id + "-desc"}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="space-y-4"
            >
              <p className="text-base md:text-lg font-sans text-muted leading-relaxed line-clamp-3">
                {active.description}
              </p>
              <div className="flex items-center gap-5">
                <span className="text-2xl font-serif">${active.price}</span>
                <Link href={`/product/${active.slug}`}>
                  <Button variant="primary">Shop Now</Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom flavor strip — all product names */}
        <div className="mt-12 pt-8 border-t border-border overflow-x-auto">
          <div className="flex gap-8 md:gap-12 min-w-max pb-2">
            {bestSellers.map((product, i) => {
              const [a, b] = splitProductName(product.name);
              return (
                <button
                  key={product.id}
                  onClick={() => goTo(i)}
                  className={`text-left transition-opacity duration-300 shrink-0 ${
                    i === currentIndex ? "opacity-100" : "opacity-35 hover:opacity-60"
                  }`}
                >
                  <span className="block text-sm md:text-base font-serif leading-tight">{a}</span>
                  {b && (
                    <span className="block text-sm md:text-base font-serif italic leading-tight text-muted">
                      {b}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
