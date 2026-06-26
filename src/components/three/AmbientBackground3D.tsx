"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, Suspense, useMemo, useEffect, useState } from "react";
import * as THREE from "three";
import { globalPointer, useGlobalPointer } from "@/hooks/useGlobalPointer";
import { usePrefersReducedMotion, useIsMobile } from "@/hooks/useCanvasPerformance";

const NODE_COUNT = 16;
const LINE_PAIRS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
  [8, 9], [9, 10], [10, 11], [11, 8],
  [12, 13], [13, 14], [14, 15], [15, 12],
  [8, 12], [9, 13], [10, 14], [11, 15],
  [0, 8], [2, 10], [4, 12], [6, 14],
];

interface NodeData {
  base: THREE.Vector3;
  speed: number;
  phase: number;
  geo: "ico" | "oct" | "tetra";
  scale: number;
}

function createNodes(): NodeData[] {
  return Array.from({ length: NODE_COUNT }, (_, i) => ({
    base: new THREE.Vector3(
      (Math.random() - 0.5) * 16,
      (Math.random() - 0.5) * 11,
      -14 - Math.random() * 8
    ),
    speed: 0.2 + Math.random() * 0.4,
    phase: Math.random() * Math.PI * 2,
    geo: (["ico", "oct", "tetra"] as const)[i % 3],
    scale: 0.35 + Math.random() * 0.55,
  }));
}

/** WAM.global-style wireframe network — abstract, far back, mouse reactive */
function WamNetwork() {
  const groupRef = useRef<THREE.Group>(null);
  const nodes = useMemo(() => createNodes(), []);
  const positions = useRef(nodes.map((n) => n.base.clone()));
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const px = globalPointer.x;
    const py = globalPointer.y;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        px * 0.12,
        0.02
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        py * 0.08,
        0.02
      );
    }

    nodes.forEach((node, i) => {
      const pos = positions.current[i];
      pos.x =
        node.base.x +
        px * 0.6 * node.speed +
        Math.sin(t * node.speed + node.phase) * 0.5;
      pos.y =
        node.base.y +
        py * 0.5 * node.speed +
        Math.cos(t * node.speed * 0.7 + node.phase) * 0.4;
      pos.z = node.base.z + Math.sin(t * 0.15 + node.phase) * 0.3;

      const mesh = meshRefs.current[i];
      if (mesh) {
        mesh.position.copy(pos);
        mesh.rotation.x = t * node.speed * 0.3 + node.phase;
        mesh.rotation.y = t * node.speed * 0.4;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={node.base}
          scale={node.scale}
        >
          {node.geo === "ico" && <icosahedronGeometry args={[1, 0]} />}
          {node.geo === "oct" && <octahedronGeometry args={[1, 0]} />}
          {node.geo === "tetra" && <tetrahedronGeometry args={[1, 0]} />}
          <meshBasicMaterial
            color={i % 3 === 0 ? "#3d6b4f" : i % 3 === 1 ? "#c4a96b" : "#9c9890"}
            wireframe
            transparent
            opacity={0.07 + (i % 4) * 0.015}
          />
        </mesh>
      ))}

      <NetworkLines positions={positions} />
    </group>
  );
}

function NetworkLines({
  positions,
}: {
  positions: React.MutableRefObject<THREE.Vector3[]>;
}) {
  const lineRef = useRef<THREE.LineSegments>(null);
  const geometry = useMemo(() => new THREE.BufferGeometry(), []);

  useFrame(() => {
    if (!lineRef.current) return;
    const verts: number[] = [];
    for (const [a, b] of LINE_PAIRS) {
      if (a >= positions.current.length || b >= positions.current.length) continue;
      const pa = positions.current[a];
      const pb = positions.current[b];
      verts.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
    }
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <lineSegments ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color="#3d6b4f" transparent opacity={0.06} />
    </lineSegments>
  );
}

/** Slow-drifting wireframe rings — WAM hero depth */
function WamRings() {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.z = t * 0.02;
    ref.current.position.x = globalPointer.x * 0.4;
    ref.current.position.y = globalPointer.y * 0.3;
  });

  return (
    <group ref={ref} position={[0, 0, -18]}>
      {[5, 7, 9].map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2.1, i * 0.5, 0]}>
          <torusGeometry args={[r, 0.008, 6, 80]} />
          <meshBasicMaterial color="#c4a96b" transparent opacity={0.05} wireframe />
        </mesh>
      ))}
    </group>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <WamRings />
      <WamNetwork />
    </>
  );
}

export default function AmbientBackground3D() {
  useGlobalPointer();
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onVis = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!mounted || reducedMotion) return null;

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 2], fov: 60, near: 0.1, far: 50 }}
        dpr={isMobile ? 1 : [1, 1.1]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
        frameloop={active ? "always" : "never"}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
