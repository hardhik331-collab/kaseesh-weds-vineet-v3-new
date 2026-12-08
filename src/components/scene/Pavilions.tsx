"use client";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import { live } from "@/lib/store";
import { thali, rsvp, asset } from "@/content/wedding";
import { media } from "@/content/media";
import { REGION } from "./path";
import { MAT, Flame, Diya } from "./util";

/* ================= Venue diorama ================= */
function ResortModel() {
  const gltf = useGLTF(asset(media.models.venue));
  return <primitive object={gltf.scene} />;
}

function ResortPlaceholder() {
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e3c08c", roughness: 0.8 }), []);
  const marble = useMemo(() => MAT.marble(), []);
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a3192b" }), []);
  return (
    <group>
      {/* Main haveli block with jharokha balconies */}
      <mesh position={[0, 0.35, -0.35]} material={sand} castShadow>
        <boxGeometry args={[1.8, 0.7, 0.6]} />
      </mesh>
      {[-0.6, -0.2, 0.2, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.45, -0.03]} material={marble}>
          <boxGeometry args={[0.18, 0.16, 0.08]} />
        </mesh>
      ))}
      {[-0.75, 0.75].map((x) => (
        <group key={x} position={[x, 0.7, -0.35]}>
          {/* Chhatri */}
          {[-0.08, 0.08].map((dx) =>
            [-0.08, 0.08].map((dz) => (
              <mesh key={`${dx}${dz}`} position={[dx, 0.08, dz]} material={marble}>
                <cylinderGeometry args={[0.015, 0.015, 0.16]} />
              </mesh>
            )),
          )}
          <mesh position={[0, 0.17, 0]} material={marble}>
            <sphereGeometry args={[0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
      ))}
      {/* Side wings */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.75, 0.22, 0.3]} material={sand}>
          <boxGeometry args={[0.3, 0.44, 0.8]} />
        </mesh>
      ))}
      {/* Pool and lawn */}
      <mesh position={[0, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.6, 0.35]} />
        <meshStandardMaterial color="#3aa0c0" roughness={0.1} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.02, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.1, 0.75]} />
        <meshStandardMaterial color="#7da04a" />
      </mesh>
      {/* A small mandir */}
      <group position={[0.5, 0, 0.4]} scale={0.12}>
        <mesh position={[0, 0.5, 0]} material={marble}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]} material={marble}>
          <coneGeometry args={[0.7, 1.4, 4]} />
        </mesh>
      </group>
      {/* Map pin */}
      <group position={[0, 1.05, -0.35]}>
        <mesh material={red}>
          <sphereGeometry args={[0.07, 16, 12]} />
        </mesh>
        <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]} material={red}>
          <coneGeometry args={[0.05, 0.14, 12]} />
        </mesh>
      </group>
    </group>
  );
}

