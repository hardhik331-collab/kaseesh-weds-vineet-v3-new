"use client";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, useVideoTexture } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Suspense, useMemo, useRef, useState } from "react";
import { live } from "@/lib/store";
import { media } from "@/content/media";
import { asset } from "@/content/wedding";
import { sampleCamera, sampleLight, type LightState } from "./path";
import { Stage } from "./util";
import { Doves, Clouds, Exterior } from "./Exterior";
import { Hall } from "./Hall";
import { Courtyard, frameX } from "./Courtyard";
import { Pavilions } from "./Pavilions";
import { Lake } from "./Lake";

function SkyDome({ state }: { state: LightState }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 bottom; varying vec3 vP;
          void main(){ float h = clamp(vP.y * 1.4 + 0.15, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, pow(h, 0.8)), 1.0); }`,
      }),
    [],
  );
  const ref = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  useFrame(() => {
    mat.uniforms.top.value.copy(state.top);
    mat.uniforms.bottom.value.copy(state.bottom);
    ref.current?.position.copy(camera.position);
  });
  return (
    <mesh ref={ref} material={mat} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  );
}

function OpeningVideo() {
  const tex = useVideoTexture(asset(media.videos.opening), { muted: true, loop: true, start: true, playsInline: true });
  const ref = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  useFrame(() => {
    if (!ref.current) return;
    ref.current.visible = live.rail < -0.2;
    ref.current.position.copy(camera.position).add(new THREE.Vector3(0, 10, -120));
  });
  return (
    <mesh ref={ref}>
      <planeGeometry args={[240, 135]} />
      <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={0.85} fog={false} />
    </mesh>
  );
}

function Rig() {
  const { camera, scene, size } = useThree();
  const light = useMemo<LightState>(
    () => ({
      top: new THREE.Color(),
      bottom: new THREE.Color(),
      sun: new THREE.Color(),
      amb: new THREE.Color(),
      fog: new THREE.Color(),
      sunI: 1,
      ambI: 1,
      fogD: 0.01,
    }),
    [],
  );
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const curLook = useMemo(() => new THREE.Vector3(0, 100, 0), []);
  const sun = useRef<THREE.DirectionalLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  const first = useRef(true);
  useMemo(() => {
    scene.fog = new THREE.FogExp2("#f6c9a3", 0.004);
  }, [scene]);

  useFrame((_, dt) => {
    const rail = live.rail;
    const aspect = size.width / size.height;
    live.aspect = aspect;
    const portrait = aspect < 0.9;
    sampleCamera(rail, portrait, pos, look);
    // Our Story: the camera follows the timeline sideways.
    if (rail >= 4 && rail < 5) {
      const x = frameX(live.storyPosition);
      pos.x += x;
      look.x += x;
    }
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 46 + (0.9 - aspect) * 40 : 45;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const jump = camera.position.distanceTo(pos) > 40;
    const k = first.current || jump ? 1 : 1 - Math.exp(-dt * (live.reduced ? 14 : 5));
    camera.position.lerp(pos, k);
    curLook.lerp(look, k);
    camera.lookAt(curLook);
    first.current = false;

    sampleLight(rail, light);
    if (sun.current) {
      sun.current.color.copy(light.sun);
      sun.current.intensity = light.sunI;
      sun.current.position.copy(camera.position).add(new THREE.Vector3(30, 50, 25));
      sun.current.target.position.copy(camera.position);
      sun.current.target.updateMatrixWorld();
    }
    if (amb.current) {
      amb.current.color.copy(light.amb);
      amb.current.intensity = light.ambI;
    }
    const fog = scene.fog as THREE.FogExp2;
    fog.color.copy(light.fog);
    fog.density = light.fogD;
  });

  return (
    <>
      <SkyDome state={light} />
      <directionalLight ref={sun} intensity={2} />
      <ambientLight ref={amb} intensity={0.8} />
    </>
  );
}

export default function World() {
  const [dpr, setDpr] = useState(1.5);
  const maxDpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1.5;
  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 45, near: 0.1, far: 900, position: [0, 92, 70] }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        // A generated studio environment gives brass and marble soft reflections.
        const pmrem = new THREE.PMREMGenerator(gl);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.45;
        pmrem.dispose();
      }}
    >
      {/* Adapt render resolution only after sustained changes in frame time */}
      <PerformanceMonitor
        bounds={() => [40, 58]}
        flipflops={4}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))}
      />
      <Rig />
      {media.videos.opening ? (
        <Suspense fallback={null}>
          <OpeningVideo />
        </Suspense>
      ) : null}
      <Stage from={-1.2} to={0.7}>
        <Doves />
        <Clouds />
      </Stage>
      <Stage from={-1.2} to={2.99}>
        <Exterior />
      </Stage>
      <Stage from={2.95} to={4.02}>
        <Hall />
      </Stage>
      <Stage from={3.95} to={10.02}>
        <Courtyard />
      </Stage>
      <Stage from={6.9} to={8.1}>
        <Pavilions part="venue" />
      </Stage>
      <Stage from={7.9} to={9.1}>
        <Pavilions part="feast" />
      </Stage>
      <Stage from={8.9} to={10.02}>
        <Pavilions part="shrine" />
      </Stage>
      <Stage from={9.95} to={12.5}>
        <Lake />
      </Stage>
    </Canvas>
  );
}
