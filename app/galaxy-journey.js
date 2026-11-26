"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Crosshair } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const ProjectScene = dynamic(() => import("./project-scene"), { ssr: false });
const phases = ["Portal approach", "Through the gate", "Inside the galaxy"];

export default function GalaxyJourney({ id, image, alt, title, variant, reduced, route, sizes = "90vw", caption }) {
  const track = useRef(null);
  const stage = useRef(null);
  const fill = useRef(null);
  const scroll = useRef(0);
  const [visible, setVisible] = useState(false);
  const [readyVariant, setReadyVariant] = useState(null);
  const [phase, setPhase] = useState(0);
  const onReady = useCallback((ready) => setReadyVariant(ready ? variant : null), [variant]);
  const live = !reduced && visible && readyVariant === variant;

  useEffect(() => {
    if (reduced) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) setReadyVariant(null);
    }, { rootMargin: "100px 0px" });
    observer.observe(track.current);

    gsap.registerPlugin(ScrollTrigger);
    const seek = ({ progress }) => {
      scroll.current = progress;
      fill.current.style.transform = `scaleX(${progress})`;
      setPhase(progress < 0.32 ? 0 : progress < 0.66 ? 1 : 2);
    };
    const trigger = ScrollTrigger.create({
      trigger: track.current,
      start: () => "top top+=" + Number.parseFloat(getComputedStyle(stage.current).top),
      end: () => "+=" + Math.max(1, track.current.offsetHeight - stage.current.offsetHeight),
      onRefresh: seek,
      onUpdate: seek,
    });

    return () => {
      observer.disconnect();
      trigger.kill();
    };
  }, [reduced]);

  return (
    <figure className="galaxy-track" id={id} ref={track} tabIndex={-1}>
      <div className="galaxy-stage" data-live={live} ref={stage}>
        <div className="galaxy-picture">
          <Image src={image} alt={alt} fill sizes={sizes} />
          {!reduced && visible && (
            <div className="galaxy-canvas">
              <ProjectScene key={variant} variant={variant} image={image} route={route} scroll={scroll} onReady={onReady} />
            </div>
          )}
          {live && (
            <div className="galaxy-hud mono" aria-hidden="true">
              <span><span className="status-dot" /> {phases[phase]}</span>
              <span>SCROLL TO FLY</span>
            </div>
          )}
          <div className="galaxy-progress" aria-hidden="true"><span ref={fill} /></div>
        </div>
        <figcaption className="galaxy-caption mono">
          <span>{caption || title}</span><span>{live ? "LIVE 3D" : "ARTWORK"} <Crosshair size={14} /></span>
        </figcaption>
      </div>
    </figure>
  );
}
