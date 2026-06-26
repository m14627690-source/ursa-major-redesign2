"use client";

import { useEffect } from "react";

export const globalPointer = { x: 0, y: 0, clicked: false, clickPulse: 0 };

export function useGlobalPointer() {
  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      globalPointer.x = (clientX / window.innerWidth) * 2 - 1;
      globalPointer.y = -(clientY / window.innerHeight) * 2 + 1;
    };

    const onClick = () => {
      globalPointer.clicked = true;
      globalPointer.clickPulse = 1;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("click", onClick);
    window.addEventListener("touchstart", onClick, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("click", onClick);
      window.removeEventListener("touchstart", onClick);
    };
  }, []);
}
