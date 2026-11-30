"use client";

import { Environment, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { pose, scene } from "./pose";
import { gradeScreen, lockScreen, welcomeScreen } from "./screens";

// Real proportions: 71.5 × 149.6 × 8.25 mm (a 6.3" flagship), scaled so the height is 3 units.
const H = 3;
const W = (H * 71.5) / 149.6;
const D = (H * 8.25) / 149.6;
const R = W * 0.17; // corner radius seen from the front

function rrect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/** Flat rounded-rect with 0..1 UVs (ShapeGeometry's UVs are in shape units). */
function panel(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(rrect(w, h, r), 48);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

type Finish = { back?: string; frame?: string };

export function Phone({ store, back = "#3c4c9c", frame = "#b9bcc6", still = false }: { store: string; still?: boolean } & Finish) {
  const group = useRef<THREE.Group>(null);
  const grade = useRef<THREE.MeshBasicMaterial>(null);
  const welcome = useRef<THREE.MeshBasicMaterial>(null);
  const band = useRef<THREE.Mesh>(null);
  const { size, invalidate } = useThree();
  useEffect(() => {
    scene.kick = invalidate;
  }, [invalidate]);

  const geo = useMemo(() => {
    const bt = 0.028, bs = 0.03;
    const body = new THREE.ExtrudeGeometry(rrect(W - bs * 2, H - bs * 2, R - bs), { depth: D - bt * 2, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments: 8, curveSegments: 40 });
    body.translate(0, 0, -(D - bt * 2) / 2);
    const plateau = new THREE.ExtrudeGeometry(rrect(0.62, 0.62, 0.17), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 4, curveSegments: 24 });
    return { body, glass: panel(W - 0.02, H - 0.02, R - 0.01), screen: panel(W - 0.1, H - 0.1, R - 0.05), back: panel(W - 0.02, H - 0.02, R - 0.01), plateau };
  }, []);

  const tex = useMemo(() => {
    const mk = (c: HTMLCanvasElement) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    };
    return { lock: mk(lockScreen(store)), grade: mk(gradeScreen()), welcome: mk(welcomeScreen(store)) };
  }, [store]);

  // repaint once the web fonts are ready (canvas text can't use a font that hasn't loaded)
  useEffect(() => {
    document.fonts.ready.then(() => {
      tex.lock.image = lockScreen(store);
      tex.grade.image = gradeScreen();
      tex.welcome.image = welcomeScreen(store);
      Object.values(tex).forEach((t) => (t.needsUpdate = true));
    });
  }, [tex, store]);

  useFrame((state, dt) => {
    const g = group.current!;
    const phone = size.width < 768;
    const t = still ? 0 : state.clock.elapsedTime;
    const k = 1 - Math.exp(-dt * 4.5); // frame-rate independent easing
    const tx = phone ? 0 : pose.x, ty = pose.y + (phone ? pose.my : 0) + Math.sin(t * 0.8) * 0.04;
    const ts = pose.s * (phone ? 0.72 : 1);
    g.position.x += (tx - g.position.x) * k;
    g.position.y += (ty - g.position.y) * k;
    g.rotation.x += (pose.rx + Math.sin(t * 0.6) * 0.015 - g.rotation.x) * k;
    g.rotation.y += (pose.ry - g.rotation.y) * k;
    g.rotation.z += (pose.rz + Math.sin(t * 0.5) * 0.012 - g.rotation.z) * k;
    g.scale.setScalar(g.scale.x + (ts - g.scale.x) * k);
    grade.current!.opacity = THREE.MathUtils.clamp(pose.screen, 0, 1);
    welcome.current!.opacity = THREE.MathUtils.clamp(pose.screen - 1, 0, 1);
    const b = band.current!;
    b.position.y = H / 2 - pose.scan * H;
    (b.material as THREE.MeshBasicMaterial).opacity = pose.scanOn * Math.sin(Math.PI * pose.scan);
    // on-demand mode: keep drawing only until the phone has settled on its target pose
    if (Math.abs(pose.ry - g.rotation.y) + Math.abs(tx - g.position.x) + Math.abs(ts - g.scale.x) + Math.abs(ty - g.position.y) > 0.002) invalidate();
  });

  const bz = -D / 2 - 0.0006; // back face depth
  const cam = { x: W / 2 - 0.1 - 0.31, y: H / 2 - 0.1 - 0.31 };

  return (
    <group ref={group} position={[pose.x, 0, 0]} rotation={[pose.rx, pose.ry, pose.rz]}>
      {/* titanium frame */}
      <mesh geometry={geo.body}>
        <meshPhysicalMaterial color={frame} metalness={1} roughness={0.28} clearcoat={0.4} clearcoatRoughness={0.3} />
      </mesh>

      {/* front: black glass, then three stacked screens that cross-fade */}
      <mesh geometry={geo.glass} position-z={D / 2 + 0.0006}>
        <meshPhysicalMaterial color="#030305" roughness={0.06} clearcoat={1} />
      </mesh>
      <mesh geometry={geo.screen} position-z={D / 2 + 0.0012}>
        <meshBasicMaterial map={tex.lock} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.screen} position-z={D / 2 + 0.0016}>
        <meshBasicMaterial ref={grade} map={tex.grade} toneMapped={false} transparent opacity={0} />
      </mesh>
      <mesh geometry={geo.screen} position-z={D / 2 + 0.002}>
        <meshBasicMaterial ref={welcome} map={tex.welcome} toneMapped={false} transparent opacity={0} />
      </mesh>

      {/* back: frosted ultramarine glass */}
      <mesh geometry={geo.back} position-z={bz} rotation-y={Math.PI}>
        <meshPhysicalMaterial color={back} roughness={0.42} metalness={0.1} clearcoat={0.5} clearcoatRoughness={0.5} />
      </mesh>
      {/* camera plateau, lenses, flash */}
      <group position={[cam.x, cam.y, bz]} rotation-y={Math.PI}>
        <mesh geometry={geo.plateau}>
          <meshPhysicalMaterial color={back} roughness={0.12} metalness={0.2} clearcoat={1} />
        </mesh>
        {[
          [0.14, 0.14],
          [0.14, -0.14],
          [-0.15, 0],
        ].map(([x, y], i) => (
          <group key={i} position={[x, y, 0.035]}>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.118, 0.118, 0.045, 48]} />
              <meshPhysicalMaterial color="#2a2d36" metalness={1} roughness={0.22} />
            </mesh>
            <mesh position-z={0.0235}>
              <circleGeometry args={[0.088, 48]} />
              <meshPhysicalMaterial color="#05060d" roughness={0.02} clearcoat={1} iridescence={0.8} iridescenceIOR={1.6} />
            </mesh>
            <mesh position-z={0.024}>
              <ringGeometry args={[0.03, 0.05, 32]} />
              <meshBasicMaterial color="#1d2c80" transparent opacity={0.55} />
            </mesh>
          </group>
        ))}
        <mesh position={[-0.15, 0.2, 0.026]}>
          <circleGeometry args={[0.04, 24]} />
          <meshBasicMaterial color="#fff3d6" toneMapped={false} />
        </mesh>
        <mesh position={[-0.15, -0.2, 0.026]}>
          <circleGeometry args={[0.03, 24]} />
          <meshPhysicalMaterial color="#0a0a10" roughness={0.1} clearcoat={1} />
        </mesh>
      </group>

      {/* side buttons */}
      <RoundedBox args={[0.02, 0.42, 0.06]} radius={0.01} position={[W / 2 + 0.004, 0.62, 0]}>
        <meshPhysicalMaterial color={frame} metalness={1} roughness={0.25} />
      </RoundedBox>
      <RoundedBox args={[0.02, 0.2, 0.06]} radius={0.01} position={[W / 2 + 0.004, -0.42, 0]}>
        <meshPhysicalMaterial color={frame} metalness={1} roughness={0.25} />
      </RoundedBox>
      {[0.95, 0.55, 0.2].map((y, i) => (
        <RoundedBox key={i} args={[0.02, i ? 0.3 : 0.14, 0.06]} radius={0.01} position={[-W / 2 - 0.004, y, 0]}>
          <meshPhysicalMaterial color={frame} metalness={1} roughness={0.25} />
        </RoundedBox>
      ))}

      {/* inspection light band */}
      <mesh ref={band}>
        <boxGeometry args={[W * 1.18, 0.012, D * 2.2]} />
        <meshBasicMaterial color="#a9c1ff" toneMapped={false} transparent opacity={0} />
      </mesh>
    </group>
  );
}

