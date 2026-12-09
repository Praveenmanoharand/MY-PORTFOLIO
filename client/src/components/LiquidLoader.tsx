import { useEffect, useRef, useState } from "react";

type LiquidLoaderProps = {
  ready: boolean;
  onDone: () => void;
};

export default function LiquidLoader({ ready, onDone }: LiquidLoaderProps) {
  const [pct, setPct] = useState(0);
  const [draining, setDraining] = useState(false);
  const [reduced] = useState(
    () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const readyRef = useRef(ready);
  const doneRef = useRef(onDone);
  readyRef.current = ready;
  doneRef.current = onDone;

  useEffect(() => {
    if (reduced) {
      if (!ready) return;
      const t = setTimeout(() => doneRef.current(), 120);
      return () => clearTimeout(t);
    }

    let raf = 0;
    let cur = 0;
    let last = performance.now();
    let drainStart = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (drainStart > 0) {
        if (now - drainStart >= 680) {
          doneRef.current();
          return;
        }
        raf = requestAnimationFrame(tick);
        return;
      }

      const cap = readyRef.current ? 100 : 92;
      const speed = readyRef.current ? 120 : cur < 60 ? 52 : 24;
      cur = Math.min(cap, cur + speed * dt);
      setPct(Math.round(cur));

      if (cur >= 100 && readyRef.current) {
        setDraining(true);
        drainStart = now;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, ready]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#070606",
        color: "#f4f1e9",
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        pointerEvents: draining ? "none" : "auto",
        opacity: draining ? 0 : 1,
        transition: "opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s",
      }}
    >
      {/* Rising / draining liquid */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: draining ? "0%" : `${pct}%`,
          background: "linear-gradient(180deg, #ff2a1a 0%, #a50f08 38%, #7d0b06 100%)",
          boxShadow: "0 -12px 48px rgba(255, 42, 26, 0.45)",
          transition: draining
            ? "height 0.62s cubic-bezier(0.7, 0, 0.3, 1)"
            : "height 0.12s linear",
        }}
      />

      {/* Subtle scanline / grain overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 70% 55% at 50% 50%, transparent 35%, rgba(7,6,6,0.65) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Center readout */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          mixBlendMode: "difference",
        }}
      >
        <div
          style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: "clamp(3.5rem, 11vw, 7.5rem)",
            lineHeight: 0.9,
            letterSpacing: "0.04em",
          }}
        >
          {String(pct).padStart(2, "0")}%
        </div>
        <div
          style={{
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: "0.72rem",
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            opacity: 0.85,
          }}
        >
          {draining ? "IGNITED" : "IGNITING // PORTFOLIO"}
        </div>
      </div>
    </div>
  );
}
