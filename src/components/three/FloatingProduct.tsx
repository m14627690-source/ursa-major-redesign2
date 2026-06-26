"use client";

import { useRef, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Float } from "@react-three/drei";
import { ProductImage3DMesh, ProductImage3DFallback } from "./ProductImage3D";
import { useCanvasFrameloop } from "@/hooks/useCanvasPerformance";

interface FloatingProductProps {
  imageUrl?: string;
  /** Full-viewport Hydroflow-style hero */
  fullScreen?: boolean;
}

export default function FloatingProduct({ imageUrl, fullScreen = false }: FloatingProductProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameloop = useCanvasFrameloop(containerRef);

  if (!imageUrl) return null;

  return (
    <div
      ref={containerRef}
      className={
        fullScreen
          ? "absolute inset-0 w-full h-full"
          : "w-full h-[460px] md:h-[520px] relative"
      }
    >
      {!fullScreen && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[300px] h-[300px] rounded-full bg-gradient-radial from-accent-light/20 via-transparent to-transparent blur-3xl" />
        </div>
      )}

      <Canvas
        camera={{ position: [0, 0.15, fullScreen ? 3.6 : 4], fov: fullScreen ? 32 : 36 }}
        dpr={[1, 1.25]}
        frameloop={frameloop}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 5]} intensity={0.7} />
        <directionalLight position={[-5, 3, -3]} intensity={0.3} />
        <pointLight position={[0, 4, 2]} intensity={0.25} color="#fff8f0" />

        <Suspense fallback={<ProductImage3DFallback />}>
          <Float speed={1.2} rotationIntensity={0.06} floatIntensity={0.12}>
            <ProductImage3DMesh
              imageUrl={imageUrl}
              interactive={false}
              scale={fullScreen ? 1.35 : 1}
              showShadow={!fullScreen}
            />
          </Float>
        </Suspense>

        {!fullScreen && (
          <ContactShadows opacity={0.28} scale={3} blur={2.5} far={3} position={[0, -1.2, 0]} />
        )}

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          autoRotate
          autoRotateSpeed={0.6}
          rotateSpeed={0.8}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.65}
        />
      </Canvas>
    </div>
  );
}
