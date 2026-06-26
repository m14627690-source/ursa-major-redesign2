"use client";

import { useRef, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { ProductImage3DMesh, ProductImage3DFallback } from "./ProductImage3D";
import { useCanvasFrameloop } from "@/hooks/useCanvasPerformance";

interface ProductViewer3DProps {
  imageUrl: string;
  backgroundColor?: string;
  className?: string;
  height?: string;
}

export default function ProductViewer3D({
  imageUrl,
  backgroundColor = "#f9f9f8",
  className = "",
  height = "420px",
}: ProductViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameloop = useCanvasFrameloop(containerRef);

  return (
    <div
      ref={containerRef}
      className={`product-viewer-3d rounded-3xl overflow-hidden ${className}`}
      style={{ height, background: backgroundColor }}
    >
      <Canvas
        camera={{ position: [0, 0, 4], fov: 36 }}
        dpr={[1, 1.25]}
        frameloop={frameloop}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[3, 5, 4]} intensity={0.55} />
        <directionalLight position={[-3, 2, -2]} intensity={0.22} />

        <Suspense fallback={<ProductImage3DFallback />}>
          <ProductImage3DMesh imageUrl={imageUrl} interactive={false} scale={0.92} />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          rotateSpeed={0.65}
          minPolarAngle={Math.PI / 2.8}
          maxPolarAngle={Math.PI / 1.7}
        />
      </Canvas>

      <div className="product-viewer-hint">
        <span>Drag to rotate</span>
      </div>
    </div>
  );
}
