"use client";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF, useVideoTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { live, chapterProgress, band } from "@/lib/store";
import { chime, tick } from "@/lib/audio";
import { media } from "@/content/media";
import { asset } from "@/content/wedding";
import { cloudTexture, tileTexture, MAT, Flame } from "./util";

/* ================= Doves (opening) ================= */
export function Doves() {
  const count = live.reduced ? 24 : 70;
  const body = useRef<THREE.InstancedMesh>(null);
  const wl = useRef<THREE.InstancedMesh>(null);
  const wr = useRef<THREE.InstancedMesh>(null);
  const birds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        p: new THREE.Vector3((Math.random() - 0.5) * 60, 72 + Math.random() * 50, -10 + Math.random() * 60),
        v: 1.2 + Math.random() * 2.2,
        yaw: Math.random() * Math.PI * 2,
        seed: Math.random() * 100,
        s: 2.2 + Math.random() * 1.6,
      })),
    [count],
  );
  const wingGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.18, 0, 0, 0.22, 0.75, 0, 0.02], 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const w = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const one = useMemo(() => new THREE.Vector3(), []);
  const mirror = useMemo(() => new THREE.Matrix4().makeScale(-1, 1, 1), []);

  useFrame(({ clock }, dt) => {
    if (live.rail > 0.6 || !body.current || !wl.current || !wr.current) return;
    const t = clock.elapsedTime;
    const speed = live.reduced ? 0.25 : 1;
    birds.forEach((b, i) => {
      b.p.y += b.v * dt * speed;
      b.p.x += Math.sin(b.yaw) * dt * 1.4 * speed;
      b.p.z += Math.cos(b.yaw) * dt * 1.4 * speed;
      if (b.p.y > 128) b.p.y = 70;
      e.set(-0.35, b.yaw, Math.sin(t * 0.7 + b.seed) * 0.15);
      q.setFromEuler(e);
      one.setScalar(b.s);
      m.compose(b.p, q, one);
      body.current!.setMatrixAt(i, m);
      const flap = live.reduced ? 0.3 : Math.sin(t * 9 + b.seed) * 0.85;
      w.makeRotationZ(flap).premultiply(m);
      wl.current!.setMatrixAt(i, w);
      w.makeRotationZ(-flap).multiply(mirror).premultiply(m);
      wr.current!.setMatrixAt(i, w);
    });
    body.current.instanceMatrix.needsUpdate = true;
    wl.current.instanceMatrix.needsUpdate = true;
    wr.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={body} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#fbfaf6" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={wl} args={[wingGeo, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={wr} args={[wingGeo, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

export function Clouds() {
  const tex = cloudTexture();
  const items = useMemo(
    () =>
      Array.from({ length: 26 }, () => ({
        pos: [(Math.random() - 0.5) * 160, 55 + Math.random() * 30, -60 + Math.random() * 110] as [number, number, number],
        s: 30 + Math.random() * 30,
      })),
    [],
  );
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    // The haze thins as the guest descends toward the shikhar.
    const o = 1 - band(live.rail, -0.6, -0.1);
    group.current?.children.forEach((c) => (((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = 0.85 * o));
  });
  return (
    <group ref={group}>
      {items.map((c, i) => (
        <sprite key={i} position={c.pos} scale={[c.s, c.s / 2, 1]}>
          <spriteMaterial map={tex} transparent depthWrite={false} color="#fff3e6" />
        </sprite>
      ))}
    </group>
  );
}

/* ================= Placeholder Jain shikhar ================= */
function Shikhar() {
  const marble = useMemo(() => MAT.marble(), []);
  const sand = useMemo(() => MAT.sandstone(), []);
  const tower = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const y = (i / 24) * 17;
      const r = 4.2 * (1 - Math.pow(y / 18.5, 1.7)) + 0.4;
      pts.push(new THREE.Vector2(r, y));
    }
    pts.push(new THREE.Vector2(0.01, 17));
    const g = new THREE.LatheGeometry(pts, 4);
    g.rotateY(Math.PI / 4);
    return g;
  }, []);
  const collars = useMemo(() => {
    const list: { y: number; r: number }[] = [];
    for (let i = 1; i < 12; i++) {
      const y = i * 1.4;
      list.push({ y, r: 4.2 * (1 - Math.pow(y / 18.5, 1.7)) + 0.45 });
    }
    return list;
  }, []);
  const flag = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!flag.current || live.reduced) return;
    const g = flag.current.geometry as THREE.PlaneGeometry;
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(clock.elapsedTime * 4 + x * 3) * 0.15 * (x + 0.9));
    }
    pos.needsUpdate = true;
  });
  const flagTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 32;
    const g = c.getContext("2d")!;
    const cols = ["#ffffff", "#c1272d", "#ffffff", "#c1272d", "#ffffff"];
    cols.forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect(0, (i * 32) / 5, 64, 32 / 5 + 1);
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const urus = [
    [3.6, 0, 0],
    [-3.6, 0, 0],
    [0, 0, 3.6],
    [0, 0, -3.6],
  ] as const;

  return (
    <group>
      {/* Jagati platform and stairs */}
      <mesh position={[0, 0.75, -3]} receiveShadow castShadow material={sand}>
        <boxGeometry args={[24, 1.5, 22]} />
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[0, 0.15 + i * 0.3, 10.4 - i * 0.5]} material={sand} receiveShadow>
          <boxGeometry args={[6, 0.3, 0.5]} />
        </mesh>
      ))}
      {/* Garbhagriha with the shikhar above */}
      <group position={[0, 1.5, -5]}>
        <mesh position={[0, 2.5, 0]} material={marble} castShadow>
          <boxGeometry args={[8.6, 5, 8.6]} />
        </mesh>
        <mesh position={[0, 5.1, 0]} material={marble}>
          <boxGeometry args={[9.2, 0.35, 9.2]} />
        </mesh>
        <group position={[0, 5.2, 0]}>
          <mesh geometry={tower} material={marble} castShadow />
          {collars.map((c, i) => (
            <mesh key={i} position={[0, c.y, 0]} rotation={[0, Math.PI / 4, 0]} material={marble}>
              <cylinderGeometry args={[c.r, c.r, 0.16, 4]} />
            </mesh>
          ))}
          {urus.map((p, i) => (
            <group key={i} position={p as unknown as [number, number, number]} scale={0.5}>
              <mesh geometry={tower} material={marble} castShadow />
              <mesh position={[0, 17.3, 0]} material={marble}>
                <sphereGeometry args={[0.7, 12, 8]} />
              </mesh>
            </group>
          ))}
          {/* Amalaka, kalash and dhaja */}
          <mesh position={[0, 17.3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]} material={marble}>
            <torusGeometry args={[1.0, 0.45, 10, 24]} />
          </mesh>
          <mesh position={[0, 18.1, 0]}>
            <sphereGeometry args={[0.5, 16, 12]} />
            <meshStandardMaterial color="#d9a441" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, 18.8, 0]}>
            <coneGeometry args={[0.18, 0.8, 12]} />
            <meshStandardMaterial color="#d9a441" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, 20.2, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 4]} />
            <meshStandardMaterial color="#8a6a3a" />
          </mesh>
          <mesh ref={flag} position={[0.95, 21.6, 0]}>
            <planeGeometry args={[1.8, 0.9, 16, 2]} />
            <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
      {/* Mandapa with a stepped (samvarana) roof and front portico */}
      <group position={[0, 1.5, 2.5]}>
        <mesh position={[0, 2, 0]} material={marble} castShadow>
          <boxGeometry args={[10, 4, 6]} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 4.2 + i * 0.5, 0]} material={marble}>
            <boxGeometry args={[9 - i * 2, 0.5, 5.4 - i * 1.1]} />
          </mesh>
        ))}
        <mesh position={[0, 6.4, 0]} material={marble}>
          <sphereGeometry args={[0.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {[-3.8, -1.8, 1.8, 3.8].map((x) => (
          <mesh key={x} position={[x, 2, 3.4]} material={marble} castShadow>
            <cylinderGeometry args={[0.28, 0.34, 4, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 4.15, 3.4]} material={marble}>
          <boxGeometry args={[9.2, 0.35, 1.2]} />
        </mesh>
      </group>
    </group>
  );
}

function ShikharModel() {
  const gltf = useGLTF(asset(media.models.shikhar));
  return (
    <primitive object={gltf.scene} scale={media.models.shikharScale} position={[0, media.models.shikharYOffset, -3]} />
  );
}

function ArrivalVideo() {
  const tex = useVideoTexture(asset(media.videos.arrival), { muted: true, loop: true, start: true, playsInline: true });
  return (
    <mesh position={[0, 16, -30]}>
      <planeGeometry args={[48, 27]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/* ================= Courtyard, walls, khejri trees, dunes ================= */
function Grounds() {
  const floor = useMemo(() => {
    const t = tileTexture("#d8b483", "rgba(120,80,40,0.35)", 8, 16);
    t.repeat.set(16, 16);
    return t;
  }, []);
  useEffect(() => () => floor.dispose(), [floor]);
  const trees = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        return { x: side * (16 + Math.random() * 12), z: -25 + Math.random() * 50, s: 0.8 + Math.random() * 0.6 };
      }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={floor} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[600, 32]} />
        <meshStandardMaterial color="#e0b98a" roughness={1} />
      </mesh>
      {/* Compound wall with a kumkum band */}
      {[
        [0, -34, 70, 0],
        [-34, 0, 70, Math.PI / 2],
        [34, 0, 70, Math.PI / 2],
      ].map(([x, z, len, ry], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
          <mesh position={[0, 1.6, 0]} castShadow>
            <boxGeometry args={[len, 3.2, 0.8]} />
            <meshStandardMaterial color="#e6c79a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.6, 0.41]}>
            <planeGeometry args={[len, 0.4]} />
            <meshStandardMaterial color="#a3192b" />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 20, 0, 34]}>
          <mesh position={[0, 1.6, 0]}>
            <boxGeometry args={[28, 3.2, 0.8]} />
            <meshStandardMaterial color="#e6c79a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.6, 0.41]}>
            <planeGeometry args={[28, 0.4]} />
            <meshStandardMaterial color="#a3192b" />
          </mesh>
        </group>
      ))}
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
          <mesh position={[0, 1.6, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 3.2, 6]} />
            <meshStandardMaterial color="#6b4a2f" />
          </mesh>
          {[
            [0, 3.6, 0, 1.6],
            [1, 3.2, 0.4, 1.1],
            [-0.9, 3.3, -0.3, 1.2],
          ].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]} scale={[1, 0.6, 1]} castShadow>
              <icosahedronGeometry args={[r, 0]} />
              <meshStandardMaterial color="#7d8a4a" flatShading roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Distant dunes */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 150, -12, Math.sin(a) * 150]} scale={[60, 20, 40]}>
            <sphereGeometry args={[1, 16, 8]} />
            <meshStandardMaterial color="#e2b47e" roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ================= Threshold: rangoli, toran bells, doors ================= */
