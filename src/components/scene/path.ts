import * as THREE from "three";

/**
 * World layout (metres). Each region lives in its own patch of space; a brief
 * light flash bridges the jumps between regions.
 *   Exterior (shikhar, threshold): around the origin, temple door faces +Z.
 *   Hall: z ≈ -200..-240
 *   Courtyard (story, muhurat, celebrations, venue, feast, reply): x ≈ 300..400
 *   Lake at night (blessings, finale): x ≈ -300
 */
export const REGION = {
  hall: new THREE.Vector3(0, 0, -200),
  court: new THREE.Vector3(300, 0, 0),
  lake: new THREE.Vector3(-300, 0, 0),
};

type V3 = [number, number, number];
export type CamKey = { at: number; pos: V3; look: V3; pPos?: V3; pLook?: V3; fov?: number };

const H = (x: number, y: number, z: number): V3 => [x + REGION.hall.x, y + REGION.hall.y, z + REGION.hall.z];
const C = (x: number, y: number, z: number): V3 => [x + REGION.court.x, y, z + REGION.court.z];
const L = (x: number, y: number, z: number): V3 => [x + REGION.lake.x, y, z + REGION.lake.z];

/** Camera keyframes along the rail. Rail -1 = opening sky, chapter i spans [i, i+1]. */
export const CAMERA_KEYS: CamKey[] = [
  // Opening: among the doves above the dawn clouds.
  { at: -1, pos: [0, 92, 70], look: [0, 104, 0], pPos: [0, 92, 78] },
  { at: -0.55, pos: [0, 60, 66], look: [0, 50, 0] },
  // 0. Shikhar arrival
  { at: 0, pos: [0, 7, 44], look: [0, 12, 0], pPos: [0, 6, 52], pLook: [0, 13, 0] },
  { at: 0.85, pos: [0, 6.5, 38], look: [0, 11.5, 0], pPos: [0, 6, 47], pLook: [0, 13, 0] },
  // 1. Ascent: up the tiers, then down to the doorway
  { at: 1.0, pos: [0, 8, 32], look: [0, 13, 0], pPos: [0, 8, 40] },
  { at: 1.35, pos: [9, 17, 20], look: [0, 19, -3], pPos: [11, 17, 26] },
  { at: 1.65, pos: [-7, 27, 15], look: [0, 27, -4], pPos: [-9, 27, 21] },
  { at: 2.0, pos: [0, 9, 28], look: [0, 1, 12], pPos: [0, 10, 31] },
  // 2. Threshold: rangoli on the floor, then through the doors
  { at: 2.3, pos: [0, 8.5, 22], look: [0, 0, 13.5], pPos: [0, 10.5, 23] },
  { at: 2.6, pos: [0, 7.5, 20.5], look: [0, 0, 13.2], pPos: [0, 9.5, 21.5] },
  { at: 2.8, pos: [0, 3.2, 13], look: [0, 2.6, 5], pPos: [0, 3.4, 15] },
  { at: 2.97, pos: [0, 2.6, 7.6], look: [0, 2.4, 0] },
  // 3. Pillar hall → paper invitation → family scrolls
  { at: 3.0, pos: H(0, 2.2, 2), look: H(0, 2.2, -10) },
  { at: 3.45, pos: H(0, 2.4, -14), look: H(0, 2.0, -30) },
  { at: 3.6, pos: H(0, 1.9, -29.3), look: H(0, 1.45, -32.2), pPos: H(0, 2.0, -28.5) },
  { at: 3.76, pos: H(0, 1.9, -29.4), look: H(0, 1.45, -32.2), pPos: H(0, 2.0, -28.6) },
  { at: 3.84, pos: H(0, 2.3, -31.8), look: H(0, 2.3, -35.2), pPos: H(0, 2.2, -31.0), pLook: H(0, 2.05, -35.2) },
  { at: 3.97, pos: H(0, 2.3, -32.0), look: H(0, 2.3, -35.2), pPos: H(0, 2.2, -31.1), pLook: H(0, 2.05, -35.2) },
  // 4. Our Story: sunlit courtyard with frames on a toran
  // (x follows the story timeline; see World.tsx)
  { at: 4.0, pos: C(0, 2.3, 0.5), look: C(0, 2.3, -6), pPos: C(0, 2.2, -0.5), pLook: C(0, 2.0, -6) },
  { at: 4.95, pos: C(0, 2.3, 0.5), look: C(0, 2.3, -6), pPos: C(0, 2.2, -0.5), pLook: C(0, 2.0, -6) },
  // 5. Muhurat: five diyas at golden hour
  { at: 5.0, pos: C(0, 3, -10), look: C(0, 2.2, -24) },
  { at: 5.35, pos: C(0, 2.3, -21.4), look: C(0, 2.2, -25), pPos: C(0, 2.4, -20.2), pLook: C(0, 2.2, -25) },
  { at: 5.95, pos: C(0, 2.3, -21.6), look: C(0, 2.2, -25), pPos: C(0, 2.4, -20.4), pLook: C(0, 2.2, -25) },
  // 6. Celebrations: courtyard at dusk, softly tinted
  { at: 6.05, pos: C(0, 3.5, -22), look: C(0, 6, -50) },
  { at: 6.9, pos: C(0, 3.2, -26), look: C(0, 6, -50) },
  // 7. Venue diorama
  { at: 7.05, pos: C(27.4, 3.6, -33.6), look: C(30.6, 0.9, -40), pPos: C(28.6, 4.4, -33.2), pLook: C(28.6, -0.9, -40) },
  { at: 7.9, pos: C(27.0, 3.4, -34.0), look: C(30.6, 0.9, -40), pPos: C(28.6, 4.3, -33.4), pLook: C(28.6, -0.9, -40) },
  // 8. Feast: overhead thali
  { at: 8.05, pos: C(60, 3.3, -38.2), look: C(60, 0.9, -40), pPos: C(60, 4.4, -39.2), pLook: C(60, 0.9, -40.2) },
  { at: 8.9, pos: C(60, 3.1, -38.4), look: C(60, 0.9, -40), pPos: C(60, 4.4, -39.2), pLook: C(60, 0.9, -40.2) },
  // 9. Your reply: the diya shrine
  { at: 9.05, pos: C(90, 2.3, -31), look: C(90, 2.1, -40) },
  { at: 9.97, pos: C(90, 2.2, -32.5), look: C(90, 2.1, -40) },
  // 10. Blessings over the lake at night
  { at: 10.0, pos: L(0, 4.6, 16), look: L(0, 1.2, -6), pPos: L(0, 5.6, 20) },
  { at: 10.95, pos: L(0, 4.2, 14), look: L(0, 1.2, -6), pPos: L(0, 5.4, 19) },
  // 11. A thousand diyas
  { at: 11.05, pos: L(0, 3.2, 12), look: L(0, 1.0, -2), pPos: L(0, 4, 16) },
  { at: 11.5, pos: L(0, 9, 22), look: L(0, 0, -20), pPos: L(0, 11, 30) },
  { at: 12.0, pos: L(0, 14, 30), look: L(0, 2, -30), pPos: L(0, 17, 40) },
];

