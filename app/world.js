"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Component, useMemo, useRef } from "react";
import { AdditiveBlending, Color, MathUtils } from "three";

class WebGLBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const vertexShader = `
  varying vec3 normalWorld;
  varying vec3 positionLocal;
  varying vec3 viewDirection;
  uniform float time;
  void main() {
    positionLocal = position;
    normalWorld = normalize(normalMatrix * normal);
    vec3 displaced = position + normal * sin(position.y * 16.0 + time) * 0.025;
    vec4 modelPosition = modelViewMatrix * vec4(displaced, 1.0);
    viewDirection = normalize(-modelPosition.xyz);
    gl_Position = projectionMatrix * modelPosition;
  }
`;

const fragmentShader = `
  varying vec3 normalWorld;
  varying vec3 positionLocal;
  varying vec3 viewDirection;
  uniform vec3 tint;
  uniform float time;
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(normalWorld), viewDirection)), 2.1);
    float lines = pow(0.5 + 0.5 * sin(positionLocal.y * 80.0 + positionLocal.z * 15.0 + time * 1.4), 9.0);
    float reflection = pow(max(dot(normalize(normalWorld), normalize(vec3(-0.7, 0.4, 0.7))), 0.0), 5.0);
    vec3 color = vec3(0.018, 0.023, 0.012) + tint * (rim * 0.8 + lines * 0.16) + vec3(reflection * 0.58);
    gl_FragColor = vec4(color, 1.0);
  }
`;

function Sculpture({ inactive, scroll, energy = 35, color = "#dfff46", lab }) {
  const sculpture = useRef(null);
  const rings = useRef(null);
  const { camera, pointer } = useThree();
  const uniforms = useMemo(() => ({
    time: { value: 0 },
    tint: { value: new Color("#dfff46") },
  }), []);
  const tint = useMemo(() => new Color(color), [color]);

  useFrame((state, delta) => {
    if (inactive || !sculpture.current) return;
    const progress = scroll?.current ?? 0;
    uniforms.time.value += Math.min(delta, 0.034) * (energy / 35);
    uniforms.tint.value.lerp(tint, 0.08);
    sculpture.current.rotation.y = progress * 2 + uniforms.time.value * 0.24;
    sculpture.current.rotation.x = -0.28 + progress * 0.9;
    rings.current.rotation.z = progress * 1.5 + uniforms.time.value * 0.1;
    camera.position.x = MathUtils.lerp(camera.position.x, pointer.x * 0.55 + progress * 0.4, 0.065);
    camera.position.y = MathUtils.lerp(camera.position.y, pointer.y * 0.42, 0.065);
    camera.position.z = MathUtils.lerp(camera.position.z, lab ? 6.5 : 6.7 - progress * 4.3, 0.055);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <Float speed={lab ? energy / 27 : 1.3} rotationIntensity={0.14} floatIntensity={0.18}>
        <mesh ref={sculpture}>
          <torusKnotGeometry args={[1.32, 0.34, 220, 36, 2, 3]} />
          <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
        </mesh>
      </Float>
      <group ref={rings} rotation={[1.06, 0.36, 0]}>
        {[2.25, 2.53, 3.05].map((radius) => (
          <mesh key={radius}>
            <torusGeometry args={[radius, 0.007, 6, 100]} />
            <meshBasicMaterial color={color} transparent opacity={0.33} blending={AdditiveBlending} />
          </mesh>
        ))}
      </group>
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.65} luminanceThreshold={0.32} mipmapBlur />
      </EffectComposer>
    </>
  );
}

export default function World({ active, ...props }) {
  return (
    <WebGLBoundary>
      <Canvas camera={{ position: [0, 0, 6.7], fov: 46 }} dpr={[1, 1.35]} frameloop={active ? "always" : "never"}>
        <Sculpture {...props} inactive={!active} />
      </Canvas>
    </WebGLBoundary>
  );
}
