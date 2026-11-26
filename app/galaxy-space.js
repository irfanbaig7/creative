"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, MathUtils, SRGBColorSpace, TextureLoader } from "three";

const TAU = Math.PI * 2;
const frames = Array.from({ length: 10 }, (_, index) => index);
const vertex = `
  varying vec2 uvHere;
  void main() {
    uvHere = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const membraneFragment = `
  uniform sampler2D artwork;
  uniform float openness;
  uniform float time;
  uniform vec3 accent;
  varying vec2 uvHere;
  void main() {
    vec2 offset = uvHere - 0.5;
    float radius = length(offset) * 2.0;
    float line = sin(uvHere.y * 105.0 + time * 1.8) * 0.5 + 0.5;
    vec2 warp = vec2(sin(radius * 21.0 - time * 1.55), cos(offset.x * 19.0 + time)) * (0.003 + openness * 0.034);
    vec3 art = texture2D(artwork, vec2(offset.x * 0.76, offset.y) + 0.5 + warp).rgb;
    float aperture = smoothstep(openness - 0.10, openness + 0.065, radius);
    float revealEdge = 1.0 - smoothstep(0.005, 0.12, abs(radius - openness));
    float vignette = 1.0 - smoothstep(0.86, 1.0, radius);
    gl_FragColor = vec4(art * 1.15 + accent * (revealEdge * 0.72 + line * 0.028), aperture * vignette * (1.0 - smoothstep(0.88, 1.09, openness)) * 0.91);
    #include <colorspace_fragment>
  }
`;
const nebulaFragment = `
  uniform vec3 primary;
  uniform vec3 secondary;
  uniform float seed;
  uniform float time;
  varying vec2 uvHere;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(hash(cell), hash(cell+vec2(1,0)), f.x), mix(hash(cell+vec2(0,1)), hash(cell+1.0), f.x), f.y);
  }
  float clouds(vec2 point) {
    float sum = 0.0;
    float amplitude = 0.52;
    for(int i = 0; i < 4; i++) {
      sum += noise(point) * amplitude;
      point = mat2(1.62, 1.18, -1.18, 1.62) * point;
      amplitude *= 0.5;
    }
    return sum;
  }
  void main() {
    vec2 p = uvHere - 0.5;
    p.y += sin(p.x * 5.0 + seed) * 0.13;
    float broad = exp(-length(p * vec2(3.5, 7.0)) * 1.35);
    vec2 warp = vec2(clouds(p * 5.0 + seed), clouds(p * 5.0 - seed));
    float flow = clouds(p * 8.8 + warp * 2.6 + time * 0.017);
    float streak = pow(max(flow - 0.14, 0.0), 1.8) * broad;
    float edge = 1.0 - smoothstep(0.31, 0.5, max(abs(uvHere.x-0.5), abs(uvHere.y-0.5)));
    gl_FragColor = vec4(mix(secondary, primary, smoothstep(0.22, 0.63, flow)), streak * 1.25 * edge);
    #include <colorspace_fragment>
  }
`;

function ImageMembrane({ image, light, scroll }) {
  const map = useLoader(TextureLoader, image);
  const uniforms = useMemo(() => {
    map.colorSpace = SRGBColorSpace;
    return { artwork: { value: map }, openness: { value: -0.2 }, time: { value: 0 }, accent: { value: light } };
  }, [map, light]);
  const surface = useRef(null);

  useFrame(({ clock }) => {
    const p = scroll.current;
    surface.current.visible = p < 0.4;
    uniforms.time.value = clock.elapsedTime;
    uniforms.openness.value = -0.15 + MathUtils.smoothstep(p, 0.09, 0.31) * 1.25;
  });

  return (
    <mesh ref={surface} position={[0, 0, -0.35]}>
      <circleGeometry args={[3.43, 96]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={membraneFragment} transparent depthWrite={false} />
    </mesh>
  );
}

function Stars({ color, seed }) {
  const positions = useMemo(() => {
    let state = seed;
    const sample = () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const points = new Float32Array(1450 * 3);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = (sample() - 0.5) * 100;
      points[i + 1] = (sample() - 0.5) * 68;
      points[i + 2] = sample() * 36 - 108;
      if (i % 9) points[i + 2] = sample() * 110 - 94;
    }
    return points;
  }, [seed]);
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color={color} size={0.19} sizeAttenuation transparent opacity={0.8} blending={AdditiveBlending} depthWrite={false} />
    </points>
  );
}

function Nebula({ theme }) {
  const uniforms = useMemo(() => ({
    primary: { value: new Color(theme.accent) },
    secondary: { value: new Color(theme.secondary) },
    seed: { value: theme.seed * 0.051 },
    time: { value: 0 },
  }), [theme]);
  useFrame(({ clock }) => { uniforms.time.value = clock.elapsedTime; });

  return (
    <>
      <mesh position={[0, 2, -87]} rotation={[0, 0, theme.spin]}>
        <planeGeometry args={[106, 62]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={nebulaFragment} transparent blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[-14, -6, -72]} rotation={[0, 0, -theme.spin * 0.6 - 0.3]}>
        <planeGeometry args={[49, 36]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={nebulaFragment} transparent blending={AdditiveBlending} depthWrite={false} />
      </mesh>
    </>
  );
}

export default function GalaxySpace({ theme, scroll, image }) {
  const gate = useRef(null);
  const specks = useRef(null);
  const light = useMemo(() => new Color(theme.accent).multiplyScalar(2.5), [theme]);
  const secondary = useMemo(() => new Color(theme.secondary).multiplyScalar(1.8), [theme]);

  useFrame(({ clock }) => {
    const p = scroll.current;
    gate.current.rotation.z = clock.elapsedTime * theme.spin * 0.12 + p * theme.spin * 1.4;
    const radius = 1 + MathUtils.smoothstep(p, 0.1, 0.36) * 0.17;
    gate.current.scale.setScalar(radius);
    specks.current.rotation.z = clock.elapsedTime * 0.015 * Math.sign(theme.spin);
  });

  return (
    <>
      <group ref={specks}><Stars color={theme.stars} seed={theme.seed} /></group>
      <Nebula theme={theme} />
      <ImageMembrane image={image} light={light} scroll={scroll} />
      <group ref={gate}>
        {[3.53, 3.79, 4.05].map((radius, i) => (
          <mesh key={radius} rotation={[i * 0.14, i * 0.07, i * 1.3]} position={[0, 0, i * 0.14]}>
            <torusGeometry args={[radius, i === 0 ? 0.097 : 0.038, 8, 128, i === 2 ? TAU * 0.78 : TAU]} />
            <meshBasicMaterial color={i === 1 ? secondary : light} toneMapped={false} />
          </mesh>
        ))}
        {frames.map((index) => (
          <group key={index} rotation={[0, 0, index * TAU / frames.length]}>
            <mesh position={[3.78, 0, 0.11]}>
              <boxGeometry args={[0.55, 0.085, 0.18]} />
              <meshBasicMaterial color={light} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      {frames.map((index) => (
        <group
          key={index}
          position={[Math.sin(index * 0.73) * index * 0.14, Math.cos(index * 0.48) * index * 0.1, -4 - index * 3]}
          rotation={[index * 0.025, index * 0.027, index * theme.spin * 0.38]}
        >
          <mesh>
            <torusGeometry args={[3.25 + index * 0.17, 0.047, 5, theme.sides, TAU * (0.76 + (index % 3) * 0.08)]} />
            <meshBasicMaterial color={index % 3 ? light : secondary} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}
