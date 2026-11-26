"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, Asterisk, Crosshair, Menu, RotateCcw, X } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters, projects } from "./content";
import GalaxyJourney from "./galaxy-journey";

const World = dynamic(() => import("./world"), { ssr: false });
const FlightScene = dynamic(() => import("./flight-scene"), { ssr: false });
const colors = [
  ["Citron", "#dfff46"],
  ["Infrared", "#ff623e"],
  ["Ultraviolet", "#8a86ff"],
];

const closingArt = { image: "/art/hero.webp", alt: "An acid-green aperture surrounded by dark chrome", title: "Return Signal", variant: "return" };
const dawnArt = { image: "/art/daybreak.webp", alt: "A pale ribbon sculpture in daylight", title: "Daybreak", variant: "dawn" };

const stills = [
  { name: "Residual Signal", variant: "signal", image: projects[0].image, alt: projects[0].alt, position: "62% 34%", note: "The ring at its point of fracture." },
  { name: "The Blue Plane", variant: "form", image: projects[1].image, alt: projects[1].alt, position: "60% 56%", note: "A blue insert seen through the crease." },
  { name: "Current", variant: "soft", image: projects[2].image, alt: projects[2].alt, position: "46% 60%", note: "A fold held at the edge of the light." },
];

function Label({ children, pulse = false, className = "" }) {
  return <p className={`mono label ${className}`}><span className={pulse ? "pulse-dot" : "label-dash"} />{children}</p>;
}

