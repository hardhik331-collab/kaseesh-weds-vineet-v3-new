"use client";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { live, chapterProgress } from "@/lib/store";
import { flame as flameSound, tick } from "@/lib/audio";
import { REGION } from "./path";
import { glowTexture, MAT, Flame } from "./util";

const LAKE_R = 9;
const LAKE_Z = -6;

/* ================= Night lake, ghats and a chhatri ================= */
function Setting() {
  const stars = useMemo(() => {
    const n = 900;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI * 0.45;
      const r = 300;
      a[i * 3] = Math.cos(th) * Math.sin(ph) * r;
      a[i * 3 + 1] = Math.cos(ph) * r * 0.8 + 20;
      a[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9b597", roughness: 0.85 }), []);
  const marble = useMemo(() => MAT.marble(), []);
  return (
    <group>
      <points geometry={stars}>
        <pointsMaterial color="#ffffff" size={1.2} sizeAttenuation={false} transparent opacity={0.85} fog={false} />
      </points>
      {/* Courtyard paving */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -20]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#5a5048" roughness={0.9} />
      </mesh>
      {/* Stepped ghat rings around the water */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, -0.25 - i * 0.25, LAKE_Z]} rotation={[-Math.PI / 2, 0, 0]} material={stone}>
          <ringGeometry args={[LAKE_R - i * 0.7 - 0.7, LAKE_R - i * 0.7, 64]} />
        </mesh>
      ))}
      {/* Chhatri shrine on the far bank */}
      <group position={[0, 0, LAKE_Z - LAKE_R - 2.5]}>
        <mesh position={[0, 0.3, 0]} material={marble}>
          <boxGeometry args={[4, 0.6, 4]} />
        </mesh>
        {[-1.5, 1.5].map((x) =>
          [-1.5, 1.5].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 1.9, z]} material={marble}>
              <cylinderGeometry args={[0.15, 0.18, 2.6, 8]} />
            </mesh>
          )),
        )}
        <mesh position={[0, 3.3, 0]} material={marble}>
          <boxGeometry args={[4.2, 0.3, 4.2]} />
        </mesh>
        <mesh position={[0, 3.45, 0]} material={marble}>
          <sphereGeometry args={[1.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* A gold frame for a couple photograph (placeholder) */}
        <mesh position={[0, 1.7, 0]}>
          <boxGeometry args={[1.2, 1.5, 0.08]} />
          <meshStandardMaterial color="#d9a441" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.7, 0.05]}>
          <planeGeometry args={[1.0, 1.3]} />
          <meshStandardMaterial color="#efe2c8" emissive="#40301a" />
        </mesh>
        <pointLight position={[0, 2.4, 1.6]} intensity={10} distance={10} color="#ffc070" />
      </group>
      {/* Diyas along the water's edge */}
      {Array.from({ length: 28 }).map((_, i) => {
        const a = (i / 28) * Math.PI * 2;
        return <Flame key={i} position={[Math.cos(a) * (LAKE_R - 0.35), 0.02, LAKE_Z + Math.sin(a) * (LAKE_R - 0.35)]} scale={1.4} />;
      })}
      <pointLight position={[0, 3, LAKE_Z + 6]} intensity={14} distance={18} color="#ffb870" />
    </group>
  );
}

