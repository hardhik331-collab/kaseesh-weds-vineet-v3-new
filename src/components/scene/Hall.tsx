"use client";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { live, chapterProgress, band, clamp01 } from "@/lib/store";
import { couple } from "@/content/wedding";
import { REGION } from "./path";
import { canvasTexture, tileTexture, Flame } from "./util";

const HALL_LEN = 40;

function Pillar({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.9, 0.4, 0.9]} />
        <meshStandardMaterial color="#efe7da" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.38, 0.42, 0.4, 8]} />
        <meshStandardMaterial color="#f3ece1" roughness={0.4} />
      </mesh>
      {[1.1, 1.9, 2.7, 3.5].map((y, i) => (
        <group key={y}>
          <mesh position={[0, y, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.28, 0.75, i % 2 ? 16 : 8]} />
            <meshStandardMaterial color="#f5efe5" roughness={0.35} />
          </mesh>
          <mesh position={[0, y + 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.29, 0.04, 6, 16]} />
            <meshStandardMaterial color="#e9dfcf" roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Bracket capital */}
      <mesh position={[0, 4.1, 0]}>
        <boxGeometry args={[1.3, 0.25, 0.5]} />
        <meshStandardMaterial color="#efe7da" roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.1, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[1.3, 0.25, 0.5]} />
        <meshStandardMaterial color="#efe7da" roughness={0.4} />
      </mesh>
    </group>
  );
}

function PaperInvitation() {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const tex = useMemo(
    () =>
      canvasTexture(1024, 720, (g) => {
        g.fillStyle = "#f8eedb";
        g.fillRect(0, 0, 1024, 720);
        g.strokeStyle = "#c9973f";
        g.lineWidth = 6;
        g.strokeRect(28, 28, 968, 664);
        g.lineWidth = 2;
        g.strokeRect(44, 44, 936, 632);
        g.fillStyle = "#a3192b";
        g.textAlign = "center";
        g.font = "48px 'Tiro Devanagari Hindi', 'Nirmala UI', serif";
        g.fillText(couple.greeting, 512, 150);
        g.fillStyle = "#5a2a1c";
        g.font = "italic 34px 'Cormorant Garamond', Georgia, serif";
        g.fillText("together with their families", 512, 230);
        g.fillStyle = "#3a1414";
        g.font = "600 104px 'Cormorant Garamond', Georgia, serif";
        g.fillText(`${couple.bride.name} & ${couple.groom.name}`, 512, 370);
        g.fillStyle = "#5a2a1c";
        g.font = "34px 'Cormorant Garamond', Georgia, serif";
        g.fillText("request the joy of your presence", 512, 450);
        g.font = "600 40px 'Cormorant Garamond', Georgia, serif";
        g.fillStyle = "#a3192b";
        g.fillText(`${couple.dateLine} · ${couple.cityLine}`, 512, 540);
        g.fillStyle = "#c9973f";
        for (let i = 0; i < 5; i++) {
          g.beginPath();
          g.arc(412 + i * 50, 610, 6, 0, Math.PI * 2);
          g.fill();
        }
      }),
    [],
  );
  useEffect(() => () => tex.dispose(), [tex]);
  const leftTex = useMemo(() => {
    const t = tex.clone();
    t.repeat.set(0.5, 1);
    t.needsUpdate = true;
    return t;
  }, [tex]);
  const rightTex = useMemo(() => {
    const t = tex.clone();
    t.repeat.set(0.5, 1);
    t.offset.set(0.5, 0);
    t.needsUpdate = true;
    return t;
  }, [tex]);

  useFrame(() => {
    const p = chapterProgress(3);
    const open = band(p, 0.56, 0.7);
    if (left.current) left.current.rotation.y = (1 - open) * (Math.PI * 0.98);
    if (right.current) right.current.rotation.y = 0;
    // Lift away once the families come forward.
    if (root.current) root.current.position.y = 1.5 + band(p, 0.78, 0.86) * -2.2;
  });
  const W = 1.6;
  const H = 1.12;
  return (
    <group ref={root} position={[0, 1.5, -32.2]}>
      <mesh position={[0, -0.75, 0.15]}>
        <boxGeometry args={[2.2, 0.06, 0.8]} />
        <meshStandardMaterial color="#6a3a1e" />
      </mesh>
      <group rotation={[-0.12, 0, 0]}>
        {/* Left leaf hinged at the centre, folded closed over the right leaf */}
        <group ref={left} position={[0, 0, 0.01]}>
          <mesh position={[-W / 4, 0, 0]}>
            <planeGeometry args={[W / 2, H]} />
            <meshStandardMaterial map={leftTex} side={THREE.FrontSide} roughness={0.9} />
          </mesh>
          <mesh position={[-W / 4, 0, -0.002]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[W / 2, H]} />
            <meshStandardMaterial color="#efdcb8" roughness={0.9} />
          </mesh>
        </group>
        <group ref={right}>
          <mesh position={[W / 4, 0, 0]}>
            <planeGeometry args={[W / 2, H]} />
            <meshStandardMaterial map={rightTex} roughness={0.9} />
          </mesh>
        </group>
        <pointLight position={[0, 0.4, 0.8]} intensity={1.5} distance={3} color="#ffd9a0" />
      </group>
    </group>
  );
}

