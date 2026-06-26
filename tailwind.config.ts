import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        surface: "var(--surface)",
        accent: "var(--accent)",
        "accent-light": "var(--accent-light)",
        gold: "var(--gold)",
        border: "var(--border)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
      },
      perspective: {
        DEFAULT: "1200px",
        lg: "1600px",
        xl: "2000px",
      },
      transitionTimingFunction: {
        smooth: "var(--ease-smooth)",
        "out-expo": "var(--ease-out-expo)",
        spring: "var(--ease-spring)",
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "spin-slow": "spin-slow 40s linear infinite",
        "tilt-float": "tilt-float 8s ease-in-out infinite",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "33%": { transform: "translateY(-14px) rotate(1deg)" },
          "66%": { transform: "translateY(-7px) rotate(-1deg)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "tilt-float": {
          "0%, 100%": {
            transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)",
          },
          "25%": {
            transform: "perspective(1000px) rotateX(2deg) rotateY(-3deg) translateY(-8px)",
          },
          "75%": {
            transform: "perspective(1000px) rotateX(-2deg) rotateY(3deg) translateY(-4px)",
          },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.7", transform: "scale(1.08)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