/* ================= Blessings: akshat and kesar showers ================= */
const MAX_GRAINS = 900;
function Shower() {
  const grains = useRef<THREE.InstancedMesh>(null);
  const state = useMemo(
    () => ({
      p: new Float32Array(MAX_GRAINS * 3),
      v: new Float32Array(MAX_GRAINS * 3),
      life: new Float32Array(MAX_GRAINS),
      head: 0,
    }),
    [],
  );
  const lastEmit = useRef(0);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const s = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const colorsSet = useRef(false);

  const emit = (x: number, z: number, n: number) => {
    for (let k = 0; k < n; k++) {
      const i = state.head;
      state.head = (state.head + 1) % MAX_GRAINS;
      state.p[i * 3] = x + (Math.random() - 0.5) * 0.4;
      state.p[i * 3 + 1] = 2.2 + Math.random() * 0.6;
      state.p[i * 3 + 2] = z + (Math.random() - 0.5) * 0.4;
      state.v[i * 3] = (Math.random() - 0.5) * 1.6;
      state.v[i * 3 + 1] = Math.random() * 1.2;
      state.v[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
      state.life[i] = 3 + Math.random();
    }
  };

  useFrame((_, dt) => {
    const g = grains.current;
    if (!g) return;
    if (!colorsSet.current) {
      const c = new THREE.Color();
      for (let i = 0; i < MAX_GRAINS; i++) {
        // Mostly white akshat, some kesar strands.
        c.set(i % 5 === 0 ? "#e8732a" : i % 7 === 0 ? "#f2c230" : "#fbf6e8");
        g.setColorAt(i, c);
      }
      if (g.instanceColor) g.instanceColor.needsUpdate = true;
      colorsSet.current = true;
    }
    for (let i = 0; i < MAX_GRAINS; i++) {
      if (state.life[i] <= 0) {
        m.makeScale(0, 0, 0);
        g.setMatrixAt(i, m);
        continue;
      }
      state.life[i] -= dt;
      const y = state.p[i * 3 + 1];
      if (y > 0.02) {
        state.v[i * 3 + 1] -= 6 * dt;
        state.p[i * 3] += state.v[i * 3] * dt;
        state.p[i * 3 + 1] = Math.max(0.02, y + state.v[i * 3 + 1] * dt);
        state.p[i * 3 + 2] += state.v[i * 3 + 2] * dt;
      }
      v.set(state.p[i * 3], state.p[i * 3 + 1], state.p[i * 3 + 2]);
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i);
      const sc = Math.min(1, state.life[i]);
      s.setScalar(sc);
      m.compose(v, q, s);
      g.setMatrixAt(i, m);
    }
    g.instanceMatrix.needsUpdate = true;
  });

  useEffect(() => {
    const fromButton = () => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 4;
      emit(Math.cos(a) * r, LAKE_Z + Math.sin(a) * r, live.reduced ? 12 : 36);
    };
    window.addEventListener("bless:emit", fromButton);
    return () => window.removeEventListener("bless:emit", fromButton);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shower = (e: ThreeEvent<PointerEvent | MouseEvent>, n: number) => {
    const local = e.point.clone().sub(REGION.lake);
    emit(local.x, local.z, live.reduced ? Math.ceil(n / 3) : n);
    window.dispatchEvent(new CustomEvent("bless:shower"));
    tick(0.08);
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (e.buttons !== 1) return;
    const now = performance.now();
    if (now - lastEmit.current < 120) return;
    lastEmit.current = now;
    shower(e, 14);
  };

  return (
    <group>
      <instancedMesh ref={grains} args={[undefined, undefined, MAX_GRAINS]} frustumCulled={false}>
        <capsuleGeometry args={[0.012, 0.03, 2, 4]} />
        <meshStandardMaterial roughness={0.6} emissive="#2a2010" />
      </instancedMesh>
      {/* Water: also the tap/drag surface */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, LAKE_Z]}
        onClick={(e) => {
          e.stopPropagation();
          shower(e, 36);
        }}
        onPointerMove={onMove}
      >
        <circleGeometry args={[LAKE_R - 2.1, 64]} />
        <meshStandardMaterial color="#1c3a72" roughness={0.12} metalness={0.35} emissive="#0a1638" />
      </mesh>
    </group>
  );
}

function FloatingLamps() {
  const group = useRef<THREE.Group>(null);
  const tracked = useRef<Map<string, { born: number; angle: number; r: number }>>(new Map());
  const pool = 24;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const lamps = live.floatingLamps.slice(-pool);
    group.current?.children.forEach((child, i) => {
      const lamp = lamps[i];
      child.visible = !!lamp;
      if (!lamp) return;
      let tr = tracked.current.get(lamp.id);
      if (!tr) {
        tr = { born: t, angle: (Math.random() - 0.5) * 2.4, r: 1.5 + Math.random() * 4 };
        tracked.current.set(lamp.id, tr);
      }
      const age = t - tr.born;
      const out = Math.min(1, age / 8);
      const r = 5.6 - out * (5.6 - tr.r);
      const a = tr.angle + Math.sin(t * 0.1 + i) * 0.15;
      child.position.set(Math.sin(a) * r, 0.05 + Math.sin(t * 1.5 + i) * 0.02, LAKE_Z + Math.cos(a) * r);
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: pool }).map((_, i) => (
        <group key={i} visible={false}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.22, 12]} />
            <meshStandardMaterial color="#3d6a2a" side={THREE.DoubleSide} />
          </mesh>
          <Flame position={[0, 0.06, 0]} scale={1.5} />
        </group>
      ))}
    </group>
  );
}

/* ================= Finale: a thousand diyas ================= */
const FINALE_COUNT = 1000;
const WAVE_SPEED = 11;
const FIRST: [number, number, number] = [0, 0.95, 7];