function familyTexture(side: "bride" | "groom") {
  const p = couple[side];
  return canvasTexture(640, 900, (g) => {
    const grad = g.createLinearGradient(0, 0, 640, 900);
    grad.addColorStop(0, "#8a1424");
    grad.addColorStop(1, "#5a0f1a");
    g.fillStyle = grad;
    g.fillRect(0, 0, 640, 900);
    // Bandhej dots
    g.fillStyle = "rgba(255, 220, 160, 0.16)";
    for (let y = 20; y < 900; y += 28)
      for (let x = (y / 28) % 2 ? 14 : 28; x < 640; x += 28) {
        g.beginPath();
        g.arc(x, y, 3, 0, Math.PI * 2);
        g.fill();
      }
    g.strokeStyle = "#e6c37a";
    g.lineWidth = 4;
    g.strokeRect(30, 30, 580, 840);
    g.textAlign = "center";
    g.fillStyle = "#f0d99a";
    g.font = "600 26px 'Cormorant Garamond', Georgia, serif";
    g.fillText(side === "bride" ? "THE BRIDE’S FAMILY" : "THE GROOM’S FAMILY", 320, 130);
    g.fillStyle = "#fff3d6";
    g.font = "600 78px 'Cormorant Garamond', Georgia, serif";
    g.fillText(p.name, 320, 250);
    g.font = "italic 40px 'Cormorant Garamond', Georgia, serif";
    g.fillText(p.fullName.split(" ").slice(1).join(" "), 320, 305);
    g.fillStyle = "#f0d99a";
    g.font = "600 24px 'Cormorant Garamond', Georgia, serif";
    g.fillText(p.relation.toUpperCase(), 320, 410);
    g.fillStyle = "#fff3d6";
    g.font = "34px 'Cormorant Garamond', Georgia, serif";
    const [a, b] = p.parents.split(" & ");
    g.fillText(a + " &", 320, 465);
    g.fillText(b, 320, 510);
    g.fillStyle = "#f0d99a";
    g.font = "600 24px 'Cormorant Garamond', Georgia, serif";
    g.fillText(side === "bride" ? "GRANDDAUGHTER OF" : "GRANDSON OF", 320, 610);
    g.fillStyle = "#fff3d6";
    g.font = "italic 32px 'Cormorant Garamond', Georgia, serif";
    const [c, d] = p.grandparents.split(" & ");
    g.fillText(c + " &", 320, 660);
    g.fillText(d, 320, 702);
  });
}