/** Studio light, tinted for the dreamy palette: blue from the left, blush from the right. Rendered once. */
export function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={2.4} color="#9fb4ff" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#ffb6c8" position={[5, -0.5, 1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
      <Lightformer form="circle" intensity={1.5} position={[0, 0, 6]} scale={3} />
      <Lightformer form="rect" intensity={1.2} position={[0, -4, -2]} rotation-x={-Math.PI / 2} scale={[10, 4, 1]} />
    </Environment>
  );
}

export default function PhoneScene({ store, active }: { store: string; active: boolean }) {
  // client-only component (loaded with ssr: false), so window is available here
  const [lite] = useState(() => innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);
  return (
    <Canvas
      frameloop={!active ? "never" : lite ? "demand" : "always"}
      dpr={lite ? [1, 1.25] : [1, 1.75]}
      onCreated={() => requestAnimationFrame(() => requestAnimationFrame(() => dispatchEvent(new Event("scene:ready"))))}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 9], fov: 30 }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <Studio />
      <directionalLight position={[3, 4, 5]} intensity={0.6} />
      <Phone store={store} />
      {!lite && <Sparkles count={70} scale={[10, 6, 4]} size={1.4} speed={0.18} opacity={0.4} color="#e4e9ff" noise={0.6} />}
      {!lite && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.5} luminanceThreshold={0.62} luminanceSmoothing={0.2} radius={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
