"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, Color, DoubleSide, MathUtils, Object3D, Vector3 } from "three";
import SceneCanvas from "./scene-canvas";
import { flightPath } from "./flight-path";

const TAU = Math.PI * 2;
const camera = { fov: 48, near: 0.08, far: 160, position: flightPath[0].eye };
const rings = Array.from({ length: 15 }, (_, index) => index);
const accent = new Color("#d9ff42").multiplyScalar(2.7);
const portalLight = new Color("#c9ff4a").multiplyScalar(3.5);
const tunnelLight = new Color("#71d5ff").multiplyScalar(2.2);

function portalGeometry(offset) {
  const along = 192;
  const across = 12;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= along; i++) {
    const t = TAU * i / along;
    const twist = t * 3 + offset;
    for (let j = 0; j <= across; j++) {
      const edge = j / across * 2 - 1;
      const radius = 4 + 0.36 * Math.cos(twist) + edge * (0.82 + 0.14 * Math.sin(t * 2)) * Math.cos(twist);
      positions.push(
        Math.cos(t) * radius,
        Math.sin(t) * radius,
        0.95 * Math.sin(twist) + edge * Math.sin(twist) + 0.035 * Math.cos(j * Math.PI),
      );
      if (i < along && j < across) {
        const a = i * (across + 1) + j;
        const b = a + across + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Aperture({ scroll, daylight = false }) {
  const object = useRef(null);
  const shutter = useRef(null);
  const spokes = useRef(null);
  const ribbons = useMemo(() => [0, TAU / 3, TAU * 2 / 3].map(portalGeometry), []);
  const marker = useMemo(() => new Object3D(), []);

  useFrame(({ clock }) => {
    const p = scroll.current;
    const time = clock.elapsedTime;
    object.current.rotation.z = time * 0.055 + p * 0.88;
    object.current.rotation.y = -0.22 * (1 - MathUtils.smoothstep(p, 0.14, 0.39));
    const open = MathUtils.smoothstep(p, 0.13, 0.42);
    for (let i = 0; i < 12; i++) {
      const angle = i * TAU / 12;
      const radius = 2.05 + 2.4 * open;
      marker.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -0.18);
      marker.rotation.set(0, 0, angle + 0.4 + open * 0.28);
      marker.updateMatrix();
      shutter.current.setMatrixAt(i, marker.matrix);
    }
    shutter.current.instanceMatrix.needsUpdate = true;
    if (spokes.current) spokes.current.rotation.z = -time * 0.028;
  });

  return (
    <group ref={object}>
      {ribbons.map((geometry, index) => (
        <mesh key={index} geometry={geometry} castShadow={daylight}>
          <meshStandardMaterial color={daylight ? "#f4f0e5" : index === 1 ? "#82937a" : "#b8c5b1"} metalness={daylight ? 0.47 : 0.87} roughness={daylight ? 0.31 : 0.24} side={DoubleSide} />
        </mesh>
      ))}
      <instancedMesh ref={shutter} args={[undefined, undefined, 12]} frustumCulled={false}>
        <boxGeometry args={[2.65, 0.37, 0.23]} />
        <meshStandardMaterial color="#80886b" metalness={0.8} roughness={0.27} emissive="#4f6018" emissiveIntensity={0.25} />
      </instancedMesh>
      {!daylight && <group ref={spokes}>
        {[2.55, 4.98, 5.39].map((radius, index) => (
          <mesh key={radius} position={[0, 0, index === 0 ? -1.25 : 0]}>
            <torusGeometry args={[radius, index === 0 ? 0.035 : 0.016, 8, 160]} />
            <meshBasicMaterial color={index === 0 ? portalLight : "#6e832a"} toneMapped={false} />
          </mesh>
        ))}
        <mesh rotation={[0.32, 0.19, 0]}>
          <torusGeometry args={[5.3, 0.032, 8, 150, Math.PI * 1.34]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>
      </group>}
    </group>
  );
}

function Particles() {
  const dust = useMemo(() => {
    const array = new Float32Array(780 * 3);
    let seed = 952;
    const random = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < array.length; i += 3) {
      array[i] = (random() - 0.5) * 32;
      array[i + 1] = (random() - 0.44) * 22;
      array[i + 2] = 21 - random() * 118;
    }
    return array;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dust, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#d9fc9c" size={0.072} transparent opacity={0.6} depthWrite={false} />
    </points>
  );
}

function Tunnel() {
  const corridor = useRef(null);
  useFrame(({ clock }) => { corridor.current.rotation.z = Math.sin(clock.elapsedTime * 0.3) * 0.07; });

  return (
    <group ref={corridor}>
      {rings.map((index) => {
        const depth = -3.8 - index * 2.85;
        const radius = 3.45 + index * 0.065 + 0.26 * Math.sin(index);
        return (
          <group key={index} position={[0, 0, depth]} rotation={[0, 0, index * 0.16]}>
            <mesh>
              <torusGeometry args={[radius, 0.12, 7, 6]} />
              <meshStandardMaterial color={index < 6 ? "#384132" : "#163743"} metalness={0.76} roughness={0.33} />
            </mesh>
            <mesh rotation={[0, 0, index * 0.15]}>
              <torusGeometry args={[radius - 0.1, 0.026, 5, 42, Math.PI * (0.69 + (index % 3) * 0.4)]} />
              <meshBasicMaterial color={index < 6 ? portalLight : tunnelLight} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <group key={index} rotation={[0, 0, index * TAU / 6]}>
          <mesh position={[4.12, 0, -22.5]}>
            <boxGeometry args={[0.027, 0.027, 38]} />
            <meshBasicMaterial color={index % 2 ? "#3c8daa" : "#4e6d37"} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Chamber({ scroll }) {
  const core = useRef(null);
  const satellites = useRef(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    core.current.rotation.set(t * 0.16, t * 0.24 + scroll.current * 2, 0.25);
    satellites.current.rotation.y = t * 0.17;
  });

  return (
    <group position={[0, 0.4, -71]}>
      <pointLight color="#72daff" intensity={370} distance={29} position={[1.6, 2.4, 5]} />
      <pointLight color="#e1ff7c" intensity={250} distance={25} position={[-4, 0.4, -3]} />
      <mesh ref={core}>
        <torusKnotGeometry args={[2.6, 0.72, 180, 26, 2, 3]} />
        <meshStandardMaterial color="#a0d4dc" metalness={0.85} roughness={0.23} />
      </mesh>
      <group ref={satellites}>
        {[-1, 0, 1].map((index) => (
          <mesh key={index} rotation={[Math.PI / 2, index * 0.65, 0]} position={[0, index * 0.75, 0]}>
            <torusGeometry args={[6.2 + index * 0.38, 0.034, 6, 96, TAU * 0.81]} />
            <meshBasicMaterial color={index === 1 ? accent : tunnelLight} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <gridHelper args={[108, 48, "#3a6872", "#26373b"]} position={[0, -4.45, 0]} />
      {[-1, 1].map((side) => (
        <group key={side} position={[12 * side, -4, -12]}>
          {rings.slice(0, 8).map((index) => (
            <mesh key={index} position={[0, 2.5, index * 3.2]}>
              <boxGeometry args={[0.065, 5.7 - Math.sin(index) * 1.8, 0.065]} />
              <meshBasicMaterial color={index % 2 ? "#3d7684" : "#a1e8fe"} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function CameraRig({ scroll }) {
  const eye = useMemo(() => new Vector3(), []);
  const aim = useMemo(() => new Vector3(), []);
  const nextPoint = useMemo(() => new Vector3(), []);

  useFrame(({ camera: view, size, pointer }, delta) => {
    const progress = scroll.current;
    const index = flightPath.findIndex((keyframe) => keyframe.at > progress);
    const next = flightPath[index < 0 ? flightPath.length - 1 : index];
    const previous = flightPath[index < 0 ? flightPath.length - 2 : Math.max(0, index - 1)];
    const t = (progress - previous.at) / (next.at - previous.at);
    const narrow = 1 - MathUtils.smoothstep(size.width / size.height, 0.56, 1.28);
    const opening = 1 - MathUtils.smoothstep(progress, 0.06, 0.32);
    const lookAhead = 1 - MathUtils.smoothstep(progress, 0.24, 0.39);
    const amount = 1 - Math.exp(-12 * delta);

    eye.set(...previous.eye).lerp(nextPoint.fromArray(next.eye), t);
    aim.set(...previous.target).lerp(nextPoint.fromArray(next.target), t);
    eye.x += pointer.x * 0.24 * lookAhead;
    eye.z += narrow * opening * 4;
    aim.x += 5.2 * narrow * opening;
    aim.y += 3.1 * narrow * opening + pointer.y * 0.13 * lookAhead;

    view.position.lerp(eye, amount);
    view.lookAt(aim);
    view.rotateZ(MathUtils.lerp(previous.bank, next.bank, t));
    const fov = 48 + narrow * 13 + Math.sin(progress * Math.PI) * 6;
    if (Math.abs(view.fov - fov) > 0.1) {
      view.fov = fov;
      view.updateProjectionMatrix();
    }
  });
  return null;
}

export default function FlightScene({ scroll, onReady }) {
  return (
    <SceneCanvas onReady={onReady} camera={camera}>
      <color attach="background" args={["#070b09"]} />
      <fogExp2 attach="fog" args={["#090f10", 0.026]} />
      <ambientLight intensity={0.44} />
      <pointLight color="#dfff61" position={[0, 2, -2.7]} intensity={190} distance={20} />
      <pointLight color="#c0e7ff" position={[6, 5, 7]} intensity={105} distance={28} />
      <Environment resolution={128} background={false}>
        <Lightformer intensity={3.7} color="#eaf3ff" position={[0, 5, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 2, 1]} />
        <Lightformer intensity={2.8} color="#a1ff52" position={[2, -2, -4]} scale={[7, 1.8, 1]} />
        <Lightformer intensity={4.2} color="#e2ecff" position={[-8, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[2, 10, 1]} />
        <Lightformer intensity={2.9} color="#79dcff" position={[7, 0, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[3, 9, 1]} />
      </Environment>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5.15, 3]}>
        <planeGeometry args={[80, 47]} />
        <meshStandardMaterial color="#222820" metalness={0.62} roughness={0.33} />
      </mesh>
      <gridHelper args={[44, 32, "#5b633b", "#272e23"]} position={[0, -5.13, 3]} />
      <Aperture scroll={scroll} />
      <Tunnel />
      <Chamber scroll={scroll} />
      <Particles />
      <CameraRig scroll={scroll} />
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.8} luminanceThreshold={0.88} mipmapBlur />
      </EffectComposer>
    </SceneCanvas>
  );
}

function DawnCamera({ scroll }) {
  const aim = useMemo(() => new Vector3(), []);
  useFrame(({ camera: view, size }) => {
    const p = scroll.current;
    const narrow = 1 - MathUtils.smoothstep(size.width / size.height, 0.55, 1.45);
    view.position.set(7 - p * 8, 1.5 + p * 2.4, 25 - p * 6 + narrow * 7);
    aim.set(-7 + narrow * 4 + p * 0.65, 1.35 + narrow * 4, 0);
    view.lookAt(aim);
  });
  return null;
}

const dawnCamera = { ...camera, position: [7, 1.5, 25], far: 220 };

export function DawnScene({ scroll, onReady }) {
  return (
    <SceneCanvas onReady={onReady} camera={dawnCamera} shadows>
      <color attach="background" args={["#f4f1e8"]} />
      <fog attach="fog" args={["#f4f1e8", 25, 102]} />
      <ambientLight intensity={1.05} />
      <directionalLight
        castShadow
        color="#fff0d0"
        intensity={2.2}
        position={[5, 11, -7]}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-normalBias={0.04}
      />
      <Environment resolution={128}>
        <Lightformer intensity={2.95} color="#fffbf0" position={[0, 6, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[16, 10, 1]} />
        <Lightformer intensity={2.5} color="#c6e0ff" position={[7, 2, 5]} scale={[5, 7, 1]} />
        <Lightformer intensity={1.8} color="#c6ed4d" position={[0, -1.5, -4]} scale={[2.4, 2.4, 1]} />
      </Environment>
      <group position={[0, 0.26, 0]} rotation={[0.06, -0.3, 0.08]}>
        <Aperture scroll={scroll} daylight />
      </group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.45, 0]}>
        <planeGeometry args={[170, 170]} />
        <meshStandardMaterial color="#dfdbc9" roughness={0.94} />
      </mesh>
      <DawnCamera scroll={scroll} />
    </SceneCanvas>
  );
}
