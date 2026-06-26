"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  children: ReactNode;
  variant?: "primary" | "secondary";
}

export default function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const baseStyles =
    "px-8 py-3 font-medium rounded-full relative overflow-hidden font-sans";
  const variants = {
    primary: "btn-3d btn-3d-primary !text-white",
    secondary: "btn-3d btn-3d-secondary text-foreground",
  };

  return (
    <motion.button
      whileHover={{
        scale: 1.03,
        y: -3,
      }}
      whileTap={{ scale: 0.97, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      <span className="relative z-10">{children}</span>
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.2) 0%, transparent 70%)",
        }}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      />
    </motion.button>
  );
}