const RANGOLI_Z = 13.5;

type Stroke = { color: string; pts: [number, number][] };
function bakeRangoli(): { pos: Float32Array; col: Float32Array; n: number } {
  const strokes: Stroke[] = [];
  const circle = (r: number, color: string, start = 0, cx = 0, cy = 0) => {
    const pts: [number, number][] = [];
    const n = Math.max(24, Math.floor(r * 60));
    for (let i = 0; i <= n; i++) {
      const a = start + (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    strokes.push({ color, pts });
  };
  const petal = (a: number, r0: number, r1: number, w: number, color: string) => {
    const pts: [number, number][] = [];
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const s = t * 2 * Math.PI; // closed loop
      const along = r0 + (r1 - r0) * (0.5 - Math.cos(s) * 0.5);
      const side = Math.sin(s) * w * Math.sin(Math.PI * (0.5 - Math.cos(s) * 0.5));
      pts.push([Math.cos(a) * along - Math.sin(a) * side, Math.sin(a) * along + Math.cos(a) * side]);
    }
    strokes.push({ color, pts });
  };
  circle(0.18, "#f2c230");
  circle(0.32, "#ffffff");
  for (let i = 0; i < 8; i++) petal((i / 8) * Math.PI * 2, 0.34, 1.1, 0.26, "#c1272d");
  for (let i = 0; i < 8; i++) petal(((i + 0.5) / 8) * Math.PI * 2, 0.5, 0.92, 0.13, "#e8a33d");
  circle(1.22, "#ffffff");
  for (let i = 0; i < 16; i++) petal((i / 16) * Math.PI * 2, 1.26, 1.72, 0.14, i % 2 ? "#2f8a4e" : "#e8732a");
  circle(1.82, "#f2c230");
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    circle(0.06, "#ffffff", 0, Math.cos(a) * 1.98, Math.sin(a) * 1.98);
  }
  const spacing = 0.03;
  const P: number[] = [];
  const Cc: number[] = [];
  const col = new THREE.Color();
  for (const s of strokes) {
    col.set(s.color);
    for (let i = 0; i < s.pts.length - 1; i++) {
      const [x0, y0] = s.pts[i];
      const [x1, y1] = s.pts[i + 1];
      const d = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.round(d / spacing));
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        P.push(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
        Cc.push(col.r, col.g, col.b);
      }
    }
  }
  return { pos: new Float32Array(P), col: new Float32Array(Cc), n: P.length / 2 };
}