function Index({ current, progress }) {
  const dialog = useRef(null);

  function jump(event, id) {
    event.preventDefault();
    dialog.current.close();
    window.history.pushState(null, "", `#${id}`);
    const target = document.getElementById(id);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <>
      <header className={`site-bar ${current > 0 ? "site-bar-compact" : ""}`}>
        <a href="#opening" className="wordmark" aria-label="Irfan, back to opening">
          <span className="brand-mark"><Asterisk size={25} strokeWidth={2.1} /></span>
          <span>IRFAN</span>
        </a>
        <div className="bar-center mono"><span className="status-dot" /> <span>{current === 0 ? "INDEPENDENT CREATIVE PORTFOLIO" : `${String(current + 1).padStart(2, "0")} / ${chapters[current][1]}`}</span></div>
        <div className="bar-actions">
          <a className="bar-contact mono" href="#contact">Contact <ArrowUpRight size={14} /></a>
          <button className="index-button mono" onClick={() => dialog.current.showModal()} aria-haspopup="dialog">Index <Menu size={16} /></button>
        </div>
        <div className="journey-progress" aria-hidden="true"><span ref={progress} /></div>
      </header>
      <dialog className="index-dialog" ref={dialog} aria-labelledby="index-heading" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <div className="index-inner">
          <div className="index-heading"><h2 id="index-heading">Chapters</h2><button type="button" className="icon-button" aria-label="Close chapter index" onClick={() => dialog.current.close()}><X size={23} /></button></div>
          <nav aria-label="Chapter index">
            {chapters.map(([id, title], index) => (
              <a key={id} href={`#${id}`} aria-current={current === index ? "location" : undefined} onClick={(event) => jump(event, id)}>
                <span className="mono">{String(index + 1).padStart(2, "0")}</span><span>{title}</span><ArrowDownRight size={19} />
              </a>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}

function Hero({ current }) {
  return (
    <section id="opening" className="hero" tabIndex={-1} data-chapter>
      <div className="hero-wash" />
      <div className="hero-frame" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="hero-reticle" aria-hidden="true"><Crosshair size={23} strokeWidth={1} /></div>
      <div className="hero-content shell">
        <Label pulse>IRFAN BAIG / CREATIVE PORTFOLIO</Label>
        <h1>BEYOND<br />THE FRAME<span>.</span></h1>
        <p className="hero-copy">An exploration of motion, material<br className="sm:block hidden" /> and imagined worlds.</p>
        <a href="#threshold" className="enter-link mono">ENTER THE EXPERIENCE <ArrowDownRight size={17} /></a>
      </div>
      <div className="hero-floor shell mono">
        <a href="#threshold" className="scroll-cue"><span className="scroll-circle"><ArrowDown size={17} /></span> SCROLL TO EXPLORE</a>
        <span className="hero-floor-center">ART DIRECTION <b>·</b> MOTION <b>·</b> DIGITAL</span>
        <span className="hero-count"><span>{String(current + 1).padStart(2, "0")}</span> / {chapters.length}</span>
      </div>
    </section>
  );
}

function useVisibleWorld(ref, reduced) {
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (reduced || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setLoaded(true);
    }, { rootMargin: "100px 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, reduced]);

  return { visible: visible && !reduced, loaded: loaded && !reduced };
}

function IntroSequence({ current, reduced, scroll }) {
  const sequence = useRef(null);
  const { visible } = useVisibleWorld(sequence, reduced);
  const [ready, setReady] = useState(false);
  const live = visible && ready;

  return (
    <div className="intro-sequence" ref={sequence} data-live={live}>
      <div className="intro-visual" aria-hidden="true">
        <div className="intro-fallback">
          <Image src="/art/hero.webp" alt="" fill sizes="100vw" />
        </div>
        {visible && <div className="intro-canvas"><FlightScene scroll={scroll} onReady={setReady} /></div>}
      </div>
      <Hero current={current} />
      <section id="threshold" className="threshold" tabIndex={-1} data-chapter>
        <div className="threshold-stage">
          <div className="threshold-inner shell">
            <div className="threshold-intro">
              <Label pulse={live}>THE THRESHOLD</Label>
              <h2>Enter<br />the aperture.</h2>
            </div>
            <div className="threshold-passage mono">02 / IN TRANSIT</div>
            <div className="threshold-end">
              <Label pulse={live}>03 / INNER CHAMBER</Label>
              <p>There’s another<br />world inside.</p>
            </div>
            <div className="threshold-caption mono">
              <span>{live ? "REAL-TIME 3D" : "THE THRESHOLD"}</span>
              <span>{live ? "SCROLL TO FLY" : "DEPTH & PERSPECTIVE"}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Perspective() {
  return (
    <section id="perspective" className="perspective section-grid" tabIndex={-1} data-chapter>
      <div className="shell perspective-inner">
        <Label>A WAY OF SEEING</Label>
        <h2 data-rise>I like images<br />that <em>change</em><br />as you look.</h2>
        <div className="perspective-foot" data-rise>
          <Asterisk aria-hidden="true" size={52} strokeWidth={1} />
          <p>I’m Irfan Baig. I use light, texture, and motion to explore how an image can change the way a space feels. These are three concept studies in making that happen.</p>
          <a className="text-link mono" href="#signal">Explore the work <ArrowDownRight size={17} /></a>
        </div>
      </div>
    </section>
  );
}

function Project({ project, reduced }) {
  return (
    <section id={project.id} className={`project project-${project.id}`} tabIndex={-1} data-chapter>
      <div className="shell project-heading" data-rise>
        <Label>SELECTED WORK / {project.number}</Label>
        <h2>{project.title}</h2>
        <p>{project.summary}</p>
      </div>
      <div className="shell project-flight">
        <GalaxyJourney image={project.image} alt={project.alt} title={project.title} variant={project.id} reduced={reduced} caption={project.type} />
      </div>
      <div className="project-notes shell">
        <div data-rise><h3 className="mono">The idea</h3><p>{project.idea}</p></div>
        <div data-rise><h3 className="mono">In the frame</h3><p>{project.detail}</p></div>
      </div>
    </section>
  );
}

function Frequency() {
  return (
    <section id="frequency" className="frequency" tabIndex={-1} data-chapter>
      <div className="shell interlude-content">
        <Label>FREQUENCY STUDIES</Label>
        <h2 data-rise>Even noise<br />has a rhythm.</h2>
        <div className="waveform" aria-hidden="true">
          {Array.from({ length: 96 }, (_, i) => {
            const envelope = Math.sin(i / 95 * Math.PI);
            const wave = Math.sin(i * 0.38) ** 2 * 0.58 + Math.cos(i * 0.76) ** 2 * 0.36;
            return <i key={i} style={{ "--height": `${10 + (14 + wave * 82) * envelope}%`, "--delay": `${-(i % 13) * 0.12}s` }} />;
          })}
        </div>
        <div className="interlude-footer mono"><span>01 / CARRIER WAVE</span><span>02 / INTERFERENCE</span><span>03 / DECAY</span></div>
      </div>
    </section>
  );
}

function Material({ reduced }) {
  return (
    <section id="material" className="material" tabIndex={-1} data-chapter>
      <div className="shell material-inner">
        <div className="material-copy" data-rise>
          <Label>MATERIAL NOTES</Label>
          <h2>Follow<br />the fold.</h2>
          <p>The brightest edge gives you a way into the sculpture. Follow it down and the silver makes room for a sliver of blue.</p>
        </div>
        <GalaxyJourney image={projects[1].image} alt={projects[1].alt} title="The Blue Plane" variant="form" route="detail" reduced={reduced} sizes="(max-width: 700px) 90vw, 54vw" />
      </div>
    </section>
  );
}

function Frames({ reduced }) {
  const [selected, setSelected] = useState(0);
  const still = stills[selected];
  return (
    <section id="frames" className="frames" tabIndex={-1} data-chapter>
      <div className="shell frames-inner">
        <Label>BETWEEN FRAMES</Label>
        <h2 data-rise>Pick a portal.</h2>
        <div className="frames-grid">
          {stills.map((item, index) => (
            <a href="#frame-portal" className="still" key={item.name} aria-current={selected === index ? "true" : undefined} onClick={() => setSelected(index)}>
              <span className="still-art"><Image src={item.image} alt="" fill style={{ objectPosition: item.position }} sizes="(max-width: 700px) 90vw, 30vw" /></span>
              <span className="still-caption mono"><span>{item.name}</span><span><ArrowDownRight size={17} /></span></span>
            </a>
          ))}
        </div>
        <GalaxyJourney id="frame-portal" image={still.image} alt={still.alt} title={still.name} variant={still.variant} route="detail" reduced={reduced} />
      </div>
    </section>
  );
}

function Lab({ reduced }) {
  const stage = useRef(null);
  const { visible, loaded } = useVisibleWorld(stage, reduced);
  const [color, setColor] = useState(colors[0][1]);
  const [energy, setEnergy] = useState(35);

  return (
    <section id="playground" className="lab section-grid" tabIndex={-1} data-chapter>
      <div className="shell lab-inner">
        <div className="lab-copy" data-rise>
          <Label pulse>INTERACTIVE STUDY</Label>
          <h2>Motion<br />Lab<span>.</span></h2>
          <p>{reduced ? "Change the color and angle of the still frame." : "Change the light and speed of a live 3D sculpture. Move your pointer over it to shift the camera."}</p>
          <div className="lab-controls">
            <fieldset>
              <legend className="mono">Light color</legend>
              <div className="swatches">
                {colors.map(([name, value]) => (
                  <motion.button key={value} type="button" whileTap={{ scale: 0.9 }} style={{ "--swatch": value }} aria-label={name} aria-pressed={color === value} onClick={() => setColor(value)} />
                ))}
              </div>
            </fieldset>
            <label className="energy mono" htmlFor="energy"><span>{reduced ? "Angle" : "Speed"}</span><output htmlFor="energy">{energy}%</output></label>
            <input id="energy" type="range" min="0" max="100" value={energy} onChange={(event) => setEnergy(Number(event.target.value))} />
            <button className="text-link mono" type="button" onClick={() => { setColor(colors[0][1]); setEnergy(35); }}><RotateCcw size={14} /> Reset study</button>
          </div>
        </div>
        <div className="lab-stage" ref={stage} style={{ "--lab-color": color }}>
          <span className="lab-corner lab-corner-top" aria-hidden="true" /><span className="lab-corner lab-corner-bottom" aria-hidden="true" />
          <div className="lab-fallback" style={{ "--energy": energy }} aria-hidden="true" />
          {loaded && <div className="lab-canvas" aria-hidden="true"><World active={visible} color={color} energy={energy} lab /></div>}
          <span className="lab-coordinate mono"><span className="status-dot" /> {reduced ? "STILL FRAME" : "SCULPTURE / VIEWPORT"}</span>
        </div>
      </div>
    </section>
  );
}

function Method() {
  return (
    <section id="method" className="method" tabIndex={-1} data-chapter>
      <div className="shell method-inner">
        <Label>WORKING METHOD</Label>
        <h2 data-rise>How a frame<br />takes shape.</h2>
        <ol>
          {[
            ["Find the tension", "Start with two things that seem out of place together. A heavy shape that floats. A still image that feels fast."],
            ["Work in passes", "Block the camera first. Then use light and texture to guide the eye through the frame."],
            ["Watch it at speed", "Run the sequence from the start and look for the moment that deserves a longer hold."],
          ].map(([title, body], index) => <li key={title} data-rise><span className="mono">0{index + 1}</span><h3>{title}</h3><p>{body}</p></li>)}
        </ol>
      </div>
    </section>
  );
}

function Contact({ reduced }) {
  return (
    <section id="contact" className="contact" tabIndex={-1} data-chapter>
      <div className="shell contact-inner">
        <Label>THE CLOSING FRAME</Label>
        <h2 data-rise>What should<br />we make next<span>?</span></h2>
        <a className="contact-link mono" href="https://github.com/irfanbaig7" target="_blank" rel="noreferrer">Find me on GitHub <ArrowUpRight size={21} /></a>
      </div>
      <div className="shell closing-flight">
        <GalaxyJourney {...closingArt} reduced={reduced} />
        <div className="contact-foot mono"><span>IRFAN BAIG</span><a href="#after">STAY FOR AFTER CREDITS <ArrowDown size={15} /></a></div>
      </div>
    </section>
  );
}

function AfterCredits({ reduced }) {
  const [selected, setSelected] = useState(0);
  const still = stills[selected];

  return (
    <section id="after" className="after" tabIndex={-1} data-chapter>
      <div className="shell after-inner">
        <Label>AFTER CREDITS</Label>
        <h2 data-rise>On the<br />cutting room floor<span>.</span></h2>
        <div className="archive">
          <div className="archive-controls">
            <p className="mono archive-label">THE FRAME ARCHIVE</p>
            {stills.map((item, index) => (
              <button key={item.name} className="archive-button" type="button" aria-pressed={selected === index} onClick={() => {
                setSelected(index);
                const portal = document.getElementById("archive-portal");
                portal.focus({ preventScroll: true });
                portal.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
              }}>
                <span className="mono">0{index + 1}</span><span>{item.name}</span><ArrowDownRight size={18} />
              </button>
            ))}
          </div>
          <div className="archive-preview">
            <GalaxyJourney id="archive-portal" image={still.image} alt={still.alt} title={still.name} variant={still.variant} caption={still.note} route="archive" reduced={reduced} sizes="(max-width: 720px) 90vw, 62vw" />
          </div>
        </div>
        <div className="final-footer mono"><span>IRFAN / BEYOND THE FRAME</span><a href="#daybreak">ONE LAST FRAME <ArrowDown size={16} /></a></div>
      </div>
    </section>
  );
}

function Daybreak({ reduced }) {
  return (
    <section id="daybreak" className="daybreak" tabIndex={-1} data-chapter>
      <div className="shell daybreak-inner">
        <div data-rise>
          <Label>DAYBREAK / EPILOGUE</Label>
          <h2>Same shape.<br />New light.</h2>
        </div>
        <GalaxyJourney {...dawnArt} reduced={reduced} />
        <footer className="daybreak-footer mono"><span>IRFAN BAIG</span><a href="#opening">BACK TO THE OPENING <ArrowUp size={16} /></a></footer>
      </div>
    </section>
  );
}

export default function Portfolio() {
  const page = useRef(null);
  const progress = useRef(null);
  const flightProgress = useRef(0);
  const [current, setCurrent] = useState(0);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const chapterElements = Array.from(page.current.querySelectorAll("[data-chapter]"));
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReduced(preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);

    let frame = 0;
    let previous = -1;
    function update() {
      frame = 0;
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      progress.current.style.transform = `scaleX(${documentHeight > 0 ? window.scrollY / documentHeight : 0})`;
      const index = chapterElements.findLastIndex((chapter) => chapter.getBoundingClientRect().top <= window.innerHeight * 0.43);
      const active = Math.max(index, 0);
      if (active !== previous) {
        previous = active;
        setCurrent(active);
      }
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    update();

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const seek = (trigger) => { flightProgress.current = trigger.progress; };
      gsap.timeline({ scrollTrigger: {
        trigger: ".intro-sequence",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onRefresh: seek,
        onUpdate: seek,
      } })
        .to(".hero-content", { yPercent: -10, autoAlpha: 0, duration: 0.18, ease: "power1.inOut" }, 0.05)
        .to(".threshold-intro", { y: -70, autoAlpha: 0, duration: 0.13 }, 0.37)
        .fromTo(".threshold-passage", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 0.49)
        .to(".threshold-passage", { autoAlpha: 0, duration: 0.08 }, 0.67)
        .fromTo(".threshold-end", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.13 }, 0.76)
        .to({}, { duration: 0.11 }, 0.89);
      ScrollTrigger.create({
        trigger: ".frequency",
        start: "top bottom",
        end: "bottom top",
        toggleClass: "is-playing",
      });
      for (const element of page.current.querySelectorAll("[data-rise]")) {
        gsap.from(element, {
          y: 38, opacity: 0.16, duration: 0.85, ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 93%", once: true },
        });
      }
    }, page);

    return () => {
      media.revert();
      preference.removeEventListener("change", syncPreference);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#perspective">Skip the opening</a>
      <Index current={current} progress={progress} />
      <main ref={page}>
        <IntroSequence current={current} reduced={reduced} scroll={flightProgress} />
        <Perspective />
        <Project project={projects[0]} reduced={reduced} />
        <Frequency />
        <Project project={projects[1]} reduced={reduced} />
        <Material reduced={reduced} />
        <Project project={projects[2]} reduced={reduced} />
        <Frames reduced={reduced} />
        <Lab reduced={reduced} />
        <Method />
        <Contact reduced={reduced} />
        <AfterCredits reduced={reduced} />
        <Daybreak reduced={reduced} />
      </main>
    </MotionConfig>
  );
}
