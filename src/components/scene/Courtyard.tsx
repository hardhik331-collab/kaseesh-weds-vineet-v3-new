"use client";
import * as THREE from "three";
import { useFrame, useLoader, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { live, chapterProgress, band, storyDisplay } from "@/lib/store";
import { story, asset } from "@/content/wedding";
import { flame as flameSound } from "@/lib/audio";
import { REGION } from "./path";
import { tileTexture, Flame, MAT } from "./util";

export const FRAME_SPACING = 4;
export const frameX = (i: number) => (i - (story.length - 1) / 2) * FRAME_SPACING;

/* ================= Floor, arcades and distant shikhar ================= */
function CourtGrounds() {
  const floor = useMemo(() => {
    const t = tileTexture("#dcc29a", "rgba(110,80,50,0.35)", 6, 14);
    t.repeat.set(40, 26);
    return t;
  }, []);
  useEffect(() => () => floor.dispose(), [floor]);
  const marble = useMemo(() => MAT.marble(), []);
  const sand = useMemo(() => MAT.sandstone(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[45, 0, -20]} receiveShadow>
        <planeGeometry args={[150, 100]} />
        <meshStandardMaterial map={floor} roughness={0.85} />
      </mesh>
      {/* Arcades along both sides of the story courtyard */}
      {[-14, 14].map((x) =>
        Array.from({ length: 12 }).map((_, i) => (
          <group key={`${x}-${i}`} position={[x, 0, 10 - i * 4]}>
            <mesh position={[0, 1.6, 0]} material={sand} castShadow>
              <boxGeometry args={[0.6, 3.2, 0.6]} />
            </mesh>
            <mesh position={[0, 3.4, 0]} material={sand}>
              <boxGeometry args={[0.9, 0.4, 4]} />
            </mesh>
          </group>
        )),
      )}
      {[-15.5, 15.5].map((x) => (
        <mesh key={x} position={[x, 2, -12]} material={sand}>
          <boxGeometry args={[0.6, 4, 48]} />
        </mesh>
      ))}
      {/* A distant shikhar silhouette at the head of the courtyard */}
      <group position={[0, 0, -62]}>
        <mesh position={[0, 3, 0]} material={marble}>
          <boxGeometry args={[12, 6, 8]} />
        </mesh>
        <mesh position={[0, 6, 0]} rotation={[0, Math.PI / 4, 0]} material={marble}>
          <coneGeometry args={[6, 16, 4, 1]} />
        </mesh>
        <mesh position={[0, 14.4, 0]} material={marble}>
          <sphereGeometry args={[0.8, 12, 8]} />
        </mesh>
      </group>
    </group>
  );
}

/* ================= Our Story: frames on a toran ================= */
function PhotoFrame({ index }: { index: number }) {
  const tex = useLoader(THREE.TextureLoader, asset(story[index].photos[0].src));
  tex.colorSpace = THREE.SRGBColorSpace;
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const vel = useRef(0);
  useFrame((_, dt) => {
    const sway = live.frameSway;
    if (!drag.current) {
      vel.current += -sway[index] * 22 * dt - vel.current * 2.2 * dt;
      sway[index] += vel.current * dt;
    }
    if (group.current) group.current.rotation.z = sway[index];
    const active = Math.round(live.storyPosition) === index && live.rail >= 4 && live.rail < 5;
    if (glow.current) glow.current.opacity += ((active ? 0.85 : 0) - glow.current.opacity) * 0.1;
  });
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    drag.current = { x: e.clientX, start: live.frameSway[index], moved: false };
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    live.frameSway[index] = Math.max(-0.6, Math.min(0.6, drag.current.start - dx * 0.006));
  };
  const onUp = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    const tapped = !drag.current.moved;
    drag.current = null;
    vel.current = 0;
    if (tapped) {
      e.stopPropagation();
      window.dispatchEvent(new CustomEvent("story:open", { detail: { index } }));
    }
  };
  const brass = useMemo(() => MAT.brass(), []);
  return (
    <group position={[frameX(index), 3.7, -6]}>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.6]} />
        <meshStandardMaterial color="#5a3a1a" />
      </mesh>
      <group ref={group}>
        <group position={[0, -1.6, 0]}>
          <mesh position={[0, 0, -0.03]} material={brass}>
            <boxGeometry args={[2.2, 1.65, 0.06]} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[1.95, 1.4]} />
            <meshStandardMaterial map={tex} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, -0.07]} scale={[1.15, 1.2, 1]}>
            <planeGeometry args={[2.2, 1.65]} />
            <meshBasicMaterial ref={glow} color="#ffd27a" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh
            position={[0, 0, 0.05]}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={() => {
              if (drag.current) {
                drag.current = null;
                vel.current = 0;
              }
            }}
          >
            <planeGeometry args={[2.3, 1.8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function StoryToran() {
  const span = (story.length - 1) * FRAME_SPACING + 12;
  const beads = useMemo(() => {
    const out: { x: number; y: number; c: string }[] = [];
    for (let i = 0; i <= 90; i++) {
      const x = -span / 2 + (i / 90) * span;
      const y = 4.1 - Math.cos(((x / span) * Math.PI) / 1) * 0.0 - Math.abs(Math.sin((x / FRAME_SPACING) * Math.PI)) * 0.25;
      out.push({ x, y, c: i % 3 === 0 ? "#f2c230" : i % 3 === 1 ? "#f29a1f" : "#fff6e0" });
    }
    return out;
  }, [span]);
  return (
    <group position={[0, 0, -6]}>
      {beads.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0]}>
          <icosahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color={b.c} flatShading />
        </mesh>
      ))}
      {[-span / 2, span / 2].map((x) => (
        <mesh key={x} position={[x, 2.1, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 4.2, 8]} />
          <meshStandardMaterial color="#c9973f" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function Story() {
  useFrame(() => {
    live.storyPosition = storyDisplay(chapterProgress(4), story.length);
  });
  return (
    <group>
      <StoryToran />
      <Suspense fallback={null}>
        {story.map((_, i) => (
          <PhotoFrame key={i} index={i} />
        ))}
      </Suspense>
    </group>
  );
}

/* ================= Muhurat: five diyas ================= */
export const DIYA_COUNT = 5;
const diyaPos = (i: number): [number, number, number] => [(i - 2) * 0.6, 1.72 + (2 - Math.abs(i - 2)) * 0.16, -25];

export function lightDiya(i: number) {
  if (live.litDiyas.has(i) || i < 0 || i >= DIYA_COUNT) return;
  live.litDiyas.add(i);
  flameSound(0.3);
  window.dispatchEvent(new CustomEvent("diya:lit", { detail: { count: live.litDiyas.size } }));
}
export function lightNextDiya() {
  for (let i = 0; i < DIYA_COUNT; i++)
    if (!live.litDiyas.has(i)) {
      // Light from the centre outward.
      const order = [2, 1, 3, 0, 4];
      const next = order.find((k) => !live.litDiyas.has(k));
      if (next !== undefined) lightDiya(next);
      return;
    }
}

function Muhurat() {
  const flames = useRef<(THREE.Group | null)[]>([]);
  const lights = useRef<(THREE.PointLight | null)[]>([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const world = useMemo(() => Array.from({ length: DIYA_COUNT }, (_, i) => new THREE.Vector3(...diyaPos(i)).add(REGION.court)), []);
  useFrame(() => {
    const p = live.rail >= 5 ? chapterProgress(5) : 0;
    // Scroll keeps the reveal going for guests who simply scroll through.
    const due = Math.floor(band(p, 0.45, 0.85) * DIYA_COUNT + 0.0001);
    while (live.litDiyas.size < Math.min(DIYA_COUNT, due)) lightNextDiya();
    for (let i = 0; i < DIYA_COUNT; i++) {
      const lit = live.litDiyas.has(i);
      const f = flames.current[i];
      if (f) {
        const s = f.scale.x + ((lit ? 2.2 : 0.0001) - f.scale.x) * 0.12;
        f.scale.setScalar(s);
      }
      const l = lights.current[i];
      if (l) l.intensity += ((lit ? 1.6 : 0) - l.intensity) * 0.1;
    }
  });
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType === "touch") return;
    world.forEach((w, i) => {
      tmp.copy(w);
      if (e.ray.distanceToPoint(tmp) < 0.22) lightDiya(i);
    });
  };
  const onTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    let hit = -1;
    world.forEach((w, i) => {
      if (e.ray.distanceToPoint(w) < 0.3) hit = i;
    });
    if (hit >= 0 && !live.litDiyas.has(hit)) lightDiya(hit);
    else lightNextDiya();
  };
  const brass = useMemo(() => MAT.brass(), []);
  return (
    <group>
      {/* A brass deepstambh holding five diyas */}
      <group position={[0, 0, -25]}>
        <mesh position={[0, 0.06, 0]} material={brass}>
          <cylinderGeometry args={[0.5, 0.6, 0.12, 24]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} material={brass}>
          <cylinderGeometry args={[0.06, 0.12, 1.6, 12]} />
        </mesh>
        <mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]} material={brass}>
          <cylinderGeometry args={[0.035, 0.035, 2.7, 12]} />
        </mesh>
        <mesh position={[0, 1.5, 0]} material={brass}>
          <sphereGeometry args={[0.1, 12, 10]} />
        </mesh>
      </group>
      {Array.from({ length: DIYA_COUNT }).map((_, i) => {
        const [x, y, z] = diyaPos(i);
        return (
          <group key={i} position={[x, y, z]}>
            <mesh scale={1.6}>
              <sphereGeometry args={[0.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
              <meshStandardMaterial color="#b4552e" roughness={0.8} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -0.25, 0]} material={brass}>
              <cylinderGeometry args={[0.025, 0.025, 0.5]} />
            </mesh>
            <group
              ref={(g) => {
                flames.current[i] = g;
              }}
              position={[0.08, 0.02, 0]}
              scale={0.0001}
            >
              <Flame lit />
            </group>
            <pointLight
              ref={(l) => {
                lights.current[i] = l;
              }}
              position={[0, 0.3, 0.2]}
              intensity={0}
              distance={4}
              color="#ffb050"
            />
          </group>
        );
      })}
      {/* Mandana circle on the floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -25]}>
        <ringGeometry args={[1.6, 1.75, 48]} />
        <meshBasicMaterial color="#fff4e0" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -25]}>
        <ringGeometry args={[2.0, 2.06, 48]} />
        <meshBasicMaterial color="#c1272d" />
      </mesh>
      {/* Large invisible target for proximity and taps */}
      <mesh position={[0, 1.9, -24.8]} onPointerMove={onMove} onClick={onTap}>
        <planeGeometry args={[4, 2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ================= Celebrations: tinted courtyard at dusk ================= */
function CelebrationGlow() {
  const light = useRef<THREE.PointLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const c = useMemo(() => new THREE.Color(), []);
  useFrame(() => {
    c.set(live.tint);
    const on = live.rail > 5.9 && live.rail < 7.2 ? 1 : 0;
    if (light.current) {
      light.current.color.lerp(c, 0.06);
      light.current.intensity += (on * 30 - light.current.intensity) * 0.08;
    }
    if (hemi.current) {
      hemi.current.color.lerp(c, 0.06);
      hemi.current.intensity += (on * 0.6 - hemi.current.intensity) * 0.08;
    }
  });
  return (
    <group>
      <pointLight ref={light} position={[0, 6, -38]} distance={40} intensity={0} />
      <hemisphereLight ref={hemi} groundColor="#1a1020" intensity={0} />
      {/* Hanging diyas along the courtyard */}
      {Array.from({ length: 14 }).map((_, i) => (
        <group key={i} position={[i % 2 ? 6 : -6, 3.2, -30 - Math.floor(i / 2) * 4]}>
          <Flame scale={1.6} />
        </group>
      ))}
    </group>
  );
}

export function Courtyard() {
  return (
    <group position={REGION.court.toArray()}>
      <CourtGrounds />
      <Story />
      <Muhurat />
      <CelebrationGlow />
    </group>
  );
}