export { FLASHES } from "./flashes";

const ease = (t: number) => t * t * (3 - 2 * t);

const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();

export function sampleCamera(rail: number, portrait: boolean, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const keys = CAMERA_KEYS;
  if (rail <= keys[0].at) return pick(keys[0], portrait, outPos, outLook);
  const last = keys[keys.length - 1];
  if (rail >= last.at) return pick(last, portrait, outPos, outLook);
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].at < rail) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = ease((rail - a.at) / (b.at - a.at));
  pick(a, portrait, outPos, outLook);
  pick(b, portrait, tmpA, tmpB);
  outPos.lerp(tmpA, t);
  outLook.lerp(tmpB, t);
}

function pick(k: CamKey, portrait: boolean, pos: THREE.Vector3, look: THREE.Vector3) {
  pos.fromArray(portrait && k.pPos ? k.pPos : k.pos);
  look.fromArray(portrait && k.pLook ? k.pLook : k.look);
}

/* ---------- Daylight ---------- */
type LightKey = { at: number; top: string; bottom: string; sun: string; sunI: number; amb: string; ambI: number; fog: string; fogD: number };

export const LIGHT_KEYS: LightKey[] = [
  { at: -1, top: "#4a6fa8", bottom: "#f8b98a", sun: "#ffc28a", sunI: 2.0, amb: "#ffd9bf", ambI: 0.9, fog: "#f6c9a3", fogD: 0.004 },
  { at: 0, top: "#6a98d6", bottom: "#f9d8b6", sun: "#ffd9a8", sunI: 2.4, amb: "#ffe7cf", ambI: 0.85, fog: "#f3d6bb", fogD: 0.006 },
  { at: 2.5, top: "#77a8e2", bottom: "#f4e2c8", sun: "#fff0d8", sunI: 2.6, amb: "#fff0dd", ambI: 0.85, fog: "#efdcc5", fogD: 0.008 },
  { at: 3.0, top: "#3a2a20", bottom: "#6a4a30", sun: "#ffd7a0", sunI: 2.2, amb: "#f2d2b0", ambI: 0.45, fog: "#2d1f17", fogD: 0.03 },
  { at: 3.95, top: "#3a2a20", bottom: "#6a4a30", sun: "#ffd7a0", sunI: 2.2, amb: "#f2d2b0", ambI: 0.45, fog: "#2d1f17", fogD: 0.03 },
  { at: 4.0, top: "#6fa6e6", bottom: "#f6ead2", sun: "#fff3dd", sunI: 2.8, amb: "#fff1df", ambI: 0.95, fog: "#f3e6d2", fogD: 0.008 },
  { at: 4.9, top: "#78a9e0", bottom: "#f8e3c0", sun: "#ffe6bc", sunI: 2.6, amb: "#ffecd6", ambI: 0.9, fog: "#f3e1c6", fogD: 0.008 },
  { at: 5.3, top: "#d9845e", bottom: "#ffd08a", sun: "#ffb46e", sunI: 2.0, amb: "#ffd2a8", ambI: 0.7, fog: "#f2b98a", fogD: 0.012 },
  { at: 6.1, top: "#2b244f", bottom: "#a65a6c", sun: "#ff9a6a", sunI: 0.7, amb: "#b79ac9", ambI: 0.45, fog: "#4a3150", fogD: 0.016 },
  // The feast is served in daylight (before sunset), so the light warms back up for it.
  { at: 7.92, top: "#2b244f", bottom: "#a65a6c", sun: "#ff9a6a", sunI: 0.7, amb: "#b79ac9", ambI: 0.45, fog: "#4a3150", fogD: 0.016 },
  { at: 8.05, top: "#8fb4dc", bottom: "#ffdcae", sun: "#ffe0b0", sunI: 2.4, amb: "#ffe8cc", ambI: 0.85, fog: "#f0d2ae", fogD: 0.01 },
  { at: 8.92, top: "#8fb4dc", bottom: "#ffdcae", sun: "#ffe0b0", sunI: 2.4, amb: "#ffe8cc", ambI: 0.85, fog: "#f0d2ae", fogD: 0.01 },
  { at: 9.06, top: "#2b244f", bottom: "#8a4a62", sun: "#ff9a6a", sunI: 0.6, amb: "#b79ac9", ambI: 0.42, fog: "#3a2846", fogD: 0.016 },
  { at: 9.9, top: "#1b1838", bottom: "#5c3552", sun: "#ff9a6a", sunI: 0.45, amb: "#9c88c0", ambI: 0.38, fog: "#2b1d38", fogD: 0.018 },
  { at: 10.0, top: "#07102a", bottom: "#24346a", sun: "#b8c6ff", sunI: 1.0, amb: "#8fa0d8", ambI: 0.6, fog: "#101a40", fogD: 0.012 },
  { at: 12, top: "#050a1c", bottom: "#1c2856", sun: "#b8c6ff", sunI: 0.8, amb: "#8090c8", ambI: 0.5, fog: "#0b1230", fogD: 0.008 },
];

