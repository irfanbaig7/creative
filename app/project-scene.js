"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import { CatmullRomCurve3, Color, DoubleSide, MathUtils, Object3D, Vector3 } from "three";
import GalaxySpace from "./galaxy-space";
import SceneCanvas from "./scene-canvas";

const TAU = Math.PI * 2;
const camera = { fov: 47, near: 0.08, far: 145, position: [1.5, 0.65, 19] };
const destinations = {
  signal: { background: "#120509", accent: "#ff5d29", secondary: "#ffb455", stars: "#ffd3ad", seed: 875, spin: 0.72, sides: 7 },
  form: { background: "#070d1f", accent: "#739cff", secondary: "#d2c5ff", stars: "#b0c7ff", seed: 32, spin: -0.52, sides: 4 },
  soft: { background: "#080921", accent: "#6b86ff", secondary: "#c477ff", stars: "#cbc1ff", seed: 496, spin: 1.1, sides: 42 },
  return: { background: "#0a1308", accent: "#cbf746", secondary: "#7cdcc3", stars: "#edffc6", seed: 73, spin: -0.67, sides: 9 },
  dawn: { background: "#1a1014", accent: "#ffd07b", secondary: "#ef8381", stars: "#ffe4b5", seed: 203, spin: 0.39, sides: 28 },
};
const formAngles = Array.from({ length: 9 }, (_, index) => index - 4);

