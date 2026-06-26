"use client";

import { ReactLenis } from "@studio-freight/react-lenis";
import type { ComponentType, ReactNode } from "react";

interface LenisProviderProps {
  children: ReactNode;
}

const LenisRoot = ReactLenis as unknown as ComponentType<{
  root?: boolean;
  options?: {
    lerp?: number;
    duration?: number;
  };
  children: ReactNode;
}>;

export default function LenisProvider({ children }: LenisProviderProps) {
  return (
    <LenisRoot root options={{ lerp: 0.12, duration: 1.0 }}>
      {children}
    </LenisRoot>
  );
}