function Venue() {
  const spin = useRef<THREE.Group>(null);
  const drag = useRef<{ id: number; x: number; a: number } | null>(null);
  useFrame((_, dt) => {
    if (!spin.current) return;
    const k = 1 - Math.exp(-dt * (live.reduced ? 20 : 7));
    spin.current.rotation.y += (live.venueRotation - spin.current.rotation.y) * k;
  });
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    drag.current = { id: e.pointerId, x: e.clientX, a: live.venueRotation };
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    live.venueRotation = drag.current.a + (e.clientX - drag.current.x) * 0.012;
  };
  const end = () => (drag.current = null);
  const brass = useMemo(() => MAT.brass(), []);
  return (
    <group position={[28.6, 0, -40]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[1.6, 1.7, 0.6, 40]} />
        <meshStandardMaterial color="#2a1414" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.61, 0]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
        <torusGeometry args={[1.6, 0.03, 8, 64]} />
      </mesh>
      <group ref={spin} position={[0, 0.62, 0]}>
        <mesh position={[0, 0.04, 0]} material={brass}>
          <boxGeometry args={[2.3, 0.08, 1.7]} />
        </mesh>
        <group position={[0, 0.08, 0]}>
          {media.models.venue ? (
            <Suspense fallback={<ResortPlaceholder />}>
              <ResortModel />
            </Suspense>
          ) : (
            <ResortPlaceholder />
          )}
        </group>
      </group>
      <pointLight position={[1.5, 3.5, 2.5]} intensity={18} distance={10} color="#ffe2b0" />
      {/* Drag target */}
      <mesh position={[0, 1.2, 0]} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={end} onPointerLeave={end} onPointerCancel={end}>
        <sphereGeometry args={[1.8, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ================= Feast: a Rajasthani thali ================= */
const SLOTS: [number, number][] = [
  [-0.22, -0.2],
  [0, -0.27],
  [0.22, -0.2],
  [-0.12, 0.12],
  [0.14, 0.1],
  [0.3, 0.05],
  [-0.3, 0.02],
  [0.0, 0.24],
];
const DISH_LOOK: { kind: "katori" | "roti" | "rice" | "papad" | "sweet" | "glass"; color: string }[] = [
  { kind: "katori", color: "#e3b23c" },
  { kind: "katori", color: "#d98a2b" },
  { kind: "katori", color: "#6b5a2a" },
  { kind: "roti", color: "#d9a85a" },
  { kind: "rice", color: "#f6f0dc" },
  { kind: "papad", color: "#f1dca0" },
  { kind: "sweet", color: "#c9822b" },
  { kind: "glass", color: "#f4f1e6" },
];

function DishMesh({ i }: { i: number }) {
  const look = DISH_LOOK[i % DISH_LOOK.length];
  const brass = useMemo(() => MAT.brass(), []);
  switch (look.kind) {
    case "katori":
      return (
        <group>
          <mesh material={brass}>
            <cylinderGeometry args={[0.075, 0.06, 0.05, 20, 1, true]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.07, 20]} />
            <meshStandardMaterial color={look.color} roughness={0.6} />
          </mesh>
        </group>
      );
    case "roti":
      return (
        <mesh scale={[1, 0.12, 1]}>
          <sphereGeometry args={[0.09, 18, 8]} />
          <meshStandardMaterial color={look.color} roughness={0.9} />
        </mesh>
      );
    case "rice":
      return (
        <mesh scale={[1, 0.5, 1]}>
          <sphereGeometry args={[0.08, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={look.color} roughness={0.95} />
        </mesh>
      );
    case "papad":
      return (
        <mesh rotation={[-Math.PI / 2 + 0.2, 0, 0]}>
          <circleGeometry args={[0.09, 20]} />
          <meshStandardMaterial color={look.color} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      );
    case "sweet":
      return (
        <group>
          {[
            [0, 0],
            [0.04, 0.02],
            [-0.03, 0.03],
          ].map(([x, z], k) => (
            <mesh key={k} position={[x, 0.015, z]}>
              <boxGeometry args={[0.035, 0.03, 0.035]} />
              <meshStandardMaterial color={look.color} roughness={0.7} />
            </mesh>
          ))}
        </group>
      );
    case "glass":
      return (
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.035, 0.03, 0.1, 16]} />
          <meshStandardMaterial color={look.color} roughness={0.3} transparent opacity={0.9} />
        </mesh>
      );
  }
}

function Feast() {
  const dishes = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    dishes.current.forEach((g, i) => {
      if (!g) return;
      const target = i < live.servedCount ? 1 : 0.0001;
      const s = g.scale.x + (target - g.scale.x) * (live.reduced ? 1 : 0.18);
      g.scale.setScalar(s);
      g.position.y = 0.02 + (1 - s) * 0.25;
    });
  });
  const onTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent("feast:serve"));
  };
  const brass = useMemo(() => MAT.brass(), []);
  return (
    <group position={[60, 0, -40]}>
      {/* Timber table */}
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.08, 1.4]} />
        <meshStandardMaterial color="#7a4a26" roughness={0.75} />
      </mesh>
      {[
        [-1.1, -0.6],
        [1.1, -0.6],
        [-1.1, 0.6],
        [1.1, 0.6],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.4, z]}>
          <boxGeometry args={[0.08, 0.8, 0.08]} />
          <meshStandardMaterial color="#5a3418" />
        </mesh>
      ))}
      {/* Leheriya runner */}
      <mesh position={[0, 0.845, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 0.5]} />
        <meshStandardMaterial color="#e0a52a" roughness={0.9} />
      </mesh>
      <group position={[0, 0.85, 0]}>
        <mesh material={brass} receiveShadow>
          <cylinderGeometry args={[0.46, 0.44, 0.025, 48]} />
        </mesh>
        <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
          <torusGeometry args={[0.45, 0.012, 8, 48]} />
        </mesh>
        {thali.map((_, i) => {
          const [x, z] = SLOTS[i % SLOTS.length];
          return (
            <group
              key={i}
              position={[x, 0.02, z]}
              scale={0.0001}
              ref={(g) => {
                dishes.current[i] = g;
              }}
            >
              <DishMesh i={i} />
            </group>
          );
        })}
        {/* Tap target over the thali */}
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} onClick={onTap}>
          <circleGeometry args={[0.55, 24]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
      {/* Small diya and kalash for warmth */}
      <Diya position={[0.85, 0.87, -0.35]} />
      <group position={[-0.85, 0.85, -0.35]}>
        <mesh position={[0, 0.12, 0]} material={brass}>
          <sphereGeometry args={[0.12, 16, 12]} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <coneGeometry args={[0.06, 0.12, 8]} />
          <meshStandardMaterial color="#3d7a2a" />
        </mesh>
      </group>
    </group>
  );
}

