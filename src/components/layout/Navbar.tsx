"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";

const NAV_ITEMS = [
  {
    key: "face",
    label: "Face",
    href: "/face",
    items: [
      { label: "Moisturizers", href: "/face/moisturizers" },
      { label: "Cleansers + Toners", href: "/face/cleansers-toners" },
      { label: "Eye Care", href: "/face/eye" },
      { label: "Serums", href: "/face/serums" },
      { label: "SPF", href: "/face/spf" },
      { label: "Treatments", href: "/face/treatments" },
    ],
  },
  {
    key: "body-hair",
    label: "Body & Hair",
    href: "/body-hair",
    items: [
      { label: "Body Care", href: "/body-hair/body-care" },
      { label: "Deodorant", href: "/body-hair/deodorant" },
      { label: "Hair Care", href: "/body-hair/hair-care" },
      { label: "Hand Care", href: "/body-hair/hand-care" },
    ],
  },
  {
    key: "extras",
    label: "Extras",
    href: "/extras",
    items: [
      { label: "Travel Essentials", href: "/extras/travel-essentials" },
      { label: "Ursa Major Goods", href: "/extras/goods" },
      { label: "Gift Cards", href: "/extras/gift-cards" },
    ],
  },
];

export default function Navbar() {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cart } = useCart();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,1)",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: `1px solid ${scrolled ? "var(--border)" : "transparent"}`,
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link
            href="/"
            className="text-xl tracking-[0.2em] font-medium transition-opacity hover:opacity-70"
            style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.18em" }}
          >
            URSA MAJOR
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <div
                key={item.key}
                className="relative"
                onMouseEnter={() => setActiveDropdown(item.key)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button
                  className="flex items-center gap-1 text-sm py-2 transition-all duration-200"
                  style={{
                    fontFamily: "var(--font-sans)",
                    color: activeDropdown === item.key ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  {item.label}
                  <motion.svg
                    animate={{ rotate: activeDropdown === item.key ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-3.5 h-3.5 opacity-60"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </motion.svg>
                </button>

                <AnimatePresence>
                  {activeDropdown === item.key && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute top-full left-0 mt-2 w-52 rounded-2xl p-3 shadow-float"
                      style={{
                        background: "rgba(255,255,255,0.97)",
                        backdropFilter: "blur(20px)",
                        border: "1px solid var(--border)",
                        transformOrigin: "top left",
                      }}
                    >
                      <Link
                        href={item.href}
                        className="block px-3 py-2 text-xs font-semibold tracking-widest uppercase mb-2 rounded-lg transition-colors hover:bg-gray-50"
                        style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
                      >
                        All {item.label} →
                      </Link>
                      <div className="border-b mb-2" style={{ borderColor: "var(--border)" }} />
                      {item.items.map((sub, i) => (
                        <motion.div
                          key={sub.href}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.03 }}
                        >
                          <Link
                            href={sub.href}
                            className="block px-3 py-2.5 text-sm rounded-xl transition-all duration-150 hover:bg-gray-50"
                            style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}
                          >
                            {sub.label}
                          </Link>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-4">
            <Link
              href="/cart"
              className="relative flex items-center gap-2 text-sm py-2 px-4 rounded-full transition-all duration-200 hover:bg-gray-50"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)" }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="hidden sm:inline">Cart</span>
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold"
                    style={{ background: "#0a0a0a", color: "#fff", fontFamily: "var(--font-sans)" }}
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full transition-colors hover:bg-gray-50"
              style={{ color: "var(--text-primary)" }}
            >
              <AnimatePresence mode="wait">
                {mobileMenuOpen ? (
                  <motion.svg
                    key="close"
                    initial={{ rotate: -45, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 45, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </motion.svg>
                ) : (
                  <motion.svg
                    key="menu"
                    initial={{ rotate: 45, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -45, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                  </motion.svg>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden overflow-hidden border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="py-6 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <div key={item.key}>
                    <Link
                      href={item.href}
                      className="block px-2 py-3 text-base font-medium transition-colors"
                      style={{ fontFamily: "var(--font-sans)", color: "var(--text-primary)" }}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                    <div className="pl-4 pb-3 space-y-1">
                      {item.items.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block px-2 py-2 text-sm transition-colors"
                          style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
