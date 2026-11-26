"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, DoubleSide, MathUtils, Object3D } from "three";
import SceneCanvas from "./scene-canvas";

const TAU = Math.PI * 2;
const camera = { fov: 43, near: 0.1, far: 75, position: [0, 1, 13] };
const backgrounds = { signal: "#160708", form: "#dfded7", soft: "#040d28" };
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.8, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#bab9b0" roughness={0.6} />
      </mesh>
      <gridHelper args={[34, 22, "#8b8c88", "#a1a19a"]} position={[0, -2.79, 0]} />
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

function StudyCamera({ scroll, variant }) {
  useFrame(({ camera: view, pointer, size }, delta) => {
    const p = scroll.current;
    const span = Math.min(1, size.width / size.height);
    const turn = (p - 0.5) * (variant === "form" ? 1.36 : 0.78) + pointer.x * 0.12;
    const distance = (variant === "soft" ? 13.6 : 11.6) + (1 - span) * 6 - Math.sin(p * Math.PI * 0.86) * 2.6;
    const follow = 1 - Math.exp(-13 * delta);
    view.position.x = MathUtils.lerp(view.position.x, Math.sin(turn) * distance, follow);
    view.position.y = MathUtils.lerp(view.position.y, 0.38 + p * 2.3 + pointer.y * 0.2, follow);
    view.position.z = MathUtils.lerp(view.position.z, Math.cos(turn) * distance, follow);
    view.lookAt(0, 0, 0);
  });
  return null;
}

const subjects = { signal: Signal, form: Form, soft: Soft };

export default function ProjectScene({ variant, scroll, onReady }) {
  const Subject = subjects[variant];
  return (
    <SceneCanvas onReady={onReady} camera={camera}>
      <color attach="background" args={[backgrounds[variant]]} />
      <fog attach="fog" args={[backgrounds[variant], 15, 37]} />
      <ambientLight intensity={variant === "form" ? 1.3 : 0.52} />
      <directionalLight position={[-4, 6, 2]} intensity={2.7} color={variant === "soft" ? "#a5b9ff" : "#ffffff"} />
      <directionalLight position={[4, -1, -4]} intensity={3.2} color={variant === "soft" ? "#4378ff" : "#ffe9dc"} />
      {variant !== "signal" && (
        <Environment resolution={128}>
          <Lightformer color="#ffffff" intensity={3.3} position={[-6, 3, 0]} rotation={[0, Math.PI / 2, 0]} scale={[3.5, 8, 1]} />
          <Lightformer color="#b5c9ff" intensity={2.1} position={[1, 3, 5]} scale={[8, 2, 1]} />
        </Environment>
      )}
      <Subject scroll={scroll} />
      <StudyCamera scroll={scroll} variant={variant} />
    </SceneCanvas>
  );
}
