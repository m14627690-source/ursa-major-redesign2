"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { Image } from "@react-three/drei";
import { useRef, Suspense } from "react";
import * as THREE from "three";

interface ProductPhotoProps {
  imageUrl: string;
  scale?: number;
  showShadow?: boolean;
}

function ProductPhoto({ imageUrl, scale = 1 }: ProductPhotoProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      Math.sin(t * 0.8) * 0.04,
      0.04
    );
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      (state.mouse.x * viewport.width) / 28,
      0.03
    );
  });

  return (
    <group ref={groupRef}>
      <Image
        url={imageUrl}
        scale={[1.75 * scale, 2.2 * scale]}
        transparent
        side={THREE.DoubleSide}
      />
    </group>
  );
}

function PhotoFallback() {
  return (
    <mesh>
      <planeGeometry args={[1.2, 1.5]} />
      <meshBasicMaterial color="#f0f0f0" />
    </mesh>
  );
}

interface ProductImage3DMeshProps {
  imageUrl: string;
  interactive?: boolean;
  scale?: number;
  showShadow?: boolean;
}

export function ProductImage3DMesh({
  imageUrl,
  scale = 1,
}: ProductImage3DMeshProps) {
  return (
    <Suspense fallback={<PhotoFallback />}>
      <ProductPhoto imageUrl={imageUrl} scale={scale} />
    </Suspense>
  );
}

export function ProductImage3DFallback() {
  return <PhotoFallback />;
}