function Signal({ scroll }) {
  const fragments = useRef(null);
  const ripples = useRef(null);
  const marker = useMemo(() => new Object3D(), []);
  const colors = useMemo(() => ["#ff6929", "#ffb661", "#b92313", "#e8331e", "#ffe1a2"].map((hex) => new Color(hex).multiplyScalar(1.35)), []);
  useFrame(({ clock }) => {
    const p = scroll.current;
    const fracture = MathUtils.smoothstep(p, 0.24, 0.75);
    const regroup = MathUtils.smoothstep(p, 0.78, 1);
    const time = clock.elapsedTime;
    const mesh = fragments.current;
    for (let i = 0; i < mesh.count; i++) {
      const t = i * 2.39996 + p * 2 + time * 0.11;
      const seed = Math.sin(i * 76.73);
      const radius = 2.3 + seed * 0.35 + fracture * (0.8 + Math.sin(i * 3.31)) - regroup * 0.6;
      const height = Math.cos(i * 7.55) * (0.28 + fracture * 2);
      marker.position.set(Math.cos(t) * radius, Math.sin(t) * radius, height);
      marker.rotation.set(fracture * seed * 1.55, fracture * Math.sin(i) * 1.5, t + Math.PI / 2 + seed * (0.14 + fracture));
      marker.scale.set(0.6 + (i % 4) * 0.2, 0.74 + (i % 9) * 0.14 + fracture, 1);
      marker.updateMatrix();
      mesh.setMatrixAt(i, marker.matrix);
      if (!mesh.instanceColor || !mesh.instanceColor.version) mesh.setColorAt(i, colors[i % colors.length]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor && !mesh.instanceColor.version) mesh.instanceColor.needsUpdate = true;
    ripples.current.rotation.set(0.16 + p * 1.2, Math.sin(time * 0.3) * 0.25, -time * 0.12);
    ripples.current.scale.setScalar(0.8 + fracture * 0.4);
  });

  return (
    <>
      <instancedMesh ref={fragments} args={[undefined, undefined, 420]} frustumCulled={false}>
        <boxGeometry args={[0.018, 0.39, 0.024]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <group ref={ripples}>
        {[2.68, 3, 3.56].map((radius, index) => (
          <mesh key={radius} rotation={[0, 0, index * 2.3]}>
            <torusGeometry args={[radius, 0.013, 6, 120, Math.PI * 1.64]} />
            <meshBasicMaterial color={index === 1 ? "#ff6a2b" : "#6b2924"} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Form({ scroll }) {
  const plates = useRef(null);
  useFrame(({ clock }) => {
    const p = scroll.current;
    const fold = MathUtils.smoothstep(p, 0.12, 0.9);
    plates.current.children.forEach((plate, index) => {
      const angle = formAngles[index];
      plate.position.set(angle * (0.2 + fold * 0.44), Math.sin(angle * 0.55) * fold * 0.78, angle * -0.11);
      plate.rotation.set(0.15 + angle * fold * 0.15, (1 - fold) * 0.65 + angle * fold * 0.12, angle * (0.02 + fold * 0.17));
    });
    plates.current.rotation.y = -0.42 + p * 0.81 + Math.sin(clock.elapsedTime * 0.28) * 0.08;
  });

  return (
    <>
      <group ref={plates} position={[0, 0.3, 0]}>
        {formAngles.map((angle) => (
          <group key={angle}>
            <mesh>
              <boxGeometry args={[0.23, 4.6 - Math.abs(angle) * 0.29, 2.04]} />
              <meshStandardMaterial color={angle === 0 ? "#1748f0" : "#b1b5be"} metalness={angle === 0 ? 0.52 : 0.92} roughness={0.24} />
            </mesh>
            <mesh position={[0.122, 0, 0.67]}>
              <boxGeometry args={[0.008, 3.7 - Math.abs(angle) * 0.23, 0.035]} />
              <meshBasicMaterial color={angle === 0 ? "#f0f5ff" : "#4b505f"} />
            </mesh>
          </group>
        ))}
      </group>

    </>
  );
}

function Soft({ scroll }) {
  const cloth = useRef(null);
  useFrame(({ clock }) => {
    const p = scroll.current;
    const time = clock.elapsedTime;
    const openness = Math.sin(p * Math.PI) * 0.9;
    cloth.current.children.forEach((ribbon, layer) => {
      const geometry = ribbon.geometry;
      const vertices = geometry.getAttribute("position");
      for (let i = 0; i < vertices.count; i++) {
        const span = (i % 71) / 70;
        const edge = Math.floor(i / 71) / 10 - 0.5;
        const theta = span * 4.8 + layer * 1.15 + p * 2.65;
        const radius = 1.23 + layer * 0.29 + span * (0.95 + openness) + Math.sin(theta * 1.8 + time * 0.65) * 0.22;
        const flutter = Math.sin(span * TAU * 2 + time * 1.6 + layer) * 0.24;
        vertices.setXYZ(
          i,
          Math.cos(theta) * (radius + edge * (0.77 + openness)),
          (span - 0.5) * (3.7 + openness) + edge * flutter + Math.sin(theta + time * 0.72) * (0.5 + layer * 0.1),
          Math.sin(theta) * (radius + edge * 1.07) + edge * flutter,
        );
      }
      vertices.needsUpdate = true;
      geometry.computeVertexNormals();
    });
  });

  return (
    <>
      <group ref={cloth} rotation={[0.35, -0.48, 0.93]}>
        {["#304dff", "#454aff", "#3d96ff", "#2932e7"].map((color) => (
          <mesh key={color} frustumCulled={false}>
            <planeGeometry args={[1, 1, 70, 10]} />
            <meshStandardMaterial side={DoubleSide} color={color} metalness={0.37} roughness={0.29} emissive={color} emissiveIntensity={0.12} />
          </mesh>
        ))}
      </group>
      <mesh rotation={[1.1, 0.37, -0.2]}>
        <torusGeometry args={[4.23, 0.012, 5, 100, Math.PI * 1.55]} />
        <meshBasicMaterial color="#567be6" transparent opacity={0.5} />
      </mesh>
    </>
  );
}

function StellarCore({ scroll, theme }) {
  const core = useRef(null);
  const halo = useRef(null);
  useFrame(({ clock }) => {
    const p = scroll.current;
    core.current.rotation.set(p * 1.5 + clock.elapsedTime * 0.1, p * 2.8, clock.elapsedTime * 0.18);
    halo.current.rotation.y = p * 1.3 - clock.elapsedTime * 0.075;
    halo.current.scale.setScalar(1 + p * 0.38);
  });

  return (
    <>
      <group ref={core}>
        <mesh>
          <icosahedronGeometry args={[2.35, 2]} />
          <meshStandardMaterial color={theme.accent} metalness={0.92} roughness={0.2} emissive={theme.secondary} emissiveIntensity={0.18} flatShading />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[2.55, 1]} />
          <meshBasicMaterial color={theme.accent} wireframe transparent opacity={0.53} />
        </mesh>
      </group>
      <group ref={halo}>
        {[3.5, 4.2, 5.13, 5.56].map((radius, i) => (
          <mesh key={radius} rotation={[0.8 + i * 0.4, i * 0.32, i * 1.4]}>
            <torusGeometry args={[radius, i === 1 ? 0.07 : 0.025, 7, 100, TAU * (0.91 - i * 0.1)]} />
            <meshBasicMaterial color={i % 2 ? theme.secondary : theme.accent} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function GalaxyCamera({ scroll, studyProgress, theme, route }) {
  const path = useMemo(() => {
    const direction = Math.sign(theme.spin) * (route === "archive" ? -1 : 1);
    const exit = route === "detail" ? 3.45 : 5.8;
    return new CatmullRomCurve3([
      [direction * 2.8, 1, 18],
      [direction * 1.2, 0.36, 8.5],
      [0, 0, -0.6],
      [-0.38, 0.32, -13],
      [direction * 0.62, 0.15, -26],
      [direction * 3.7, 0.8, -36],
      [direction * exit, 2.35, -38.2],
    ].map((position) => new Vector3(...position)));
  }, [route, theme]);
  const eye = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);

  useFrame(({ camera: view, pointer, size }, delta) => {
    const p = scroll.current;
    const orbit = MathUtils.smoothstep(p, 0.54, 0.99);
    studyProgress.current = orbit;
    path.getPoint(p, eye);
    const aspect = size.width / size.height;
    const narrow = 1 - MathUtils.smoothstep(aspect, 0.5, 1.15);
    eye.z += narrow * (1 - MathUtils.smoothstep(p, 0.11, 0.38)) * 3;
    eye.z += narrow * orbit * 4;
    eye.x += pointer.x * 0.22 * (1 - MathUtils.smoothstep(p, 0.12, 0.35));
    target.set(Math.sin(p * Math.PI * 2) * orbit * 0.52, orbit * 0.3, MathUtils.lerp(-4, -49, MathUtils.smoothstep(p, 0.04, 0.76)));
    const amount = 1 - Math.exp(-18 * delta);
    view.position.lerp(eye, amount);
    view.lookAt(target);
    view.rotateZ(-Math.sin(p * Math.PI) * theme.spin * 0.19);
    const fov = 47 + narrow * 10 + Math.sin(p * Math.PI) * 9;
    if (Math.abs(view.fov - fov) > 0.1) {
      view.fov = fov;
      view.updateProjectionMatrix();
    }
  });
  return null;
}

const subjects = { signal: Signal, form: Form, soft: Soft };

export default function ProjectScene({ variant, image, route, scroll, onReady }) {
  const Subject = subjects[variant] || StellarCore;
  const theme = destinations[variant];
  const studyProgress = useRef(0);

  return (
    <SceneCanvas onReady={onReady} camera={camera}>
      <color attach="background" args={[theme.background]} />
      <ambientLight intensity={variant === "form" ? 1.2 : 0.66} />
      <directionalLight position={[-4, 6, 2]} intensity={2.8} color="#f6f4ff" />
      <directionalLight position={[4, -1, -4]} intensity={3.4} color={theme.accent} />
      {variant !== "signal" && (
        <Environment resolution={96}>
          <Lightformer color="#ffffff" intensity={3.3} position={[-6, 3, 0]} rotation={[0, Math.PI / 2, 0]} scale={[3.5, 8, 1]} />
          <Lightformer color={theme.accent} intensity={2.1} position={[1, 3, 5]} scale={[8, 2, 1]} />
        </Environment>
      )}
      <GalaxySpace theme={theme} scroll={scroll} image={image} />
      <group position={[0, 0, -49]} scale={variant === "soft" ? 1.42 : 1.22}>
        <Subject scroll={studyProgress} theme={theme} />
      </group>
      <GalaxyCamera scroll={scroll} studyProgress={studyProgress} theme={theme} route={route} />
      <EffectComposer multisampling={0}><Bloom intensity={0.63} luminanceThreshold={0.82} mipmapBlur /></EffectComposer>
    </SceneCanvas>
  );
}