function Rangoli() {
  const baked = useMemo(bakeRangoli, []);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const SCALE = 1.45;
  useEffect(() => {
    const m = mesh.current!;
    const mat = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < baked.n; i++) {
      const s = 0.85 + Math.random() * 0.4;
      mat.makeScale(s, s, s).setPosition(baked.pos[i * 2] * SCALE, 0, baked.pos[i * 2 + 1] * SCALE);
      m.setMatrixAt(i, mat);
      c.setRGB(baked.col[i * 3], baked.col[i * 3 + 1], baked.col[i * 3 + 2]);
      m.setColorAt(i, c);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.count = 0;
  }, [baked]);

  useFrame(() => {
    const p = chapterProgress(2);
    const scrollReveal = live.rail < 2 ? 0 : band(p, 0.02, 0.55);
    const reveal = Math.max(scrollReveal, live.rangoliTrace);
    if (mesh.current) mesh.current.count = Math.floor(reveal * baked.n);
  });

  const current = () => Math.max(live.rail < 2 ? 0 : band(chapterProgress(2), 0.02, 0.55), live.rangoliTrace);
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    const cur = current();
    const idx = Math.min(baked.n - 1, Math.floor(cur * baked.n));
    const lx = e.point.x / SCALE;
    const lz = (e.point.z - RANGOLI_Z) / SCALE;
    const d = Math.hypot(lx - baked.pos[idx * 2], lz - baked.pos[idx * 2 + 1]);
    if (d < 0.35 || Math.hypot(lx, lz) < 2.1) {
      // Tracing near the drawing pulls the powder line forward.
      live.rangoliTrace = Math.min(1, cur + (d < 0.35 ? 0.012 : 0.003));
    }
  };
  const onTap = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    live.rangoliTrace = Math.min(1, current() + 0.08);
    tick(0.12);
  };

  return (
    <group position={[0, 0.03, RANGOLI_Z]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, baked.n]} frustumCulled={false}>
        <cylinderGeometry args={[0.028, 0.034, 0.012, 6]} />
        <meshStandardMaterial roughness={1} />
      </instancedMesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} onPointerMove={onMove} onClick={onTap}>
        <circleGeometry args={[3.6, 32]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Bells() {
  const bells = useRef<{ angle: number; vel: number }[]>(Array.from({ length: 7 }, () => ({ angle: 0, vel: 0 })));
  const groups = useRef<(THREE.Group | null)[]>([]);
  useFrame((_, dt) => {
    bells.current.forEach((b, i) => {
      b.vel += -b.angle * 30 * dt - b.vel * 1.6 * dt;
      b.angle += b.vel * dt;
      const g = groups.current[i];
      if (g) g.rotation.x = b.angle;
    });
  });
  const hit = (i: number, strength = 1) => {
    const b = bells.current[i];
    if (Math.abs(b.vel) > 1.5) return;
    b.vel += (live.reduced ? 1.2 : 3) * strength;
    chime(i, 0.35);
  };
  const brass = useMemo(() => MAT.brass(), []);
  return (
    <group position={[0, 1.5 + 4.45, 2.5 + 3.95]}>
      {/* Toran: a rope with paper marigold beads */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 8.6, 6]} />
        <meshStandardMaterial color="#8a4a1a" />
      </mesh>
      {Array.from({ length: 22 }).map((_, i) => (
        <mesh key={i} position={[-4.2 + i * 0.4, -0.12 - Math.sin((i / 21) * Math.PI) * 0.12, 0]}>
          <icosahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color={i % 2 ? "#f29a1f" : "#f2c230"} flatShading />
        </mesh>
      ))}
      {bells.current.map((_, i) => (
        <group
          key={i}
          ref={(g) => {
            groups.current[i] = g;
          }}
          position={[-3 + i, 0, 0.05]}
          onPointerOver={() => hit(i, 0.7)}
          onClick={(e) => {
            e.stopPropagation();
            hit(i, 1);
          }}
        >
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.7]} />
            <meshStandardMaterial color="#5a3a1a" />
          </mesh>
          <mesh position={[0, -0.8, 0]} material={brass}>
            <sphereGeometry args={[0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          </mesh>
          <mesh position={[0, -0.95, 0]} material={brass}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </mesh>
          {/* Larger invisible hit target for touch */}
          <mesh position={[0, -0.7, 0]}>
            <sphereGeometry args={[0.38, 8, 6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Doors() {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const p = live.rail < 2 ? 0 : chapterProgress(2);
    const a = band(p, 0.55, 0.85) * 1.75;
    if (left.current) left.current.rotation.y = a;
    if (right.current) right.current.rotation.y = -a;
    if (glow.current) glow.current.opacity = 0.35 + band(p, 0.55, 0.9) * 0.65;
  });
  const silver = useMemo(() => new THREE.MeshStandardMaterial({ color: "#bfb6a6", metalness: 0.8, roughness: 0.35 }), []);
  const wood = useMemo(() => MAT.wood(), []);
  const W = 1.25;
  const Hh = 3.4;
  const doorZ = 2.5 + 3.02;
  return (
    <group position={[0, 1.5, doorZ]}>
      {/* Warm interior seen through the doorway */}
      <mesh position={[0, Hh / 2, -0.3]}>
        <planeGeometry args={[W * 2, Hh]} />
        <meshBasicMaterial ref={glow} color="#ffcf8a" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, Hh / 2, -0.05]}>
        <boxGeometry args={[W * 2 + 0.6, Hh + 0.4, 0.04]} />
        <meshStandardMaterial color="#e8dccb" transparent opacity={0} />
      </mesh>
      <group ref={left} position={[-W, 0, 0.02]}>
        <mesh position={[W / 2, Hh / 2, 0]} material={wood} castShadow>
          <boxGeometry args={[W, Hh, 0.12]} />
        </mesh>
        {[0.2, 0.5, 0.8].map((f) => (
          <mesh key={f} position={[W / 2, Hh * f, 0.07]} material={silver}>
            <boxGeometry args={[W * 0.8, Hh * 0.22, 0.02]} />
          </mesh>
        ))}
      </group>
      <group ref={right} position={[W, 0, 0.02]}>
        <mesh position={[-W / 2, Hh / 2, 0]} material={wood} castShadow>
          <boxGeometry args={[W, Hh, 0.12]} />
        </mesh>
        {[0.2, 0.5, 0.8].map((f) => (
          <mesh key={f} position={[-W / 2, Hh * f, 0.07]} material={silver}>
            <boxGeometry args={[W * 0.8, Hh * 0.22, 0.02]} />
          </mesh>
        ))}
      </group>
      {/* Two diyas flanking the door */}
      {[-1.9, 1.9].map((x) => (
        <group key={x} position={[x, 0, 0.6]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.08, 0.16, 0.9, 10]} />
            <meshStandardMaterial color="#c9973f" metalness={0.8} roughness={0.3} />
          </mesh>
          <Flame position={[0, 0.95, 0]} scale={1.2} />
        </group>
      ))}
    </group>
  );
}

export function Exterior() {
  return (
    <group>
      <Grounds />
      {media.models.shikhar ? (
        <Suspense fallback={<Shikhar />}>
          <ShikharModel />
        </Suspense>
      ) : (
        <Shikhar />
      )}
      {media.videos.arrival ? (
        <Suspense fallback={null}>
          <ArrivalVideo />
        </Suspense>
      ) : null}
      <Doors />
      <Bells />
      <Rangoli />
    </group>
  );
}
