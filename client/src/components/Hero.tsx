/* Red Noir hero — name behind portrait, red glow, mouse parallax. Replaces the old hero markup only. */
import { useEffect, useRef, type CSSProperties } from "react";
import "./hero-noir.css";
import { createFireFx } from "./fire-fx";
import { createButtonFire } from "./button-fire";

const NAME = "PRAVEEN";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const fire = useRef<HTMLCanvasElement>(null);
  const flame = useRef<HTMLCanvasElement>(null);

  // Subtle scroll-linked depth without competing with the cursor transforms.
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
      el.style.setProperty("--rn-scroll-shift", `${progress * 36}px`);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine) return; // mobile / reduced motion: static, performance-safe

    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]"));
    const btns = Array.from(el.querySelectorAll<HTMLElement>("[data-magnetic]"));
    let tx = 0, ty = 0, x = 0, y = 0, px = 70, py = 40, tpx = 70, tpy = 40, raf = 0;

    const tick = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      px += (tpx - px) * 0.12; py += (tpy - py) * 0.12;
      layers.forEach((l) => {
        const d = Number(l.dataset.depth);
        l.style.transform = `translate3d(${x * d}px,${y * d}px,0)`;
      });
      el.style.setProperty("--px", `${px}%`);
      el.style.setProperty("--py", `${py}%`);
      const settled = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tpx - px) + Math.abs(tpy - py) < 0.01;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tpx = ((e.clientX - r.left) / r.width) * 100;
      tpy = ((e.clientY - r.top) / r.height) * 100;
      kick();
    };
    const onEnter = () => el.setAttribute("data-hover", "");
    const onLeave = () => { el.removeAttribute("data-hover"); tx = ty = 0; kick(); };

    const magMove = (e: PointerEvent) => {
      const b = e.currentTarget as HTMLElement, r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    };
    const magLeave = (e: PointerEvent) => { (e.currentTarget as HTMLElement).style.transform = ""; };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    btns.forEach((b) => { b.addEventListener("pointermove", magMove); b.addEventListener("pointerleave", magLeave); });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      btns.forEach((b) => { b.removeEventListener("pointermove", magMove); b.removeEventListener("pointerleave", magLeave); });
    };
  }, []);

  // smoke-trail fire reveal (WebGL). Falls back to a static CSS fire if reduced-motion / no WebGL.
  useEffect(() => {
    const el = root.current, cv = fire.current;
    if (!el || !cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fx = createFireFx(el, cv, "/fire-bg.webp");
    if (!fx) return;
    return () => { fx.destroy(); el.removeAttribute("data-fx"); };
  }, []);

  // button fire: flames on hover (button-shaped), cooling into smoke on leave. Reduced motion = CSS glow only.
  useEffect(() => {
    const el = root.current, cv = flame.current;
    if (!el || !cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bf = createButtonFire(el, cv);
    if (!bf) return;
    el.setAttribute("data-flame", "on");
    return () => { bf.destroy(); el.removeAttribute("data-flame"); };
  }, []);

  return (
    <section ref={root} id="top" className="rn-hero" aria-label="Introduction">
      <div className="rn-layer" data-depth="10" style={{ zIndex: 0 }}><div className="rn-glow" /></div>
      <div className="rn-fire-fallback" aria-hidden="true" />
      <canvas ref={fire} className="rn-fire" aria-hidden="true" />

      <div className="rn-layer" data-depth="18" style={{ zIndex: 1 }}>
        <div className="rn-name-wrap">
          <h1 className="rn-name" aria-label={NAME}>
            {NAME.split("").map((c, i) => (
              <span className="rn-mask" aria-hidden="true" key={i}>
                <span className="rn-ch" style={{ "--i": i } as CSSProperties}>{c}</span>
              </span>
            ))}
          </h1>
        </div>
      </div>

      <div className="rn-layer" data-depth="32" style={{ zIndex: 2 }}>
        <img className="rn-portrait" src="/portrait.webp" width={1069} height={941}
             alt="Portrait of Praveen in a black blazer and sunglasses, lit in red" fetchPriority="high" decoding="async" />
      </div>

      <div className="rn-vignette" /><div className="rn-grain" /><div className="rn-spot" /><div className="rn-scrim" />

      <div className="rn-content">
        <p className="rn-kicker">Portfolio · 2026</p>
        <p className="rn-lede">Full-stack developer building AI pipelines and products that actually ship.</p>
        <div className="rn-cta">
          <a href="/#projects" className="rn-btn rn-btn--solid" data-magnetic data-fire>View Work <span aria-hidden="true">→</span></a>
          <a href="/#contact" className="rn-btn rn-btn--ghost" data-magnetic>Contact</a>
        </div>
      </div>

      <canvas ref={flame} className="rn-flame" aria-hidden="true" />

      <div className="rn-scroll" aria-hidden="true"><span>Scroll</span><i /></div>
    </section>
  );
}
