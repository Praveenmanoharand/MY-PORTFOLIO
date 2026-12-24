import { useEffect, useRef, useState } from "react";
import "./loader.css";

const ONCE_PER_SESSION = true; // set false to show on every load
const GLYPHS = "#%&01<>/\\{}*+=";

export default function Loader() {
  const [removed, setRemoved] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const embersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const loader = loaderRef.current;
    const word = wordRef.current;
    const count = countRef.current;
    const prog = progRef.current;
    const g = gridRef.current;
    const em = embersRef.current;
    if (!loader || !word || !count || !prog || !g || !em) return;

    const done = () => {
      root.classList.add("loaded");
      if (ONCE_PER_SESSION) { try { sessionStorage.setItem("loaderSeen", "1"); } catch { /* storage unavailable */ } }
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("loader:done"));
      setRemoved(true);
    };

    if (ONCE_PER_SESSION) {
      try {
        if (sessionStorage.getItem("loaderSeen")) {
          done();
          return;
        }
        if (window.location.hash && window.location.hash !== "#top") { done(); return; }
      } catch {
        // ignore storage errors
      }
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    g.innerHTML = "";
    for (let i = 0; i < 7; i++) {
      const l = document.createElement("i");
      l.style.setProperty("--i", String(i));
      g.appendChild(l);
    }

    em.innerHTML = "";
    for (let k = 0; k < 38; k++) {
      const e = document.createElement("i");
      e.style.setProperty("--x", `${Math.random() * 100}%`);
      e.style.setProperty("--s", `${2 + Math.random() * 4}px`);
      e.style.setProperty("--d", `${2.2 + Math.random() * 2.6}s`);
      e.style.setProperty("--dl", `${-Math.random() * 4}s`);
      e.style.setProperty("--dx", `${(Math.random() - 0.5) * 160}px`);
      em.appendChild(e);
    }

    let dead = false;
    let raf = 0;
    const timers: number[] = [];

    const scramble = (target: string, dur: number) => {
      const start = performance.now();
      const step = (now: number) => {
        if (dead) return;
        const p = Math.min((now - start) / dur, 1);
        let out = "";
        for (let i = 0; i < target.length; i++) {
          const settle = (i / target.length) * 0.7 + 0.1;
          out +=
            target[i] === " " || p > settle
              ? target[i]
              : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        word.textContent = out;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const total = reduce ? 500 : 2900;
    const step = total / 4;
    let t0: number | null = null;

    if (!reduce) {
      ["BUILD", "DESIGN", "SHIP"].forEach((w, i) => {
        timers.push(window.setTimeout(() => scramble(w, step * 0.7), i * step));
      });
      timers.push(
        window.setTimeout(() => scramble("PRAVEEN", step * 0.8), 3 * step)
      );
    }

    const finish = () => {
      if (dead) return;
      word.textContent = "PRAVEEN";
      count.classList.add("full");
      if (!reduce) word.classList.add("hit");
      timers.push(
        window.setTimeout(() => {
          if (dead) return;
          loader.classList.add("fade");
          timers.push(
            window.setTimeout(() => {
              if (!dead) root.classList.add("loaded");
            }, reduce ? 0 : 500)
          );
          timers.push(
            window.setTimeout(() => {
              if (dead) return;
              loader.classList.add("gone");
              done();
            }, reduce ? 50 : 1150)
          );
        }, reduce ? 100 : 650)
      );
    };

    const tick = (t: number) => {
      if (dead) return;
      if (t0 === null) t0 = t;
      const p = Math.min((t - t0) / total, 1);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      prog.style.transform = `scaleX(${e})`;
      count.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      timers.forEach((id) => clearTimeout(id));
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (removed) return null;

  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="flame" x="-10%" y="-25%" width="120%" height="150%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.05"
            numOctaves={2}
            seed={3}
            result="n"
          >
            <animate
              attributeName="baseFrequency"
              dur="1.4s"
              values="0.012 0.05;0.018 0.07;0.012 0.05"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale={14}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      <div id="loader" ref={loaderRef} role="status" aria-label="Loading portfolio">
        <div className="grid" ref={gridRef} />
        <div className="stage">
          <div className="progress" ref={progRef} />
          <div className="top">
            <span>
              <span className="dot" />
              Loading
            </span>
            <span>Praveen / 2026</span>
          </div>
          <div className="embers" ref={embersRef} />
          <div className="word" ref={wordRef} aria-live="off" />
          <div className="count" ref={countRef}>
            000
          </div>
          <div className="sub">
            Full-stack developer
            <br />
            Interfaces · Services · Systems
          </div>
        </div>
      </div>
    </>
  );
}