const ca = new THREE.Color();
const cb = new THREE.Color();
export type LightState = { top: THREE.Color; bottom: THREE.Color; sun: THREE.Color; sunI: number; amb: THREE.Color; ambI: number; fog: THREE.Color; fogD: number };

export function sampleLight(rail: number, out: LightState) {
  const keys = LIGHT_KEYS;
  let a = keys[0];
  let b = keys[keys.length - 1];
  if (rail <= a.at) b = a;
  else if (rail >= b.at) a = b;
  else
    for (let i = 0; i < keys.length - 1; i++)
      if (rail >= keys[i].at && rail <= keys[i + 1].at) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
  const t = a === b ? 0 : (rail - a.at) / (b.at - a.at);
  const mix = (x: string, y: string, o: THREE.Color) => o.copy(ca.set(x)).lerp(cb.set(y), t);
  mix(a.top, b.top, out.top);
  mix(a.bottom, b.bottom, out.bottom);
  mix(a.sun, b.sun, out.sun);
  mix(a.amb, b.amb, out.amb);
  mix(a.fog, b.fog, out.fog);
  out.sunI = a.sunI + (b.sunI - a.sunI) * t;
  out.ambI = a.ambI + (b.ambI - a.ambI) * t;
  out.fogD = a.fogD + (b.fogD - a.fogD) * t;
}
