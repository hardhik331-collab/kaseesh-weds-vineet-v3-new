"use client";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { live } from "@/lib/store";

let glow: THREE.Texture | null = null;
/** A soft radial sprite used for flames, haze and clouds (generated, no files). */
export function glowTexture() {
  if (glow) return glow;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.75)");
  grad.addColorStop(0.6, "rgba(255,255,255,0.18)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  glow = new THREE.CanvasTexture(c);
  glow.colorSpace = THREE.SRGBColorSpace;
  return glow;
}

let cloud: THREE.Texture | null = null;
export function cloudTexture() {
  if (cloud) return cloud;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 26; i++) {
    const x = 40 + Math.random() * 176;
    const y = 50 + Math.random() * 40;
    const r = 18 + Math.random() * 30;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  cloud = new THREE.CanvasTexture(c);
  cloud.colorSpace = THREE.SRGBColorSpace;
  return cloud;
}

/** Procedural tile texture for floors (marble or sandstone). */
export function tileTexture(base: string, line: string, tiles = 8, noise = 18) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  const img = g.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * noise;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = line;
  g.lineWidth = 3;
  const s = 512 / tiles;
  for (let i = 0; i <= tiles; i++) {
    g.beginPath();
    g.moveTo(i * s, 0);
    g.lineTo(i * s, 512);
    g.moveTo(0, i * s);
    g.lineTo(512, i * s);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Draws text/art into a canvas texture. */
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const MAT = {
  marble: () => new THREE.MeshStandardMaterial({ color: "#f4efe6", roughness: 0.35, metalness: 0 }),
  sandstone: () => new THREE.MeshStandardMaterial({ color: "#d9b27a", roughness: 0.85 }),
  brass: () => new THREE.MeshStandardMaterial({ color: "#c9973f", roughness: 0.3, metalness: 0.85 }),
  clay: () => new THREE.MeshStandardMaterial({ color: "#b4552e", roughness: 0.8 }),
  wood: () => new THREE.MeshStandardMaterial({ color: "#6a3a1e", roughness: 0.7 }),
};

/** A small flickering flame: a glowing sprite plus a tiny emissive cone. */
export function Flame({ position = [0, 0, 0] as [number, number, number], scale = 1, lit = true, color = "#ffb347" }) {
  const ref = useRef<THREE.Group>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime + seed;
    const target = lit ? 1 : 0.0001;
    const s = ref.current.scale.x + (target * scale - ref.current.scale.x) * 0.15;
    const flick = live.reduced ? 1 : 1 + Math.sin(t * 13) * 0.06 + Math.sin(t * 7.3) * 0.05;
    ref.current.scale.set(s, s * flick, s);
  });
  return (
    <group ref={ref} position={position} scale={0.0001}>
      <mesh position={[0, 0.05, 0]}>
        <coneGeometry args={[0.03, 0.12, 8]} />
        <meshBasicMaterial color="#fff2c0" />
      </mesh>
      <sprite scale={[0.32, 0.42, 1]} position={[0, 0.07, 0]}>
        <spriteMaterial map={glowTexture()} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

/** A clay diya with an optional flame. */
export function Diya({ position = [0, 0, 0] as [number, number, number], scale = 1, lit = true }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow>
        <sphereGeometry args={[0.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#b4552e" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.115, 16]} />
        <meshStandardMaterial color="#d9a441" roughness={0.4} />
      </mesh>
      <Flame position={[0.07, 0.02, 0]} lit={lit} scale={0.9} />
    </group>
  );
}

/**
 * Mounts a chapter group shortly before the camera arrives (warming shaders and
 * textures), shows it only inside its visible range and unmounts it once the
 * guest is far away, releasing its GPU resources.
 */
export function Stage({ from, to, children, keep = 1.5 }: { from: number; to: number; children: ReactNode; keep?: number }) {
  const ref = useRef<THREE.Group>(null);
  const [mounted, setMounted] = useState(false);
  useFrame(() => {
    const r = live.rail;
    const near = r > from - keep && r < to + keep;
    if (near !== mounted) setMounted(near);
    if (ref.current) ref.current.visible = r >= from && r <= to;
  });
  return <group ref={ref}>{mounted ? children : null}</group>;
}