/* ================= Your reply: a diya shrine ================= */
function Shrine() {
  const flames = useRef<(THREE.Group | null)[]>([]);
  const seal = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    flames.current.forEach((g, i) => {
      if (!g) return;
      const lit = live.attending && i < live.guestCount;
      const target = lit ? 1.5 : 0.0001;
      g.scale.setScalar(g.scale.x + (target - g.scale.x) * 0.15);
    });
    if (seal.current) seal.current.emissiveIntensity += ((live.sealed ? 2 : 0.1) - seal.current.emissiveIntensity) * 0.08;
  });
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a5a44", roughness: 0.8 }), []);
  const brass = useMemo(() => MAT.brass(), []);
  return (
    <group position={[90, 0, -40]}>
      <mesh position={[0, 0.2, 0]} material={stone} receiveShadow>
        <boxGeometry args={[6, 0.4, 3]} />
      </mesh>
      {[-2.6, 2.6].map((x) => (
        <mesh key={x} position={[x, 2.2, 0.8]} material={stone} castShadow>
          <boxGeometry args={[0.5, 3.6, 0.5]} />
        </mesh>
      ))}
      <mesh position={[0, 4.2, 0.4]} material={stone}>
        <boxGeometry args={[6.4, 0.5, 2.4]} />
      </mesh>
      <mesh position={[0, 2.2, -0.9]}>
        <planeGeometry args={[5, 3.6]} />
        <meshStandardMaterial color="#3a2418" roughness={0.9} />
      </mesh>
      {/* A ledge of diyas: one lights for each guest */}
      <mesh position={[0, 0.5, 0.9]} material={brass}>
        <boxGeometry args={[4.2, 0.05, 0.25]} />
      </mesh>
      {Array.from({ length: rsvp.maxGuests }).map((_, i) => {
        const x = (i - (rsvp.maxGuests - 1) / 2) * 0.62;
        return (
          <group key={i} position={[x, 0.56, 0.9]}>
            <mesh scale={1.4}>
              <sphereGeometry args={[0.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
              <meshStandardMaterial color="#b4552e" roughness={0.8} side={THREE.DoubleSide} />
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
          </group>
        );
      })}
      {/* Tall deepstambhs either side */}
      {[-2.2, 2.2].map((x) => (
        <group key={x} position={[x, 0.4, 1.3]}>
          <mesh position={[0, 0.8, 0]} material={brass}>
            <cylinderGeometry args={[0.05, 0.14, 1.6, 12]} />
          </mesh>
          {[0.5, 1.0, 1.5].map((y) => (
            <mesh key={y} position={[0, y, 0]} material={brass}>
              <cylinderGeometry args={[0.18 - y * 0.05, 0.12, 0.05, 16]} />
            </mesh>
          ))}
          <Flame position={[0, 1.66, 0]} scale={1.6} />
          <pointLight position={[0, 1.8, 0.3]} intensity={3} distance={6} color="#ffb060" />
        </group>
      ))}
      {/* Wax seal that glows when the reply is sealed */}
      <mesh position={[0, 0.6, 1.25]} rotation={[-Math.PI / 2.4, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.04, 24]} />
        <meshStandardMaterial ref={seal} color="#a3192b" emissive="#ff6040" emissiveIntensity={0.1} />
      </mesh>
    </group>
  );
}

export function Pavilions({ part }: { part: "venue" | "feast" | "shrine" }) {
  return (
    <group position={REGION.court.toArray()}>
      {part === "venue" && <Venue />}
      {part === "feast" && <Feast />}
      {part === "shrine" && <Shrine />}
    </group>
  );
}
