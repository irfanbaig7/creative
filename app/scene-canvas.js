"use client";

import { Canvas } from "@react-three/fiber";
import { Component, useEffect, useRef } from "react";

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function SceneCanvas({ children, onReady, camera, shadows = false }) {
  const contextListener = useRef(null);

  useEffect(() => () => contextListener.current?.abort(), []);


  return (
    <SceneBoundary onFailure={() => onReady(false)}>
      <Canvas
        aria-hidden="true"
        camera={camera}
        shadows={shadows}
        dpr={[1, 1.25]}
        gl={{ alpha: false, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          contextListener.current?.abort();
          const listener = new AbortController();
          contextListener.current = listener;
          gl.domElement.addEventListener("webglcontextlost", () => onReady(false), { once: true, signal: listener.signal });
          onReady(true);
        }}
      >
        {children}
      </Canvas>
    </SceneBoundary>
  );
}