function ThousandDiyas() {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const points = useRef<THREE.Points>(null);
  const firstFlame = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.Sprite>(null);
  const done = useRef(false);
  const { positions, distances } = useMemo(() => {
    const pos: number[] = [];
    const dist: number[] = [];
    let tries = 0;
    while (pos.length / 3 < FINALE_COUNT && tries < 20000) {
      tries++;
      const x = (Math.random() - 0.5) * 70;
      const z = 12 - Math.random() * 75;
      const dx = x;
      const dz = z - LAKE_Z;
      if (Math.hypot(dx, dz) < LAKE_R + 0.6) continue; // keep the water clear
      pos.push(x, 0.08, z);
      dist.push(Math.hypot(x - FIRST[0], z - FIRST[2]));
    }
    return { positions: new Float32Array(pos), distances: dist };
  }, []);
  const glowGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(positions.length);
    for (let i = 0; i < positions.length; i += 3) {
      p[i] = positions[i] + 0.05;
      p[i + 1] = 0.22;
      p[i + 2] = positions[i + 2];
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(positions.length), 3));
    return g;
  }, [positions]);

  const placed = useRef(false);

  useFrame(({ clock }) => {
    const b = bodies.current;
    if (b && !placed.current) {
      const m = new THREE.Matrix4();
      for (let i = 0; i < distances.length; i++) {
        m.makeTranslation(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
        b.setMatrixAt(i, m);
      }
      b.count = distances.length;
      b.instanceMatrix.needsUpdate = true;
      placed.current = true;
    }
    const now = clock.elapsedTime;
    const inFinale = live.rail >= 11;
    if (inFinale && live.finaleEnteredAt < 0) live.finaleEnteredAt = now;
    if (!inFinale && live.rail < 10.5) {
      live.finaleEnteredAt = -1;
    }
    const p = inFinale ? chapterProgress(11) : 0;
    if (live.waveStart < 0 && inFinale && (live.waveRequested || now - live.finaleEnteredAt >= 9 || p >= 0.45)) startWave(now);
    if (firstFlame.current) {
      const target = live.waveStart >= 0 ? 2.2 : 0.0001;
      firstFlame.current.scale.setScalar(firstFlame.current.scale.x + (target - firstFlame.current.scale.x) * 0.15);
    }
    if (beacon.current) {
      const m = beacon.current.material as THREE.SpriteMaterial;
      // A gentle pulse invites the first tap; it fades once the wave begins.
      m.opacity = live.waveStart >= 0 ? Math.max(0, m.opacity - 0.02) : 0.35 + Math.sin(now * 3) * 0.2;
    }
    const colors = glowGeo.attributes.color as THREE.BufferAttribute;
    let all = live.waveStart >= 0;
    const waveTime =
      live.waveStart < 0 ? -1 : live.reduced ? 1e6 : Math.max(now - live.waveStart, (p - 0.35) * 30);
    for (let i = 0; i < distances.length; i++) {
      const lit = waveTime >= distances[i] / WAVE_SPEED;
      if (!lit) all = false;
      const k = lit ? 0.85 + Math.sin(now * 8 + i) * 0.15 : 0;
      colors.setXYZ(i, k, k * 0.62, k * 0.25);
    }
    colors.needsUpdate = true;
    if (all && !done.current) {
      done.current = true;
      window.dispatchEvent(new CustomEvent("finale:complete"));
    }
  });

  const startWave = (now: number) => {
    if (live.waveStart >= 0) return;
    live.waveStart = now;
    flameSound(0.35);
    window.dispatchEvent(new CustomEvent("finale:started"));
  };

  const tex = glowTexture();
  return (
    <group>
      <instancedMesh ref={bodies} args={[undefined, undefined, FINALE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.1, 8, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#9a4a28" roughness={0.85} side={THREE.DoubleSide} />
      </instancedMesh>
      <points ref={points} geometry={glowGeo} frustumCulled={false}>
        <pointsMaterial
          map={tex}
          size={0.55}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
      {/* The first diya, near the guest */}
      <group position={FIRST}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.06, 0.2, 0.9, 12]} />
          <meshStandardMaterial color="#c9973f" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh scale={1.8}>
          <sphereGeometry args={[0.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#b4552e" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <group ref={firstFlame} position={[0.1, 0.03, 0]} scale={0.0001}>
          <Flame lit />
          <pointLight position={[0, 0.2, 0.2]} intensity={2} distance={6} color="#ffb050" />
        </group>
        <sprite ref={beacon} position={[0, 0.05, 0]} scale={[0.9, 0.9, 1]}>
          <spriteMaterial map={tex} color="#ffcf80" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            live.waveRequested = true;
          }}
        >
          <sphereGeometry args={[0.7, 12, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

export function Lake() {
  return (
    <group position={REGION.lake.toArray()}>
      <Setting />
      <Shower />
      <FloatingLamps />
      <ThousandDiyas />
    </group>
  );
}
