"use client";

import Link from "next/link";

const footerLinks = {
  Shop: [
    { label: "Face", href: "/face" },
    { label: "Body & Hair", href: "/body-hair" },
    { label: "Extras", href: "/extras" },
    { label: "Best Sellers", href: "/face/moisturizers" },
  ],
  Help: [
    { label: "Contact Us", href: "#" },
    { label: "FAQ", href: "#" },
    { label: "Shipping Info", href: "#" },
    { label: "Returns", href: "#" },
  ],
  Follow: [
    { label: "Instagram", href: "#" },
    { label: "TikTok", href: "#" },
    { label: "Pinterest", href: "#" },
    { label: "Newsletter", href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", background: "var(--surface)" }}>
      {/* Newsletter bar */}
      <div
        className="border-b py-10"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3
                className="text-2xl font-light mb-1"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Join the Inner Circle
              </h3>
              <p
                className="text-sm"
                style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
              >
                Skincare tips, new arrivals, and exclusive offers.
              </p>
            </div>
            <form
              className="flex w-full md:w-auto gap-2"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 md:w-72 px-4 py-3 rounded-full text-sm outline-none transition-all"
                style={{
                  fontFamily: "var(--font-sans)",
                  border: "1px solid var(--border)",
                  background: "#fff",
                  color: "var(--text-primary)",
                }}
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-full text-sm font-medium transition-all hover:opacity-80"
                style={{
                  fontFamily: "var(--font-sans)",
                  background: "#0a0a0a",
                  color: "#fff",
                }}
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <p
              className="text-lg tracking-[0.18em] font-medium mb-4"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              URSA MAJOR
            </p>
            <p
              className="text-sm leading-relaxed mb-6"
              style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
            >
              Premium skincare crafted in Vermont. Clean, effective, and naturally derived.
            </p>
            <div className="flex gap-3">
              {["IG", "TT", "PIN"].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold transition-all hover:bg-gray-200"
                  style={{
                    fontFamily: "var(--font-sans)",
                    background: "var(--surface-2)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {social}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4
                className="text-xs font-semibold tracking-widest uppercase mb-5"
                style={{ fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
              >
                {heading}
              </h4>
              <ul className="space-y-3">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm transition-colors hover:opacity-100"
                      style={{ fontFamily: "var(--font-sans)", color: "var(--text-secondary)", opacity: 0.8 }}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t text-sm"
          style={{ borderColor: "var(--border)", fontFamily: "var(--font-sans)", color: "var(--text-muted)" }}
        >
          <p>© 2026 Ursa Major. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:opacity-100 opacity-70 transition-opacity">Privacy</a>
            <a href="#" className="hover:opacity-100 opacity-70 transition-opacity">Terms</a>
            <a href="#" className="hover:opacity-100 opacity-70 transition-opacity">Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
