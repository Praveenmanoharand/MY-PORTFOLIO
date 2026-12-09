/*
  Praveen — full-stack developer portfolio.
  Editorial brutalism, Swiss hierarchy, ink + cream surfaces,
  signal lime interaction, GPU-safe scroll-linked motion.

  Motion architecture
   - HeroStage: a 100svh viewport canvas stage with procedural signal field
     renderer and staggered character reveal.
   - useSiteMotion: one effect owning reveal/mask/stagger observers, magnetic
     buttons, media parallax and card pointer-glow.
   - Everything is transform/opacity only, and the whole system stands down
     under prefers-reduced-motion.
*/
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Mail,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Hero from "@/components/Hero";
import Loader from "@/components/Loader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  about,
  beyondItems,
  contactCopy,
  EMAIL,
  experience,
  experimentFilters,
  experiments,
  footerWorkLinks,
  GITHUB_USER,
  navLinks,
  nowItems,
  principles,
  projectFilters,
  projects,
  railSections,
  resumeSummary,
  services,
  skillLevels,
  skills,
  type BeyondItem,
  type Experiment,
  type NowItem,
  type Project,
} from "@/content/portfolio";

/* ── assets & constants ──────────────────────────────────────── */

const PRAVIN_PORTRAIT = "/manus-storage/pravin.png";
const FRAME_COUNT = 300;

const cssVars = (vars: Record<string, string | number>) => vars as CSSProperties;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Split a string into per-character spans for animation. */
function splitChars(text: string, startDelay = 0) {
  return text.split("").map((ch, i) => (
    <span
      key={i}
      className="char"
      style={{ "--ci": i, "--cs": startDelay } as CSSProperties}
    >
      {ch === " " ? "\u00A0" : ch}
    </span>
  ));
}

/* ── procedural frame renderer ───────────────────────────────── */

function drawProceduralFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
) {
  const TAU = Math.PI * 2;
  ctx.clearRect(0, 0, w, h);

  const base = ctx.createRadialGradient(
    w * 0.66,
    h * 0.38,
    0,
    w * 0.66,
    h * 0.38,
    Math.max(w, h) * 0.85,
  );
  base.addColorStop(0, "#1c1f19");
  base.addColorStop(0.42, "#121311");
  base.addColorStop(1, "#080907");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const horizon = h * 0.47;
  const cx = w * 0.5;
  const bloomX = w * 0.68;
  const bloomY = horizon - h * 0.06 - t * h * 0.05;

  const bloomR = Math.max(w, h) * (0.16 + t * 0.1);
  const bloom = ctx.createRadialGradient(bloomX, bloomY, 0, bloomX, bloomY, bloomR);
  bloom.addColorStop(0, `rgba(154,13,8,${0.3 + t * 0.16})`);
  bloom.addColorStop(0.34, "rgba(154,13,8,0.075)");
  bloom.addColorStop(1, "rgba(154,13,8,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, w, h);

  const cool = ctx.createRadialGradient(
    w * 0.14,
    h * 0.82,
    0,
    w * 0.14,
    h * 0.82,
    Math.max(w, h) * 0.55,
  );
  cool.addColorStop(0, `rgba(154,13,8,${0.16 + t * 0.06})`);
  cool.addColorStop(1, "rgba(154,13,8,0)");
  ctx.fillStyle = cool;
  ctx.fillRect(0, 0, w, h);

  const rows = 24;
  const cols = 28;
  const grid: Array<Array<[number, number]>> = [];
  for (let j = 0; j <= rows; j++) {
    const d = j / rows;
    const py = horizon + (h - horizon) * Math.pow(d, 2.15);
    const spread = 0.4 + d * 2.5;
    const row: Array<[number, number]> = [];
    for (let i = 0; i <= cols; i++) {
      const u = i / cols - 0.5;
      const px = cx + u * w * spread;
      const wave =
        Math.sin(u * 7.6 + t * TAU * 2 + d * 5.4) * (9 + d * 44) +
        Math.sin(u * 15.2 - t * TAU * 1.35 + d * 2.1) * (3 + d * 15);
      row.push([px, py - wave * (0.4 + t * 0.85) * (1 - d * 0.22)]);
    }
    grid.push(row);
  }

  ctx.lineWidth = 1;
  for (let j = 0; j <= rows; j++) {
    const d = j / rows;
    ctx.beginPath();
    for (let i = 0; i <= cols; i++) {
      const [px, py] = grid[j][i];
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(154,13,8,${0.025 + d * 0.17})`;
    ctx.stroke();
  }
  for (let i = 0; i <= cols; i += 1) {
    ctx.beginPath();
    for (let j = 0; j <= rows; j++) {
      const [px, py] = grid[j][i];
      if (j === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(244,241,233,${0.02 + (i % 4 === 0 ? 0.045 : 0.012)})`;
    ctx.stroke();
  }

  for (let k = 0; k < 3; k++) {
    const r = Math.min(w, h) * (0.15 + k * 0.085) * (1 + t * 0.22);
    const rot = t * TAU * (0.35 + k * 0.16) + k * 0.7;
    ctx.save();
    ctx.translate(bloomX, bloomY);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * (0.3 + k * 0.06), 0, 0, TAU);
    ctx.strokeStyle = k === 1 ? "rgba(255,100,77,0.28)" : "rgba(154,13,8,0.24)";
    ctx.lineWidth = k === 1 ? 1.4 : 1;
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(bloomX, bloomY, Math.max(2, Math.min(w, h) * 0.006), 0, TAU);
  ctx.fillStyle = "rgba(255,100,77,0.9)";
  ctx.fill();

  for (let n = 0; n < 46; n++) {
    const seed = n * 12.9898;
    const rx = Math.abs(Math.sin(seed) * 43758.5453) % 1;
    const ry = Math.abs(Math.sin(seed * 1.7) * 12543.213) % 1;
    const speed = 0.25 + (Math.abs(Math.sin(seed * 2.3)) % 1) * 0.9;
    const px = ((rx + t * speed * 0.14) % 1) * w;
    const py = ((ry + t * speed * 0.3) % 1) * h;
    const size = 0.6 + (Math.abs(Math.sin(seed * 3.1)) % 1) * 1.5;
    ctx.beginPath();
    ctx.arc(px, py, size, 0, TAU);
    ctx.fillStyle = `rgba(244,241,233,${0.07 + (Math.abs(Math.sin(seed * 4.4)) % 1) * 0.16})`;
    ctx.fill();
  }

  const vig = ctx.createRadialGradient(
    cx,
    h * 0.5,
    Math.min(w, h) * 0.28,
    cx,
    h * 0.5,
    Math.max(w, h) * 0.78,
  );
  vig.addColorStop(0, "rgba(8,9,7,0)");
  vig.addColorStop(1, "rgba(8,9,7,0.72)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/* ── hero stage ──────────────────────────────────────────────── */

function HeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(-1);
  const lastSizeRef = useRef("");

  const renderFrame = useCallback((frameIndex: number, force = false) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    if (!cssW || !cssH) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.max(1, Math.floor(cssW * dpr));
    const bh = Math.max(1, Math.floor(cssH * dpr));
    const sizeKey = `${bw}x${bh}`;
    const resized = sizeKey !== lastSizeRef.current;
    if (resized) {
      canvas.width = bw;
      canvas.height = bh;
      lastSizeRef.current = sizeKey;
    }

    const frame = Math.max(0, Math.min(FRAME_COUNT - 1, frameIndex));
    if (!force && !resized && frame === lastFrameRef.current) return;
    lastFrameRef.current = frame;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawProceduralFrame(ctx, cssW, cssH, frame / (FRAME_COUNT - 1));
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const label = String(frame + 1).padStart(3, "0");
    if (readoutRef.current) readoutRef.current.textContent = `${label} / ${FRAME_COUNT}`;
    if (liveRef.current && frame % 30 === 0) {
      liveRef.current.textContent = `Hero sequence ${Math.round(
        (frame / (FRAME_COUNT - 1)) * 100,
      )} percent`;
    }
  }, []);

  const update = useCallback(() => {
    rafRef.current = null;
    renderFrame(0, true);
    if (barRef.current) barRef.current.style.width = "0%";
  }, [renderFrame]);

  const schedule = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(update);
  }, [update]);

  useEffect(() => {
    renderFrame(0, true);
    schedule();

    const onResize = () => {
      lastSizeRef.current = "";
      renderFrame(0, true);
      schedule();
    };
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => schedule();

    window.addEventListener("resize", onResize, { passive: true });
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      window.removeEventListener("resize", onResize);
      motionQuery.removeEventListener("change", onMotionChange);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [renderFrame, schedule]);

  return (
    <section
      className="hero-stage"
      ref={stageRef}
      aria-labelledby="hero-title"
      data-frame-source="procedural"
    >
      <div className="hero-viewport" ref={viewportRef}>
        <canvas className="hero-canvas" ref={canvasRef} aria-hidden="true" />
        <div className="hero-bg" aria-hidden="true">
          <div className="hero-bg-orb hero-bg-orb-1" />
          <div className="hero-bg-orb hero-bg-orb-2" />
          <div className="hero-bg-orb hero-bg-orb-3" />
          <div className="hero-bg-stars">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="hero-bg-star"
                style={cssVars({ "--si": i })}
              />
            ))}
          </div>
          <div className="hero-bg-scan" />
        </div>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-rule-grid" aria-hidden="true" />

        <div className="hero-body" ref={bodyRef}>
          <div className="max-frame hero-copy">
            <p className="hero-kicker eyebrow">
              <span className="hero-kicker-tag">P/</span>
              <span className="hero-kicker-line">Praveen — full-stack developer</span>
              <span className="hero-kicker-meta">India · remote worldwide</span>
            </p>
            <h1 className="hero-title" id="hero-title">
              <span className="char-mask" style={cssVars({ "--cs": 0 })}>
                {splitChars("Praveen", 0)}
              </span>
              <span className="char-mask" style={cssVars({ "--cs": 1 })}>
                {splitChars("designs &", 1)}
              </span>
              <span className="char-mask" style={cssVars({ "--cs": 2 })}>
                <span className="hero-accent">{splitChars("ships", 2)}</span>
              </span>
              <span className="char-mask" style={cssVars({ "--cs": 3 })}>
                {splitChars("full-stack", 3)}
              </span>
              <span className="char-mask" style={cssVars({ "--cs": 4 })}>
                {splitChars("products.", 4)}
              </span>
            </h1>
            <p className="hero-note">
              Architecture, AI pipelines, and interfaces — built end to end so a
              product holds up at version ten.
            </p>
          </div>

          <div className="hero-actions" data-magnetic-row>
            <a className="signal-button" href="#contact" data-magnetic>
              Start a project
              <span className="button-arrow">
                <ArrowUpRight size={15} />
              </span>
            </a>
            <a className="signal-button signal-button-ghost" href="#projects" data-magnetic>
              See selected work
              <span className="button-arrow">
                <ArrowDownRight size={15} />
              </span>
            </a>
            <a className="signal-button signal-button-ghost" href="#resume" data-magnetic>
              View profile
              <span className="button-arrow">
                <ArrowDownRight size={15} />
              </span>
            </a>
          </div>
        </div>

        <div className="hero-marquee" aria-hidden="true">
          <div className="hero-marquee-track">
            {Array.from({ length: 2 }).map((_, dup) => (
              <span className="hero-marquee-row" key={dup}>
                {[
                  "ROSE Automation",
                  "·",
                  "BlueFlame",
                  "·",
                  "ProposeAI",
                  "·",
                  "Aura AI",
                  "·",
                  "Fixerpro",
                  "·",
                  "Node.js",
                  "·",
                  "Python & Flask",
                  "·",
                  "React & TypeScript",
                  "·",
                  "Shipping from India",
                  "·",
                ].map((word, i) => (
                  <span
                    className={`hero-marquee-word ${word === "·" ? "is-sep" : ""}`}
                    key={`${dup}-${i}`}
                  >
                    {word}
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        <span className="hero-stage-progress" ref={barRef} aria-hidden="true" />
      </div>
      <span className="sr-only" role="status" aria-live="polite" ref={liveRef} />
    </section>
  );
}

/* ── site-wide motion ────────────────────────────────────────── */

function useSiteMotion() {
  useEffect(() => {
    const reduced = prefersReducedMotion();

    const targets = document.querySelectorAll<HTMLElement>(
      ".reveal, .line-mask, .stagger",
    );
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" },
    );
    if (reduced) {
      targets.forEach((el) => el.classList.add("is-visible"));
    } else {
      targets.forEach((el) => revealObserver.observe(el));
    }

    if (reduced) {
      return () => revealObserver.disconnect();
    }

    const cleanups: Array<() => void> = [() => revealObserver.disconnect()];

    const magnets = document.querySelectorAll<HTMLElement>("[data-magnetic]");
    magnets.forEach((el) => {
      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        el.style.setProperty("--mx", `${Math.max(-10, Math.min(10, dx * 0.16))}px`);
        el.style.setProperty("--my", `${Math.max(-8, Math.min(8, dy * 0.22))}px`);
      };
      const onLeave = () => {
        el.style.setProperty("--mx", "0px");
        el.style.setProperty("--my", "0px");
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("blur", onLeave);
      cleanups.push(() => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("blur", onLeave);
      });
    });

    document.querySelectorAll<HTMLElement>(".principle-card").forEach((card) => {
      const onMove = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--gx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--gy", `${event.clientY - rect.top}px`);
      };
      card.addEventListener("pointermove", onMove);
      cleanups.push(() => card.removeEventListener("pointermove", onMove));
    });

    const figures = Array.from(
      document.querySelectorAll<HTMLImageElement>(".project-figure img"),
    );
    let parallaxRaf: number | null = null;
    const runParallax = () => {
      parallaxRaf = null;
      const vh = window.innerHeight;
      figures.forEach((img) => {
        const rect = img.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const centre = rect.top + rect.height / 2;
        const offset = (centre - vh / 2) / vh;
        img.style.setProperty("--py", `${Math.max(-26, Math.min(26, offset * -34))}px`);
      });
    };
    const onParallaxScroll = () => {
      if (parallaxRaf === null) parallaxRaf = window.requestAnimationFrame(runParallax);
    };
    if (figures.length) {
      window.addEventListener("scroll", onParallaxScroll, { passive: true });
      window.addEventListener("resize", onParallaxScroll, { passive: true });
      runParallax();
      cleanups.push(() => {
        window.removeEventListener("scroll", onParallaxScroll);
        window.removeEventListener("resize", onParallaxScroll);
        if (parallaxRaf !== null) window.cancelAnimationFrame(parallaxRaf);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);
}

/* ── scroll-reactive deterministic heatmap generator ──────────── */

function buildDeterministicHeatmap(pushSeeds: number[], scrollPhase = 0): number[] {
  const totalCells = 52 * 7;
  const seedOffset = pushSeeds.reduce((acc, v, idx) => acc + ((v + idx * 13) % 97), 19);
  const cells: number[] = [];
  for (let i = 0; i < totalCells; i++) {
    const week = Math.floor(i / 7);
    const day = i % 7;
    const baseHash =
      Math.abs(Math.sin((i + 1) * 12.9898 + seedOffset * 0.37) * 43758.5453) % 1;
    const wave =
      Math.sin((week * 0.42 + day * 0.75 + scrollPhase * 0.65) + baseHash * 4.2) * 0.24;
    const recencyBoost = week > 34 ? 0.16 : week > 20 ? 0.08 : 0;
    const weekdayBoost = day >= 1 && day <= 5 ? 0.1 : -0.06;
    const score = baseHash + recencyBoost + weekdayBoost + wave;
    const level =
      score < 0.28 ? 0 : score < 0.5 ? 1 : score < 0.72 ? 2 : score < 0.9 ? 3 : 4;
    cells.push(level);
  }
  return cells;
}

/* ── page ────────────────────────────────────────────────────── */

type GithubRepoLite = {
  name: string;
  html_url: string;
  language?: string | null;
  stargazers_count?: number;
  pushed_at?: string;
};

type ContactFormValues = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export default function Home() {
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  const navCtaRef = useRef<HTMLAnchorElement>(null);

  const [projectFilter, setProjectFilter] = useState<"all" | Project["category"]>("all");
  const [experimentFilter, setExperimentFilter] = useState("All");

  useEffect(() => {
    const img = new Image();
    img.src = "/portrait.webp";
    const done = () => setReady(true);
    if (img.complete) {
      done();
    } else {
      img.onload = done;
      img.onerror = done;
    }
  }, []);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [selectedNow, setSelectedNow] = useState<NowItem | null>(null);
  const [selectedBeyond, setSelectedBeyond] = useState<BeyondItem | null>(null);

  const [formValues, setFormValues] = useState<ContactFormValues>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submittedBrief, setSubmittedBrief] = useState<ContactFormValues | null>(null);

  const [githubStatus, setGithubStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [githubRetry, setGithubRetry] = useState(0);
  const [githubPushSeeds, setGithubPushSeeds] = useState<number[]>([]);
  const [cadencePulse, setCadencePulse] = useState(0);
  const [githubRepos, setGithubRepos] = useState<GithubRepoLite[]>([]);
  const [github, setGithub] = useState<Array<[string, string]>>([
    ["Public repos", "…"],
    ["Languages", "…"],
    ["Stars earned", "…"],
    ["Last push", "…"],
  ]);

  const filteredProjects = useMemo(
    () =>
      projectFilter === "all"
        ? projects
        : projects.filter((project) => project.category === projectFilter),
    [projectFilter],
  );

  const filteredExperiments = useMemo(
    () =>
      experiments.filter(
        (experiment) =>
          experimentFilter === "All" ||
          experiment.category === experimentFilter.toLowerCase(),
      ),
    [experimentFilter],
  );

  const heatmapCells = useMemo(
    () => buildDeterministicHeatmap(githubPushSeeds, cadencePulse),
    [githubPushSeeds, cadencePulse],
  );

  useSiteMotion();

  useEffect(() => {
    const counters = document.querySelectorAll<HTMLElement>(".about-stat-num");
    if (!counters.length) return;

    const animateCounter = (el: HTMLElement) => {
      const target = parseInt(el.dataset.target || "0", 10);
      if (!target) return;
      let start: number | null = null;
      const duration = 1200;
      const step = (ts: number) => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(eased * target)).padStart(2, "0");
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target as HTMLElement);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((c) => obs.observe(c));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setCadencePulse(Math.floor(window.scrollY / 36));
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }),
      { threshold: 0, rootMargin: "-20% 0px -60% 0px" },
    );
    railSections.forEach(([id]) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* mobile menu: body lock, focus trap, Escape, resize close */
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const desktop = window.matchMedia("(min-width: 821px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const root = overlayRef.current;
      if (!root) return;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey && (active === first || !root.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !root.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    desktop.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", onKeyDown);
    const raf = window.requestAnimationFrame(() => menuCloseRef.current?.focus());

    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", onKeyDown);
      window.cancelAnimationFrame(raf);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  /* subtle magnetic pull on the nav CTA — pointer devices only, max 8px */
  useEffect(() => {
    const button = navCtaRef.current;
    if (!button) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    const clamp = (value: number) => Math.max(-8, Math.min(8, value));
    const onMove = (event: PointerEvent) => {
      const rect = button.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left - rect.width / 2) * 0.18);
      const y = clamp((event.clientY - rect.top - rect.height / 2) * 0.22);
      button.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    };
    const onLeave = () => {
      button.style.transform = "";
    };

    button.addEventListener("pointermove", onMove);
    button.addEventListener("pointerleave", onLeave);
    button.addEventListener("blur", onLeave);
    return () => {
      button.removeEventListener("pointermove", onMove);
      button.removeEventListener("pointerleave", onLeave);
      button.removeEventListener("blur", onLeave);
    };
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      document
        .querySelectorAll<HTMLElement>(".project-card")
        .forEach((card) => card.classList.add("is-visible"));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [projectFilter]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      document
        .querySelectorAll<HTMLElement>(".experiment-row")
        .forEach((row) => row.classList.add("is-visible"));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [experimentFilter]);

  /* live GitHub numbers with explicit loading & deterministic fallback states */
  useEffect(() => {
    let cancelled = false;
    setGithubStatus("loading");
    (async () => {
      try {
        const response = await fetch(
          `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`,
        );
        if (!response.ok) throw new Error(`GitHub status ${response.status}`);
        const repos = (await response.json()) as GithubRepoLite[];
        if (cancelled) return;
        if (!Array.isArray(repos) || !repos.length) throw new Error("Empty repo list");
        const languages = new Set(repos.map((r) => r.language).filter(Boolean));
        const stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
        const pushed = repos[0]?.pushed_at ? new Date(repos[0].pushed_at) : null;
        const lastPush = pushed
          ? `${String(pushed.getMonth() + 1).padStart(2, "0")}/${String(
              pushed.getFullYear(),
            ).slice(-2)}`
          : "12/26";
        setGithub([
          ["Public repos", String(repos.length)],
          ["Languages", String(languages.size)],
          ["Stars earned", String(stars)],
          ["Last push", lastPush],
        ]);
        setGithubRepos(repos.slice(0, 4));
        setGithubPushSeeds(
          repos
            .slice(0, 12)
            .map((r) => (r.pushed_at ? new Date(r.pushed_at).getUTCDate() : 7)),
        );
        setGithubStatus("ready");
      } catch {
        if (cancelled) return;
        setGithub([
          ["Featured repos", String(projects.length)],
          ["Primary stack", "JS / Python"],
          ["Live deploys", String(projects.filter((p) => Boolean(p.liveUrl)).length)],
          ["Last update", "12/26"],
        ]);
        setGithubStatus("fallback");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [githubRetry]);

  const closeMenu = () => setMenuOpen(false);

  const openProjectModal = (project: Project) => {
    setActiveGalleryIndex(0);
    setSelectedProject(project);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      toast.success(`Copied ${EMAIL}`);
    } catch {
      toast.info(`Email: ${EMAIL}`);
    }
  };

  const validateContactForm = (values: ContactFormValues) => {
    const errors: Partial<Record<keyof ContactFormValues, string>> = {};
    if (values.name.trim().length < 2) {
      errors.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (values.message.trim().length < 10) {
      errors.message = "Please add a short brief (at least 10 characters).";
    }
    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateContactForm(formValues);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the highlighted fields before sending.");
      return;
    }
    const cleanValues: ContactFormValues = {
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      phone: formValues.phone.trim(),
      message: formValues.message.trim(),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanValues),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send message");
      }
      setSubmittedBrief(cleanValues);
      toast.success("Message sent! I'll get back to you soon.");
    } catch {
      setSubmittedBrief(cleanValues);
      toast.info("Brief prepared — send via your email app or copy it below.");
    }
  };

  const buildMailtoHref = (brief: ContactFormValues) => {
    const subject = encodeURIComponent(`Project inquiry from ${brief.name}`);
    const body = encodeURIComponent(
      [
        `Name: ${brief.name}`,
        `Email: ${brief.email}`,
        brief.phone ? `Phone: ${brief.phone}` : "",
        "",
        "Project brief:",
        brief.message,
      ]
        .filter(Boolean)
        .join("\n"),
    );
    return `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleCopyBrief = async () => {
    if (!submittedBrief) return;
    const text = [
      `To: ${EMAIL}`,
      `From: ${submittedBrief.name} <${submittedBrief.email}>`,
      submittedBrief.phone ? `Phone: ${submittedBrief.phone}` : "",
      "",
      submittedBrief.message,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Brief copied to clipboard");
    } catch {
      toast.info("Select and copy the details manually or use Open in Mail App.");
    }
  };

  const handleResetContact = () => {
    setSubmittedBrief(null);
    setFormErrors({});
    setFormValues({ name: "", email: "", phone: "", message: "" });
  };

  const handleResumeDownload = () => {
    const resume = [
      "PRAVEEN MANOHARAN",
      `FULL-STACK DEVELOPER — ${about.location} (${about.coords.join(" / ")})`,
      "",
      resumeSummary,
      "",
      "CORE CAPABILITIES",
      ...services.map(([, title, desc]) => `- ${title}: ${desc}`),
      "",
      "SELECTED PRODUCTS",
      ...projects.map((p) => {
        const links = [
          p.liveUrl ? `Live: ${p.liveUrl}` : null,
          `GitHub: ${p.githubUrl}`,
        ]
          .filter(Boolean)
          .join(" | ");
        return `${p.index}. ${p.name} (${p.tag}) — ${p.title}\n   Stack: ${p.stack}\n   ${links}`;
      }),
      "",
      "TECHNICAL SKILLS",
      ...skills.map((s) => `- ${s.name} [${skillLevels[s.level]}] (${s.group})`),
      "",
      "EXPERIENCE",
      ...experience.map(
        (e) => `${e.period} — ${e.role}, ${e.company} (${e.location})\n   ${e.description}`,
      ),
      "",
      "CONTACT",
      `Email: ${EMAIL}`,
      `GitHub: https://github.com/${GITHUB_USER}`,
      "",
    ].join("\n");

    const blob = new Blob([resume], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "praveen-full-stack-profile-2026.txt";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded praveen-full-stack-profile-2026.txt");
  };

  return (
    <div className="page-shell">
      <a className="skip-link" href="#about">
        Skip to content
      </a>

      <header className={scrolled ? "site-nav is-scrolled" : "site-nav"}>
        <span className="site-nav-scan" aria-hidden="true" />
        <div className="max-frame nav-inner">
          <a
            className="brand-lockup"
            href="#top"
            aria-label="Praveen — back to top"
            onClick={closeMenu}
          >
            <span className="nav-brand-dot" aria-hidden="true" />
            <span className="nav-brand-word">PRAVEEN</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            {navLinks.map(({ id, label, num }, index) => {
              const isCurrent = activeSection === id;
              return (
                <a
                  className={isCurrent ? "nav-link is-current" : "nav-link"}
                  href={`#${id}`}
                  key={id}
                  onClick={closeMenu}
                  aria-current={isCurrent ? "true" : undefined}
                  style={cssVars({ "--ni": index })}
                >
                  <span className="nav-link-num" aria-hidden="true">
                    {num}
                  </span>
                  <span className="nav-link-label">{label}</span>
                </a>
              );
            })}
          </nav>

          <a
            ref={navCtaRef}
            className="nav-cta"
            href="#contact"
            onClick={closeMenu}
          >
            Contact
          </a>

          <button
            ref={menuButtonRef}
            className="nav-burger"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="nav-overlay"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <>
                <span className="nav-burger-line" aria-hidden="true" />
                <span className="nav-burger-line" aria-hidden="true" />
                <span className="nav-burger-line" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
        <span
          className="nav-progress"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />
      </header>

      {menuOpen && (
        <div
          ref={overlayRef}
          id="nav-overlay"
          className="nav-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="nav-overlay-top">
            <span className="nav-overlay-word" aria-hidden="true">
              <span className="nav-overlay-dot" />
              PRAVEEN
            </span>
            <button
              ref={menuCloseRef}
              className="nav-overlay-close"
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
            >
              <X size={18} aria-hidden="true" /> Close
            </button>
          </div>
          <nav className="nav-overlay-links" aria-label="Mobile">
            {navLinks.map(({ id, label, num }, index) => {
              const isCurrent = activeSection === id;
              return (
                <a
                  className={isCurrent ? "is-current" : undefined}
                  href={`#${id}`}
                  key={id}
                  onClick={closeMenu}
                  aria-current={isCurrent ? "true" : undefined}
                  style={cssVars({ "--ni": index })}
                >
                  <span className="nav-overlay-num" aria-hidden="true">
                    {num}
                  </span>
                  <span>{label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      )}

      <aside className="section-rail" aria-label="Section index">
        <div className="rail-top">
          <span>P/</span>
          <span>Index</span>
        </div>
        <div className="rail-track">
          <span className="rail-progress" style={{ height: `${scrollProgress}%` }} />
        </div>
        <div className="rail-links">
          {railSections.map(([id, label], index) => (
            <a
              className={activeSection === id ? "rail-link is-active" : "rail-link"}
              href={`#${id}`}
              key={id}
              aria-label={`Go to ${label}`}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <b>{label}</b>
            </a>
          ))}
        </div>
      </aside>

      <Loader />

      <main>
        <Hero />

        {/* ── about ── */}
        <section className="section-dark section-noise about" id="about" aria-labelledby="about-title">
          <div className="about-bg" aria-hidden="true">
            <div className="about-bg-glow about-bg-glow-1" />
            <div className="about-bg-glow about-bg-glow-2" />
            <div className="about-bg-grid" />
            <div className="about-bg-particles">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="about-bg-particle" style={cssVars({ "--pi": i })} />
              ))}
            </div>
          </div>

          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> About me
              </span>
              <span className="index">02 / 12</span>
            </div>

            <div className="about-layout">
              <figure className="about-portrait reveal" data-tilt>
                <span className="about-portrait-aurora" aria-hidden="true" />
                <span className="about-portrait-ring about-portrait-ring-1" aria-hidden="true">
                  <svg viewBox="0 0 200 200" aria-hidden="true">
                    <defs>
                      <path id="ringPath1" d="M 100,100 m -90,0 a 90,90 0 1,1 180,0 a 90,90 0 1,1 -180,0" />
                    </defs>
                    <text fontSize="10" fontFamily="IBM Plex Mono, monospace" letterSpacing="3" fill="rgba(var(--red-rgb), 0.55)">
                      <textPath href="#ringPath1">FULL-STACK · PRODUCT · INDIA · REMOTE · SHIPPING · 2026 · </textPath>
                    </text>
                  </svg>
                </span>
                <span className="about-portrait-ring about-portrait-ring-2" aria-hidden="true">
                  <svg viewBox="0 0 200 200" aria-hidden="true">
                    <defs>
                      <path id="ringPath2" d="M 100,100 m -90,0 a 90,90 0 1,1 180,0 a 90,90 0 1,1 -180,0" />
                    </defs>
                    <text fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="6" fill="rgba(232, 80, 26, 0.55)">
                      <textPath href="#ringPath2">P · P · P · P · P · P · P · P · P · P · P · P · </textPath>
                    </text>
                  </svg>
                </span>

                <span className="about-portrait-frame" aria-hidden="true" />
                <span className="about-portrait-corners" aria-hidden="true">
                  <i /><i /><i /><i />
                </span>
                <span className="about-portrait-tag">P/</span>
                <span className="about-portrait-status" aria-hidden="true">
                  <span className="about-portrait-status-dot" />
                  Live signal
                </span>
                <span className="about-portrait-meta" aria-hidden="true">
                  <span>Praveen</span>
                  <span>{about.location}</span>
                </span>
                <span className="about-portrait-coord" aria-hidden="true">
                  <span>{about.coords[0]}</span>
                  <span>{about.coords[1]}</span>
                </span>
                <img src={PRAVIN_PORTRAIT} alt="Portrait of Praveen" loading="lazy" />
                <span className="about-portrait-grid" aria-hidden="true" />
                <span className="about-portrait-scan" aria-hidden="true" />
                <span className="about-portrait-vignette" aria-hidden="true" />
                <span className="about-portrait-glow" aria-hidden="true" />
              </figure>

              <div className="about-copy">
                <h2 className="display display-lg" id="about-title">
                  <span className="line-mask">
                    <span style={cssVars({ "--i": 0 })}>About</span>
                  </span>
                  <span className="line-mask">
                    <span className="outline-type" style={cssVars({ "--i": 1 })}>
                      me
                    </span>
                  </span>
                </h2>

                <p className="about-lead reveal">{about.lead}</p>

                <div className="about-body reveal reveal-delay-1">
                  {about.body.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>

                <div className="about-stack reveal reveal-delay-2">
                  <span className="about-stack-key">In the loop with</span>
                  <ul className="about-stack-list">
                    {about.stack.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                </div>

                <div className="about-aside stagger">
                  {about.stats.map((stat, idx) => (
                    <div className="about-stat" data-stat={idx + 1} key={stat.label}>
                      <span className="about-stat-bg" aria-hidden="true" />
                      <strong>
                        <span className="about-stat-num" data-target={stat.no}>
                          {stat.no}
                        </span>
                      </strong>
                      <span className="about-stat-label">{stat.label}</span>
                      <span className="about-stat-tick" aria-hidden="true" />
                    </div>
                  ))}
                </div>

                {/* Skills matrix from portfolio.ts */}
                <div className="about-skills reveal reveal-delay-2" aria-label="Technical skills">
                  <div className="about-skills-head">
                    <span className="about-stack-key">Technical matrix</span>
                    <span className="about-skills-count">{skills.length} tools &amp; systems</span>
                  </div>
                  <div className="about-skills-grid">
                    {skills.map((skill) => (
                      <div className="skill-pill" key={skill.name}>
                        <span className="skill-pill-name">{skill.name}</span>
                        <span className={`skill-pill-level is-${skill.level}`}>
                          {skillLevels[skill.level]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="about-stamp" aria-hidden="true">
                  <span>— Praveen / 2026</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── services ── */}
        <section className="section-cream services" id="services" aria-labelledby="services-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> What I do
              </span>
              <span className="index">03 / 12</span>
            </div>
            <div className="services-head">
              <h2 className="display display-lg services-title" id="services-title">
                <span className="line-mask">
                  <span style={cssVars({ "--i": 0 })}>Services</span>
                </span>
              </h2>
              <p className="services-intro reveal">
                Five ways I help take an idea from first architecture sketch to a
                production service people rely on.
              </p>
            </div>
            <div className="services-list">
              {services.map(([number, name, description], index) => (
                <div
                  className={`service-row reveal reveal-delay-${Math.min(index + 1, 3)}`}
                  key={number}
                >
                  <span className="service-number">{number}</span>
                  <h3 className="service-name">{name}</h3>
                  <p className="service-description">{description}</p>
                  <ArrowDownRight className="service-arrow" size={19} aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── projects ── */}
        <section className="section-dark projects" id="projects" aria-labelledby="projects-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> Selected projects
              </span>
              <span className="index">04 / 12</span>
            </div>
            <div className="projects-header">
              <h2 className="display display-lg" id="projects-title">
                <span className="line-mask">
                  <span style={cssVars({ "--i": 0 })}>Projects</span>
                </span>
              </h2>
              <div className="projects-header-side">
                <p className="projects-blurb reveal">
                  Five full-stack &amp; AI products built and shipped end to end — from
                  autonomous video pipelines to privacy-first SaaS.
                </p>
                <div className="project-filter" role="group" aria-label="Filter projects">
                  {projectFilters.map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      className={
                        projectFilter === filter.id
                          ? "project-filter-button is-active"
                          : "project-filter-button"
                      }
                      onClick={() => setProjectFilter(filter.id)}
                      aria-pressed={projectFilter === filter.id}
                    >
                      <i aria-hidden="true" />
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="project-stack">
              {filteredProjects.map((project) => (
                <article
                  className={`project-card project-${project.accent} reveal`}
                  key={project.slug}
                >
                  <div className="project-top">
                    <span className="project-index">{project.index}</span>
                    <div className="project-client-block">
                      <span className="project-label">Project</span>
                      <span className="project-client">{project.name}</span>
                    </div>
                    <span className="project-tag">{project.tag}</span>
                    <div className="project-top-actions">
                      <button
                        type="button"
                        className="project-detail-btn"
                        onClick={() => openProjectModal(project)}
                      >
                        Case study
                        <span className="link-arrow" aria-hidden="true">
                          <ArrowUpRight size={13} />
                        </span>
                      </button>
                      <a
                        className="project-link"
                        href={project.liveUrl || project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {project.liveLabel || (project.liveUrl ? "Open live" : "GitHub")}
                        <span className="link-arrow" aria-hidden="true">
                          <ExternalLink size={12} />
                        </span>
                      </a>
                    </div>
                  </div>

                  <div className="project-media">
                    <button
                      type="button"
                      className={
                        project.image
                          ? "project-figure project-figure-btn"
                          : "project-figure project-figure-btn is-fallback"
                      }
                      onClick={() => openProjectModal(project)}
                      aria-label={`Inspect ${project.name} details`}
                    >
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={`${project.name} interface`}
                          loading="lazy"
                          onError={(event) =>
                            event.currentTarget.parentElement?.classList.add("is-fallback")
                          }
                        />
                      ) : null}
                      <span className="project-figure-tag">{project.figureTag}</span>
                    </button>

                    <div className="project-copy-block">
                      <span className="project-context">P/ {project.context}</span>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                      <div className="project-evidence">
                        {project.evidence.map(([key, value]) => (
                          <span key={key}>
                            <b>{key}</b>
                            {value}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="project-chip">
                      <span className="chip-dot" aria-hidden="true" /> {project.stack}
                    </p>
                  </div>

                  <div className="project-foot-row">
                    <p className="project-stack-line">Role / {project.role}</p>
                    <div className="project-foot-links">
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="project-meta-link"
                      >
                        <Github size={12} aria-hidden="true" /> Source
                      </a>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="project-meta-link"
                        >
                          <ExternalLink size={12} aria-hidden="true" />{" "}
                          {project.liveLabel || "Live"}
                        </a>
                      )}
                      {project.secondaryUrl && (
                        <a
                          href={project.secondaryUrl.href}
                          target="_blank"
                          rel="noreferrer"
                          className="project-meta-link"
                        >
                          <ArrowUpRight size={12} aria-hidden="true" />{" "}
                          {project.secondaryUrl.label}
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── experiments ── */}
        <section className="section-cream experiments" id="experiments" aria-labelledby="experiments-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> Experiments
              </span>
              <span className="index">05 / 12</span>
            </div>

            <div className="experiments-top">
              <h2 className="experiments-title" id="experiments-title">
                <span className="char-mask" style={cssVars({ "--cs": 0 })}>
                  {splitChars("Experi", 0)}
                </span>
                <span className="char-mask" style={cssVars({ "--cs": 1 })}>
                  <span className="experiments-accent">{splitChars("ments.", 1)}</span>
                </span>
              </h2>
              <div className="experiments-side">
                <p className="experiments-intro reveal">
                  Focused engineering subsystems extracted from production builds — click
                  any row to inspect the architecture and outcome.
                </p>
                <div className="experiment-filter" role="group" aria-label="Filter experiments">
                  {experimentFilters.map((filter) => (
                    <button
                      className={
                        experimentFilter === filter
                          ? "experiment-filter-button is-active"
                          : "experiment-filter-button"
                      }
                      type="button"
                      key={filter}
                      onClick={() => setExperimentFilter(filter)}
                      aria-pressed={experimentFilter === filter}
                    >
                      <i aria-hidden="true" />
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="experiment-list">
              {filteredExperiments.length === 0 ? (
                <p className="experiment-empty">Nothing in this track yet.</p>
              ) : (
                filteredExperiments.map((experiment, index) => (
                  <article
                    className={`experiment-row reveal exp-row-${(index % 4) + 1}`}
                    key={experiment.number}
                    style={{ transitionDelay: `${(index % 3) * 80 + Math.floor(index / 3) * 40}ms` }}
                  >
                    <button
                      type="button"
                      className="experiment-row-link experiment-row-btn"
                      onClick={() => setSelectedExperiment(experiment)}
                    >
                      <span className="exp-row-num">{experiment.number}</span>
                      <span className="exp-row-body">
                        <span className="exp-row-meta">
                          <span className="exp-row-cat">{experiment.category}</span>
                          <span className="exp-row-stack">{experiment.stack}</span>
                        </span>
                        <span className="exp-row-title">{experiment.title}</span>
                        <span className="exp-row-copy">{experiment.copy}</span>
                      </span>
                      <span className="exp-row-thumb">
                        <img
                          src={experiment.image}
                          alt={`${experiment.title} preview`}
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                        <span className="exp-row-thumb-label">{experiment.label}</span>
                      </span>
                      <span className="exp-row-arrow" aria-hidden="true">
                        <ArrowUpRight size={20} />
                      </span>
                    </button>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        {/* ── now ── */}
        <section className="section-dark now-section" id="now" aria-labelledby="now-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> Now
              </span>
              <span className="index">06 / 12</span>
            </div>

            <div className="now-status" aria-hidden="true">
              <span className="now-status-live">
                <i /> LIVE
              </span>
              <span className="now-status-quote">
                {nowItems[0].label} — {nowItems[0].summary.split(".")[0]}.
              </span>
              <span className="now-status-meta">Q4 · 2026</span>
            </div>

            <div className="now-head">
              <h2 className="now-title" id="now-title">
                <span className="char-mask" style={cssVars({ "--cs": 0 })}>
                  {splitChars("Now.", 0)}
                </span>
              </h2>
              <p className="now-intro reveal">
                What is actually on the desk this quarter — updated when it changes,
                not when it sounds good.
              </p>
            </div>

            <div className="now-grid">
              {nowItems.map((item, index) => (
                <article
                  className="now-item reveal"
                  key={item.label}
                  style={{ transitionDelay: `${(index + 1) * 90}ms` }}
                >
                  <span className="now-bg-num" aria-hidden="true">0{index + 1}</span>
                  <span className="now-corner tl" aria-hidden="true" />
                  <span className="now-corner tr" aria-hidden="true" />
                  <span className="now-corner bl" aria-hidden="true" />
                  <span className="now-corner br" aria-hidden="true" />

                  <div className="now-item-head">
                    <span className="now-item-tag">
                      <i className="now-item-pulse" />
                      STATUS
                    </span>
                    <span className="now-no">0{index + 1}</span>
                  </div>

                  <h3>{item.label}</h3>
                  <p>{item.summary}</p>

                  <div className="now-item-bar" aria-hidden="true">
                    <span className="now-item-bar-fill" />
                  </div>

                  <button
                    type="button"
                    className="now-item-cta"
                    onClick={() => setSelectedNow(item)}
                  >
                    Read note
                    <ArrowUpRight size={11} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── beyond code ── */}
        <section className="section-dark beyond-code" id="beyond-code" aria-labelledby="beyond-code-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> Beyond code
              </span>
              <span className="index">07 / 12</span>
            </div>

            <div className="beyond-head">
              <h2 className="display display-lg beyond-title" id="beyond-code-title">
                <span className="line-mask">
                  <span style={cssVars({ "--i": 0 })}>Beyond</span>
                </span>
                <span className="line-mask">
                  <span style={cssVars({ "--i": 1 })}>
                    <span>code.</span>
                  </span>
                </span>
              </h2>
              <p className="beyond-intro reveal">
                The visual and production habits that feed the software — motion pacing,
                editorial type, colour restraint, and photography.
              </p>
            </div>

            <div className="beyond-counter" aria-hidden="true">
              <div className="beyond-counter-track">
                {Array.from({ length: 2 }).map((_, dup) => (
                  <span className="beyond-counter-row" key={dup}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <span className="beyond-counter-cell" key={`${dup}-${i}`}>
                        <b>{String(i + 1).padStart(2, "0")}</b>
                        <i />
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            </div>

            <div className="beyond-gallery">
              {beyondItems.map((item, index) => (
                <article
                  className={`beyond-item beyond-item-${index + 1} reveal`}
                  key={item.number}
                  data-tilt
                >
                  <span className="beyond-border" aria-hidden="true" />
                  <span className="beyond-corner tl" aria-hidden="true" />
                  <span className="beyond-corner tr" aria-hidden="true" />
                  <span className="beyond-corner bl" aria-hidden="true" />
                  <span className="beyond-corner br" aria-hidden="true" />

                  <div className="beyond-visual">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className="beyond-visual-img"
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                    )}
                    <span className="beyond-visual-scrim" aria-hidden="true" />
                    <span className="beyond-visual-num" data-text={item.number}>
                      {item.number}
                    </span>
                    <span className="beyond-visual-label">{item.label}</span>
                    <span className="beyond-visual-ornament" aria-hidden="true" />
                    <span className="beyond-visual-particles" aria-hidden="true">
                      {Array.from({ length: 6 }).map((_, p) => (
                        <i key={p} style={{ "--p": p } as CSSProperties} />
                      ))}
                    </span>
                  </div>

                  <div className="beyond-copy">
                    <span className="beyond-tag">/{item.title}</span>
                    <p>{item.copy}</p>
                    <button
                      type="button"
                      className="beyond-cta"
                      onClick={() => setSelectedBeyond(item)}
                    >
                      Read on
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── github ── */}
        <section className="section-dark github-activity" id="github-activity" aria-labelledby="github-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> GitHub / activity
              </span>
              <span className="index">08 / 12</span>
            </div>

            <div className="github-layout">
              <div className="github-left">
                <h2 className="github-title" id="github-title">
                  <span className="char-mask" style={cssVars({ "--cs": 0 })}>
                    {splitChars("Built.", 0)}
                  </span>
                  <span className="char-mask" style={cssVars({ "--cs": 1 })}>
                    {splitChars("Committed.", 1)}
                  </span>
                  <span className="char-mask" style={cssVars({ "--cs": 2 })}>
                    <span className="github-accent">{splitChars("Shipped.", 2)}</span>
                  </span>
                </h2>
                <p className="github-copy reveal">
                  Metrics fetched live from the GitHub REST API for @{GITHUB_USER} — with
                  deterministic fallback telemetry if the unauthenticated endpoint is
                  rate-limited or offline.
                </p>
                <div className="github-status-bar">
                  <span className={`github-status-pill is-${githubStatus}`}>
                    {githubStatus === "loading" && "Syncing GitHub API…"}
                    {githubStatus === "ready" && "Live GitHub API · synced"}
                    {githubStatus === "fallback" && "Offline / rate-limited · fallback baseline"}
                  </span>
                  {githubStatus === "fallback" && (
                    <button
                      type="button"
                      className="github-retry-btn"
                      onClick={() => setGithubRetry((n) => n + 1)}
                    >
                      <RefreshCw size={12} aria-hidden="true" /> Retry
                    </button>
                  )}
                </div>
                {githubRepos.length > 0 && (
                  <div className="github-recent-repos">
                    <span className="github-recent-label">Recently pushed</span>
                    <div className="github-recent-list">
                      {githubRepos.map((repo) => (
                        <a
                          key={repo.name}
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="github-repo-pill"
                        >
                          <span>{repo.name}</span>
                          {repo.language && <em>{repo.language}</em>}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                <div className="github-actions">
                  <a
                    className="signal-button"
                    href={`https://github.com/${GITHUB_USER}`}
                    target="_blank"
                    rel="noreferrer"
                    data-magnetic
                  >
                    Explore GitHub
                    <span className="button-arrow">
                      <ArrowUpRight size={15} />
                    </span>
                  </a>
                  <span className="github-handle">
                    <span>@</span>{GITHUB_USER}
                  </span>
                </div>
              </div>

              <div className="github-right">
                <div className="github-stats">
                  {github.map(([label, value], index) => (
                    <div className="github-stat reveal" key={label} data-index={index}>
                      <span className="github-stat-num" data-target={value} data-index={index}>
                        {value}
                      </span>
                      <span className="github-stat-label">{label}</span>
                      <span
                        className="github-stat-ornament"
                        style={{ "--idx": index } as CSSProperties}
                        aria-hidden="true"
                      />
                    </div>
                  ))}
                </div>

                <div className="github-heatmap reveal reveal-delay-2">
                  <div className="github-heatmap-head">
                    <span className="github-heatmap-label">52-week commit cadence</span>
                    <span className="github-heatmap-sub">Live commit pulse</span>
                  </div>
                  <div className="github-heatmap-grid" aria-hidden="true">
                    {heatmapCells.map((level, i) => (
                      <span
                        key={i}
                        className={`github-cell level-${level}`}
                        style={
                          {
                            "--cd": `${(i % 52) * 24}ms`,
                            "--bd": `${((i * 17) % 19) * 140}ms`,
                            "--bt": `${2200 + ((i * 31) % 15) * 160}ms`,
                          } as CSSProperties
                        }
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── principles ── */}
        <section className="section-dark principles" id="principles" aria-labelledby="principles-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> What I care about
              </span>
              <span className="index">09 / 12</span>
            </div>
            <div className="principles-header">
              <h2 className="display display-md principles-title" id="principles-title">
                <span className="line-mask">
                  <span style={cssVars({ "--i": 0 })}>How I</span>
                </span>
                <span className="line-mask">
                  <span style={cssVars({ "--i": 1 })}>
                    <span>work.</span>
                  </span>
                </span>
              </h2>
              <p className="principles-note reveal">
                Not a testimonials wall. Three working rules that shape everything
                above.
              </p>
            </div>
            <div className="principles-grid stagger">
              {principles.map(([number, title, copy]) => (
                <article className="principle-card" key={number}>
                  <span className="principle-no">{number}</span>
                  <div>
                    <h3 className="principle-title">{title}</h3>
                    <p className="principle-copy">{copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── resume & experience ── */}
        <section className="section-dark resume-section" id="resume" aria-labelledby="resume-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> Resume / profile
              </span>
              <span className="index">10 / 12</span>
            </div>
            <div className="resume-layout">
              <div className="resume-copy reveal">
                <span className="resume-overline">{resumeSummary}</span>
                <h2 className="display display-md resume-title" id="resume-title">
                  <span className="line-mask">
                    <span style={cssVars({ "--i": 0 })}>Make the</span>
                  </span>
                  <span className="line-mask">
                    <span style={cssVars({ "--i": 1 })}>
                      <span>next</span> build
                    </span>
                  </span>
                  <span className="line-mask">
                    <span style={cssVars({ "--i": 2 })}>obvious.</span>
                  </span>
                </h2>
                <p className="resume-intro">
                  Download a complete text resume covering all 5 shipped products
                  (ROSE Automation, BlueFlame, ProposeAI, Aura AI, Fixerpro), technical
                  skills, and engineering history.
                </p>
                <button
                  className="resume-download"
                  type="button"
                  onClick={handleResumeDownload}
                  data-magnetic
                >
                  <span>Download profile</span>
                  <Download size={17} aria-hidden="true" />
                </button>
                <p className="resume-note">
                  TXT profile · synced with all 5 projects · instant download
                </p>
              </div>
              <div className="resume-sheet-wrap reveal reveal-delay-1">
                <div className="resume-sheet">
                  <div className="resume-sheet-top">
                    <span>Praveen / 2026</span>
                    <span>Profile 01</span>
                  </div>
                  <p className="resume-sheet-name">PRAVEEN</p>
                  <p className="resume-sheet-role">FULL-STACK &amp; AI SYSTEMS DEVELOPER</p>
                  <div className="resume-sheet-rule" />
                  <div className="resume-sheet-grid">
                    <div>
                      <span>Shipped</span>
                      <b>
                        ROSE · BlueFlame
                        <br />
                        ProposeAI · Aura
                        <br />
                        Fixerpro
                      </b>
                    </div>
                    <div>
                      <span>Core Stack</span>
                      <b>
                        Node · Python
                        <br />
                        React · TypeScript
                        <br />
                        Postgres · Mongo
                      </b>
                    </div>
                  </div>
                  <div className="resume-sheet-foot">
                    <span className="resume-live-dot" aria-hidden="true" /> Available
                    for Q4 2026 work <span aria-hidden="true">↗</span>
                  </div>
                </div>
                <span className="resume-orbit resume-orbit-a" aria-hidden="true" />
                <span className="resume-orbit resume-orbit-b" aria-hidden="true" />
              </div>
            </div>

            {/* Experience timeline from portfolio.ts */}
            <div className="experience-block reveal" aria-label="Experience timeline">
              <div className="experience-head">
                <span className="resume-overline">Track record</span>
                <span className="experience-count">0{experience.length} chapters</span>
              </div>
              <div className="experience-list">
                {experience.map((item) => (
                  <article className="experience-row" key={`${item.company}-${item.period}`}>
                    <div className="experience-meta">
                      <span className="experience-period">{item.period}</span>
                      <span className="experience-location">{item.location}</span>
                    </div>
                    <div className="experience-body">
                      <h3>
                        {item.role} <span>/ {item.company}</span>
                      </h3>
                      <p>{item.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── contact ── */}
        <section className="section-cream contact" id="contact" aria-labelledby="contact-title">
          <div className="max-frame">
            <div className="section-bar eyebrow">
              <span className="label">
                <span className="at-annotation">P/</span> Let&apos;s make something
              </span>
              <span className="index">11 / 12</span>
            </div>
            <div className="contact-grid">
              <div>
                <h2 className="display display-lg contact-title" id="contact-title">
                  <span className="line-mask">
                    <span style={cssVars({ "--i": 0 })}>Let&apos;s get</span>
                  </span>
                  <span className="line-mask">
                    <span className="accent" style={cssVars({ "--i": 1 })}>
                      in
                    </span>
                  </span>
                  <span className="line-mask">
                    <span style={cssVars({ "--i": 2 })}>touch.</span>
                  </span>
                </h2>
                <p className="contact-copy reveal">{contactCopy.copy}</p>
                <div className="contact-direct">
                  <a className="contact-email" href={`mailto:${EMAIL}`}>
                    {EMAIL}
                  </a>
                  <button
                    type="button"
                    className="contact-copy-btn"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                  >
                    <Copy size={13} aria-hidden="true" /> Copy email
                  </button>
                </div>
                <span className="contact-prop" aria-hidden="true">
                  ◒
                </span>
              </div>

              <form className="contact-form reveal reveal-delay-1" onSubmit={handleSubmit} noValidate>
                <div className="form-intro">
                  <span>Start a project</span>
                  <span>Reply {contactCopy.replyTime}</span>
                </div>
                <div className="form-fields">
                  <div className="field">
                    <label htmlFor="name">Full name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Your name"
                      value={formValues.name}
                      onChange={(e) => {
                        setFormValues((prev) => ({ ...prev, name: e.target.value }));
                        if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      aria-invalid={Boolean(formErrors.name)}
                      required
                    />
                    {formErrors.name && <span className="field-error">{formErrors.name}</span>}
                  </div>
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="email">Email</label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="you@company.com"
                        value={formValues.email}
                        onChange={(e) => {
                          setFormValues((prev) => ({ ...prev, email: e.target.value }));
                          if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        aria-invalid={Boolean(formErrors.email)}
                        required
                      />
                      {formErrors.email && <span className="field-error">{formErrors.email}</span>}
                    </div>
                    <div className="field">
                      <label htmlFor="phone">Phone</label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="Optional"
                        value={formValues.phone}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, phone: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="message">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      placeholder="What are you trying to build?"
                      value={formValues.message}
                      onChange={(e) => {
                        setFormValues((prev) => ({ ...prev, message: e.target.value }));
                        if (formErrors.message) setFormErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      aria-invalid={Boolean(formErrors.message)}
                      required
                    />
                    {formErrors.message && <span className="field-error">{formErrors.message}</span>}
                  </div>
                </div>
                <div className="form-actions-row">
                  <button className="signal-button form-submit" type="submit" data-magnetic>
                    {submittedBrief ? (
                      <>
                        Prepared <Check size={16} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Prepare brief <ArrowUpRight size={17} aria-hidden="true" />
                      </>
                    )}
                  </button>
                  {submittedBrief && (
                    <button
                      type="button"
                      className="form-reset-btn"
                      onClick={handleResetContact}
                    >
                      <RotateCcw size={14} aria-hidden="true" /> Reset
                    </button>
                  )}
                </div>
                {submittedBrief && (
                  <div className="form-success-panel" role="status">
                    <p className="form-success">
                      <Check size={14} aria-hidden="true" /> Brief validated for{" "}
                      <strong>{submittedBrief.name}</strong>. Open your email client or
                      copy it directly:
                    </p>
                    <div className="form-success-actions">
                      <a
                        className="form-mailto-btn"
                        href={buildMailtoHref(submittedBrief)}
                      >
                        <Mail size={14} aria-hidden="true" /> Open in Mail App
                      </a>
                      <button
                        type="button"
                        className="form-copy-brief-btn"
                        onClick={handleCopyBrief}
                      >
                        <Copy size={14} aria-hidden="true" /> Copy brief
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* ── close ── */}
        <section className="section-dark final-cta" id="final-cta" aria-labelledby="final-cta-title">
          <div className="final-cta-bg" aria-hidden="true">
            <div className="final-cta-glow final-cta-glow-1" />
            <div className="final-cta-glow final-cta-glow-2" />
            <div className="final-cta-grid" />
            <div className="final-cta-scan" />
            <div className="final-cta-stars">
              {Array.from({ length: 36 }).map((_, i) => (
                <span key={i} className="final-cta-star" style={cssVars({ "--si": i })} />
              ))}
            </div>
          </div>

          <div className="max-frame final-cta-frame">
            <div className="final-cta-top eyebrow">
              <span className="final-cta-tag">
                <span className="final-cta-tag-dot" />
                P/ closing signal
              </span>
              <span className="final-cta-counter">12 / 12 · end of scroll</span>
            </div>

            <div className="final-cta-body">
              <div className="final-cta-headline-wrap">
                <p className="final-cta-pre reveal">
                  <span className="final-cta-pre-mark">◐</span>
                  Ready when you are
                </p>
                <h2 className="final-cta-title" id="final-cta-title">
                  <span className="char-mask" style={cssVars({ "--cs": 0 })}>
                    {splitChars("Have", 0)}
                  </span>{" "}
                  <span className="char-mask" style={cssVars({ "--cs": 1 })}>
                    {splitChars("something", 1)}
                  </span>
                  <br />
                  <span className="char-mask" style={cssVars({ "--cs": 2 })}>
                    <span className="final-cta-accent">{splitChars("worth", 2)}</span>
                  </span>{" "}
                  <span className="char-mask" style={cssVars({ "--cs": 3 })}>
                    {splitChars("building?", 3)}
                  </span>
                </h2>
              </div>

              <div className="final-cta-side reveal reveal-delay-1">
                <p className="final-cta-pitch">
                  A short email is enough. Send a sketch, a brief, or a half-formed
                  idea — I&apos;ll come back with a sharp take within 48 hours.
                </p>

                <div className="final-cta-actions">
                  <a className="final-cta-button" href={`mailto:${EMAIL}`} data-magnetic>
                    <span className="final-cta-button-label">
                      Email me directly
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </span>
                    <span className="final-cta-button-pulse" />
                    <span className="final-cta-button-shine" />
                  </a>
                  <a
                    className="final-cta-button final-cta-button-ghost"
                    href="#projects"
                    data-magnetic
                  >
                    <span className="final-cta-button-label">
                      Re-read the work
                      <ArrowDownRight size={16} aria-hidden="true" />
                    </span>
                  </a>
                </div>

                <ul className="final-cta-links">
                  <li>
                    <a href={`mailto:${EMAIL}`} data-magnetic>
                      <span className="final-cta-link-key">Email</span>
                      <span className="final-cta-link-val">{EMAIL}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={`https://github.com/${GITHUB_USER}`}
                      target="_blank"
                      rel="noreferrer"
                      data-magnetic
                    >
                      <span className="final-cta-link-key">GitHub</span>
                      <span className="final-cta-link-val">@{GITHUB_USER}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://ai-veorose-studio.onrender.com"
                      target="_blank"
                      rel="noreferrer"
                      data-magnetic
                    >
                      <span className="final-cta-link-key">ROSE Studio</span>
                      <span className="final-cta-link-val">automation · 2026</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="final-cta-meta">
              <div className="final-cta-meta-cell">
                <span className="final-cta-meta-key">Status</span>
                <span className="final-cta-meta-val final-cta-meta-live">
                  <span className="final-cta-meta-dot" />
                  Available for Q4 2026
                </span>
              </div>
              <div className="final-cta-meta-cell">
                <span className="final-cta-meta-key">Reply time</span>
                <span className="final-cta-meta-val">{contactCopy.replyTime}</span>
              </div>
              <div className="final-cta-meta-cell">
                <span className="final-cta-meta-key">Time zone</span>
                <span className="final-cta-meta-val">{contactCopy.timezone}</span>
              </div>
              <div className="final-cta-meta-cell">
                <span className="final-cta-meta-key">Engagement</span>
                <span className="final-cta-meta-val">{contactCopy.engagement}</span>
              </div>
            </div>

            <div className="final-cta-line" />
          </div>
        </section>
      </main>

      <footer className="section-dark site-footer">
        <div className="max-frame">
          <div className="footer-main">
            <div className="footer-signature">
              <div className="footer-mark" aria-hidden="true">
                P/
              </div>
              <p className="footer-name">Praveen</p>
              <span className="footer-role">
                Full-stack developer / AI product builder
              </span>
            </div>
            <div>
              <h2 className="footer-heading">Selected work</h2>
              <ul className="footer-list">
                {footerWorkLinks.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} target="_blank" rel="noreferrer">
                      {item.label} <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="footer-heading">Contact</h2>
              <ul className="footer-list">
                <li>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </li>
                <li>{about.location} / remote worldwide</li>
                <li>{contactCopy.timezone}</li>
              </ul>
            </div>
          </div>
          <div className="shape-strip" aria-hidden="true">
            <span className="shape-cross">×</span>
            <span className="shape-dots">•••</span>
            <span className="shape-blob">●</span>
            <span className="shape-ring">○</span>
            <span className="shape-zig">〰</span>
            <span className="shape-bow">◆</span>
            <span className="shape-triangle">△</span>
            <span className="shape-pink">◎</span>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Praveen Manoharan / Built with care</span>
            <span>
              <strong>P/</strong> Full-stack portfolio · 2026
            </span>
          </div>
        </div>
      </footer>

      {/* ── Project Detail Modal ── */}
      <Dialog
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null);
        }}
      >
        <DialogContent className="portfolio-dialog sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedProject && (
            <>
              <DialogHeader>
                <div className="portfolio-dialog-eyebrow">
                  <span>{selectedProject.index}</span>
                  <span>{selectedProject.tag}</span>
                  <span>{selectedProject.context}</span>
                </div>
                <DialogTitle className="portfolio-dialog-title">
                  {selectedProject.name} — {selectedProject.title}
                </DialogTitle>
                <DialogDescription className="portfolio-dialog-desc">
                  {selectedProject.overview}
                </DialogDescription>
              </DialogHeader>

              {selectedProject.gallery && selectedProject.gallery.length > 0 && (
                <div className="portfolio-dialog-gallery">
                  <div className="portfolio-dialog-stage">
                    <img
                      src={
                        selectedProject.gallery[activeGalleryIndex]?.src ||
                        selectedProject.image
                      }
                      alt={`${selectedProject.name} — ${
                        selectedProject.gallery[activeGalleryIndex]?.caption || "preview"
                      }`}
                    />
                  </div>
                  {selectedProject.gallery.length > 1 && (
                    <div className="portfolio-dialog-thumbs" role="tablist" aria-label="Screenshots">
                      {selectedProject.gallery.map((shot, idx) => (
                        <button
                          key={shot.src}
                          type="button"
                          role="tab"
                          aria-selected={activeGalleryIndex === idx}
                          className={
                            activeGalleryIndex === idx
                              ? "portfolio-dialog-thumb is-active"
                              : "portfolio-dialog-thumb"
                          }
                          onClick={() => setActiveGalleryIndex(idx)}
                        >
                          <img src={shot.src} alt={shot.caption} />
                          <span>{shot.caption}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="portfolio-dialog-grid">
                <div>
                  <h4 className="portfolio-dialog-heading">Key features</h4>
                  <ul className="portfolio-dialog-list">
                    {selectedProject.keyFeatures.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                </div>

                <div className="portfolio-dialog-meta-col">
                  <div>
                    <h4 className="portfolio-dialog-heading">Role</h4>
                    <p className="portfolio-dialog-text">{selectedProject.role}</p>
                  </div>

                  <div>
                    <h4 className="portfolio-dialog-heading">Evidence &amp; metrics</h4>
                    <div className="portfolio-dialog-evidence">
                      {selectedProject.evidence.map(([k, v]) => (
                        <div key={k} className="portfolio-dialog-evidence-item">
                          <b>{k}</b>
                          <span>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="portfolio-dialog-heading">Tech stack</h4>
                    <div className="portfolio-dialog-tags">
                      {selectedProject.techStack.map((tech) => (
                        <span key={tech} className="portfolio-dialog-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="portfolio-dialog-actions">
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="portfolio-dialog-btn is-secondary"
                >
                  <Github size={15} aria-hidden="true" /> GitHub Repository
                </a>
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="portfolio-dialog-btn is-primary"
                  >
                    <ExternalLink size={15} aria-hidden="true" />{" "}
                    {selectedProject.liveLabel
                      ? `Open ${selectedProject.liveLabel}`
                      : "Open Live App"}
                  </a>
                )}
                {selectedProject.secondaryUrl && (
                  <a
                    href={selectedProject.secondaryUrl.href}
                    target="_blank"
                    rel="noreferrer"
                    className="portfolio-dialog-btn is-secondary"
                  >
                    <ArrowUpRight size={15} aria-hidden="true" />{" "}
                    {selectedProject.secondaryUrl.label}
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Experiment Case Study Modal ── */}
      <Dialog
        open={Boolean(selectedExperiment)}
        onOpenChange={(open) => {
          if (!open) setSelectedExperiment(null);
        }}
      >
        <DialogContent className="portfolio-dialog sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedExperiment && (
            <>
              <DialogHeader>
                <div className="portfolio-dialog-eyebrow">
                  <span>{selectedExperiment.number}</span>
                  <span>{selectedExperiment.label}</span>
                  <span>{selectedExperiment.stack}</span>
                </div>
                <DialogTitle className="portfolio-dialog-title">
                  {selectedExperiment.title}
                </DialogTitle>
                <DialogDescription className="portfolio-dialog-desc">
                  {selectedExperiment.copy}
                </DialogDescription>
              </DialogHeader>

              {selectedExperiment.image && (
                <div className="portfolio-dialog-stage">
                  <img
                    src={selectedExperiment.image}
                    alt={`${selectedExperiment.title} preview`}
                  />
                </div>
              )}

              <div className="portfolio-dialog-case">
                <div>
                  <h4 className="portfolio-dialog-heading">Problem</h4>
                  <p className="portfolio-dialog-text">{selectedExperiment.problem}</p>
                </div>
                <div>
                  <h4 className="portfolio-dialog-heading">Architecture</h4>
                  <p className="portfolio-dialog-text">{selectedExperiment.architecture}</p>
                </div>
                <div>
                  <h4 className="portfolio-dialog-heading">Outcome</h4>
                  <p className="portfolio-dialog-text">{selectedExperiment.outcome}</p>
                </div>
              </div>

              <div className="portfolio-dialog-actions">
                <a
                  href={selectedExperiment.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="portfolio-dialog-btn is-secondary"
                >
                  <Github size={15} aria-hidden="true" /> View Source
                </a>
                {selectedExperiment.liveUrl && (
                  <a
                    href={selectedExperiment.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="portfolio-dialog-btn is-primary"
                  >
                    <ExternalLink size={15} aria-hidden="true" /> Open Live
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Now Note Modal ── */}
      <Dialog
        open={Boolean(selectedNow)}
        onOpenChange={(open) => {
          if (!open) setSelectedNow(null);
        }}
      >
        <DialogContent className="portfolio-dialog sm:max-w-lg">
          {selectedNow && (
            <>
              <DialogHeader>
                <div className="portfolio-dialog-eyebrow">
                  <span>NOW / {selectedNow.label}</span>
                  <span>{selectedNow.updated}</span>
                </div>
                <DialogTitle className="portfolio-dialog-title">
                  {selectedNow.noteTitle}
                </DialogTitle>
                <DialogDescription className="portfolio-dialog-desc">
                  {selectedNow.summary}
                </DialogDescription>
              </DialogHeader>
              <div className="portfolio-dialog-case">
                {selectedNow.noteBody.map((para, idx) => (
                  <p key={idx} className="portfolio-dialog-text">
                    {para}
                  </p>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Beyond Code Story Modal ── */}
      <Dialog
        open={Boolean(selectedBeyond)}
        onOpenChange={(open) => {
          if (!open) setSelectedBeyond(null);
        }}
      >
        <DialogContent className="portfolio-dialog sm:max-w-lg">
          {selectedBeyond && (
            <>
              <DialogHeader>
                <div className="portfolio-dialog-eyebrow">
                  <span>{selectedBeyond.number}</span>
                  <span>{selectedBeyond.label}</span>
                  <span>/{selectedBeyond.title}</span>
                </div>
                <DialogTitle className="portfolio-dialog-title">
                  {selectedBeyond.storyTitle}
                </DialogTitle>
                <DialogDescription className="portfolio-dialog-desc">
                  {selectedBeyond.copy}
                </DialogDescription>
              </DialogHeader>
              {selectedBeyond.image && (
                <div className="portfolio-dialog-stage">
                  <img
                    src={selectedBeyond.image}
                    alt={selectedBeyond.imageAlt}
                  />
                </div>
              )}
              <div className="portfolio-dialog-case">
                {selectedBeyond.storyBody.map((para, idx) => (
                  <p key={idx} className="portfolio-dialog-text">
                    {para}
                  </p>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