function FamilyScroll({ side, x, index }: { side: "bride" | "groom"; x: number; index: 0 | 1 }) {
  const tex = useMemo(() => familyTexture(side), [side]);
  useEffect(() => () => tex.dispose(), [tex]);
  const cloth = useRef<THREE.Mesh>(null);
  const roller = useRef<THREE.Group>(null);
  const drag = useRef<{ y: number } | null>(null);
  const { size } = useThree();
  const W = 1.5;
  const H = 2.1;
  useFrame(() => {
    const p = chapterProgress(3);
    const base = band(p, 0.76 + index * 0.03, 0.88);
    const u = clamp01(Math.max(base, live.scrollGesture[index]));
    const h = Math.max(0.001, u * H);
    if (cloth.current) {
      cloth.current.scale.y = h / H;
      cloth.current.position.y = -h / 2;
      const m = cloth.current.material as THREE.MeshStandardMaterial;
      if (m.map) {
        m.map.repeat.set(1, Math.max(0.001, u));
        m.map.offset.set(0, 1 - u);
      }
    }
    if (roller.current) roller.current.position.y = -h;
  });
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    drag.current = { y: e.clientY };
    (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    const dy = e.clientY - drag.current.y;
    if (dy > 0) {
      live.scrollGesture[index] = clamp01(live.scrollGesture[index] + dy / (size.height * 0.5));
      drag.current.y = e.clientY;
    }
  };
  const onUp = () => (drag.current = null);
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    live.scrollGesture[index] = clamp01(Math.max(live.scrollGesture[index], band(chapterProgress(3), 0.76, 0.88)) + 0.25);
  };
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 0.85, roughness: 0.3 }), []);
  // On a narrow portrait screen the scrolls hang one above the other.
  const portrait = size.width / size.height < 0.9;
  const pos: [number, number, number] = portrait ? [0, index === 0 ? 4.15 : 2.2, -35.2] : [x, 3.35, -35.2];
  return (
    <group position={pos} scale={portrait ? 0.85 : 1}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={gold}>
        <cylinderGeometry args={[0.06, 0.06, W + 0.3, 12]} />
      </mesh>
      <mesh ref={cloth} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} onClick={onClick}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={tex} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <group ref={roller}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={gold}>
          <cylinderGeometry args={[0.08, 0.08, W + 0.3, 12]} />
        </mesh>
      </group>
      {/* Always-present touch target so a closed scroll can still be tapped */}
      <mesh position={[0, -0.4, 0.05]} onClick={onClick} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}>
        <planeGeometry args={[W, 1]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function Hall() {
  const floor = useMemo(() => {
    const t = tileTexture("#ece4d6", "rgba(140,120,90,0.35)", 4, 10);
    t.repeat.set(4, 16);
    return t;
  }, []);
  useEffect(() => () => floor.dispose(), [floor]);
  const pointerLight = useRef<THREE.PointLight>(null);
  const lampRefs = useRef<boolean[]>([]);
  const { camera, pointer } = useThree();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const lamps = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ z: -4 - i * 3.2, lightAt: 0.05 + i * 0.045 })), []);
  const flameGroups = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const p = chapterProgress(3);
    // A warm light that follows the pointer and grazes the carvings.
    if (pointerLight.current) {
      tmp.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(4).add(camera.position);
      pointerLight.current.position.lerp(tmp.sub(REGION.hall), 0.2);
    }
    lamps.forEach((l, i) => {
      const lit = p >= l.lightAt;
      lampRefs.current[i] = lit;
      const g = flameGroups.current[i];
      if (g) g.visible = lit;
    });
  });

  return (
    <group position={REGION.hall.toArray()}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -HALL_LEN / 2 + 4]} receiveShadow>
        <planeGeometry args={[12, HALL_LEN + 10]} />
        <meshStandardMaterial map={floor} roughness={0.35} />
      </mesh>
      {/* Ceiling and side walls with relief panels */}
      <mesh position={[0, 4.4, -HALL_LEN / 2 + 4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, HALL_LEN + 10]} />
        <meshStandardMaterial color="#e9dfcf" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {[-5.6, 5.6].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.2, -HALL_LEN / 2 + 4]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <planeGeometry args={[HALL_LEN + 10, 4.4]} />
            <meshStandardMaterial color="#efe6d8" roughness={0.6} />
          </mesh>
          {Array.from({ length: 11 }).map((_, i) => (
            <group key={i} position={[x + (x < 0 ? 0.06 : -0.06), 2.4, -2 - i * 3.4]}>
              <mesh>
                <boxGeometry args={[0.1, 1.4, 1.6]} />
                <meshStandardMaterial color="#e7dac6" roughness={0.5} />
              </mesh>
              <mesh position={[x < 0 ? 0.06 : -0.06, 0, 0]}>
                <torusKnotGeometry args={[0.32, 0.06, 48, 6, 2, 5]} />
                <meshStandardMaterial color="#efe5d4" roughness={0.45} />
              </mesh>
            </group>
          ))}
          {/* Slanting window light */}
          <mesh position={[x * 0.55, 2.2, -12]} rotation={[0, 0, x < 0 ? -0.6 : 0.6]}>
            <planeGeometry args={[1.2, 8]} />
            <meshBasicMaterial color="#fff0c8" transparent opacity={0.08} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <group key={i}>
          <Pillar position={[-2.6, 0, -2 - i * 3.4]} />
          <Pillar position={[2.6, 0, -2 - i * 3.4]} />
        </group>
      ))}
      {/* Shallow lamp pools along the aisle */}
      {lamps.map((l, i) => (
        <group key={i} position={[i % 2 ? 1.5 : -1.5, 0.05, l.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.35, 20]} />
            <meshStandardMaterial color="#6d8aa0" roughness={0.1} metalness={0.3} />
          </mesh>
          <group
            ref={(g) => {
              flameGroups.current[i] = g;
            }}
            visible={false}
          >
            <Flame position={[0, 0.02, 0]} scale={1.3} />
            {i % 2 === 0 && <pointLight position={[0, 0.4, 0]} intensity={2} distance={5} color="#ffb860" />}
          </group>
        </group>
      ))}
      {/* Back wall shrine niche */}
      <mesh position={[0, 2.2, -37.5]}>
        <planeGeometry args={[11, 4.4]} />
        <meshStandardMaterial color="#e3d5bf" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.4, -37.4]}>
        <planeGeometry args={[2.6, 3.4]} />
        <meshStandardMaterial color="#3a2414" roughness={0.9} />
      </mesh>
      <pointLight ref={pointerLight} intensity={10} distance={8} color="#ffc27a" />
      <PaperInvitation />
      <FamilyScroll side="groom" x={-1.05} index={0} />
      <FamilyScroll side="bride" x={1.05} index={1} />
    </group>
  );
}
