"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { Float, ContactShadows, Decal, useTexture } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";
import { globalPointer } from "@/hooks/useGlobalPointer";

interface SkincareBottleProps {
  imageUrl: string;
  bodyColor?: string;
  scale?: number;
  interactive?: boolean;
}

function SkincareBottle({
  imageUrl,
  bodyColor = "#f0ede6",
  scale = 1,
  interactive = true,
}: SkincareBottleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { viewport } = useThree();
  const labelTexture = useTexture(imageUrl);

  useFrame((state) => {
    if (!groupRef.current || !interactive) return;
    const t = state.clock.getElapsedTime();
    const px = globalPointer.x;

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      px * (viewport.width / 18),
      0.04
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      Math.sin(t * 1.1) * 0.06,
      0.04
    );

    if (globalPointer.clickPulse > 0) {
      const pulse = 1 + globalPointer.clickPulse * 0.05;
      groupRef.current.scale.setScalar(scale * pulse);
      globalPointer.clickPulse = THREE.MathUtils.lerp(globalPointer.clickPulse, 0, 0.12);
    } else {
      const target = hovered ? scale * 1.03 : scale;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, target, 0.08)
      );
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.18}>
        <group>
          {/* Main jar body — solid 3D, visible from all angles */}
          <mesh ref={bodyRef} castShadow receiveShadow position={[0, 0, 0]}>
            <cylinderGeometry args={[0.54, 0.58, 1.75, 64]} />
            <meshPhysicalMaterial
              color={bodyColor}
              roughness={0.32}
              metalness={0.04}
              clearcoat={0.45}
              clearcoatRoughness={0.35}
            />
            {/* Product label decal on front face only */}
            <Decal
              position={[0, 0.05, 0.54]}
              rotation={[0, 0, 0]}
              scale={[0.9, 1.15, 0.4]}
              map={labelTexture}
            >
              <meshStandardMaterial
                transparent
                polygonOffset
                polygonOffsetFactor={-2}
                depthWrite={false}
              />
            </Decal>
          </mesh>

          {/* Inner product fill — visible from top when rotated */}
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 1.55, 64]} />
            <meshPhysicalMaterial
              color="#e8f0eb"
              roughness={0.15}
              metalness={0}
              transmission={0.55}
              thickness={0.4}
              transparent
            />
          </mesh>

          {/* Shoulder */}
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.42, 0.22, 32]} />
            <meshStandardMaterial color={bodyColor} roughness={0.28} metalness={0.05} />
          </mesh>

          {/* Pump neck */}
          <mesh position={[0, 1.12, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.22, 0.18, 32]} />
            <meshStandardMaterial color="#888" metalness={0.7} roughness={0.2} />
          </mesh>

          {/* Cap */}
          <mesh position={[0, 1.28, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.32, 32]} />
            <meshStandardMaterial color="#1a1a1a" metalness={0.65} roughness={0.22} />
          </mesh>

          {/* Cap top disc */}
          <mesh position={[0, 1.46, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.32, 0.06, 32]} />
            <meshStandardMaterial color="#2d2d2d" metalness={0.75} roughness={0.18} />
          </mesh>

          {/* Base ring — visible from bottom */}
          <mesh position={[0, -0.91, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.6, 0.62, 0.08, 32]} />
            <meshStandardMaterial color="#d4d0c8" metalness={0.35} roughness={0.45} />
          </mesh>

          {/* Bottom */}
          <mesh position={[0, -0.96, 0]} receiveShadow>
            <cylinderGeometry args={[0.58, 0.58, 0.02, 32]} />
            <meshStandardMaterial color="#c8c4bc" roughness={0.5} metalness={0.2} />
          </mesh>
        </group>
      </Float>

      <ContactShadows
        opacity={0.38}
        scale={3.2}
        blur={2.5}
        far={3}
        color="#000000"
        position={[0, -1.05, 0]}
      />
    </group>
  );
}

function BottleFallback() {
  return (
    <mesh>
      <cylinderGeometry args={[0.5, 0.55, 1.6, 32]} />
      <meshStandardMaterial color="#eeeeee" wireframe />
    </mesh>
  );
}

interface ProductBottle3DMeshProps {
  imageUrl: string;
  bodyColor?: string;
  scale?: number;
  interactive?: boolean;
}

export function ProductBottle3DMesh(props: ProductBottle3DMeshProps) {
  return <SkincareBottle {...props} />;
}

export function ProductBottleFallback() {
  return <BottleFallback />;
}
