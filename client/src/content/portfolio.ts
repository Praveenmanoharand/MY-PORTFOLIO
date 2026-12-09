/*
  Shared portfolio content — single source of truth imported across pages and components.
*/

export const GITHUB_USER = "Praveenmanoharand";
export const EMAIL = "praveenmanoharan.dev@gmail.com";

export const githubUrl = (user = GITHUB_USER) =>
  `https://github.com/${user}`;

export const mailTo = (email = EMAIL) => `mailto:${email}`;

/* ── services ─────────────────────────────────────────── */

export const services: Array<[string, string, string]> = [
  [
    "01",
    "Product architecture",
    "Deciding the shape of a product up front — data, states, boundaries — so features can be added later without a rewrite.",
  ],
  [
    "02",
    "Interface engineering",
    "Interfaces that stay fast and legible on a bad connection: real loading states, real empty states, real keyboard support.",
  ],
  [
    "03",
    "Full-stack delivery",
    "Wiring the screen to the service. Auth, persistence, background work, and the deploy that puts it in front of users.",
  ],
  [
    "04",
    "AI & automation pipelines",
    "Multi-model LLM routing, deterministic media processing, and zero-touch schedulers that recover cleanly when external APIs fail.",
  ],
  [
    "05",
    "Technical direction",
    "Choosing the boring, reliable option on purpose, and cutting scope until a first version can actually ship.",
  ],
];

/* ── projects (ordered #1..#5) ────────────────────────── */

export type Project = {
  index: string;
  slug: string;
  name: string;
  tag: string;
  category: "ai" | "saas" | "automation";
  context: string;
  title: string;
  description: string;
  overview: string;
  href: string;
  liveUrl?: string;
  liveLabel?: string;
  githubUrl: string;
  secondaryUrl?: { label: string; href: string };
  image: string;
  gallery?: Array<{ src: string; caption: string }>;
  accent: "cobalt" | "tomato" | "lime";
  figureTag: string;
  stack: string;
  techStack: string[];
  role: string;
  keyFeatures: string[];
  evidence: Array<[string, string]>;
};

export const projects: Project[] = [
  {
    index: "01",
    slug: "rose-automation",
    name: "ROSE Automation",
    tag: "AI Automation / 24/7 Pipeline",
    category: "automation",
    context: "Autonomous publishing studio",
    title: "Autonomous AI Shorts studio & 24/7 publishing engine.",
    description:
      "Zero-framework Node.js studio console (40 API routes) running twice-daily IST slot scheduling, Gemini + OpenRouter script synthesis, Wikimedia archival scoring, edge-tts Tamil narration, FFmpeg 1080x1920 compilation, and YouTube Data API v3 uploads.",
    overview:
      "Built to run @HiddenTamilHistory autonomously without manual editing. A local 24/7 Windows supervisor guards port 8080 and Chrome CDP while a GitHub Actions catch-up workflow shares deduplication vaults via Git so morning (08:30 IST) and evening (19:30 IST) Shorts never double-post or drop.",
    href: "https://ai-veorose-studio.onrender.com",
    liveUrl: "https://ai-veorose-studio.onrender.com",
    githubUrl: "https://github.com/Praveenmanoharand/ROSE-Error404mee",
    secondaryUrl: {
      label: "YouTube @HiddenTamilHistory",
      href: "https://www.youtube.com/channel/UCTsfOG18lh_9SJWRV_0yaSQ",
    },
    image: "/projects/rose-studio.png",
    gallery: [
      { src: "/projects/rose-studio.png", caption: "Studio Console" },
      { src: "/projects/rose-autopilot.png", caption: "Autopilot & Slots" },
      { src: "/projects/rose-home.png", caption: "Pipeline Overview" },
    ],
    accent: "lime",
    figureTag: "Studio console · 40 API routes",
    stack: "Node.js 22 · Gemini · FFmpeg · edge-tts · YouTube API",
    techStack: [
      "Node.js 22",
      "Python 3.12 (edge-tts)",
      "FFmpeg / FFprobe",
      "Google Gemini API",
      "OpenRouter Fallback",
      "YouTube Data API v3",
      "Chrome CDP / Puppeteer",
      "GitHub Actions",
      "Telegram Bot API",
    ],
    role: "Architecture, slot scheduler, FFmpeg compiler, 24/7 supervisor",
    keyFeatures: [
      "Dual-mode 08:30 AM & 07:30 PM IST slot scheduler with slot_locks.json deduplication and GitHub Actions catch-up recovery.",
      "Double-check anti-duplication vault blocking repeated historical topics, entities, or Wikimedia URLs.",
      "Automated 1080x1920 documentary compiler: 10–12 scene Tamil script, Wikimedia photo scoring, edge-tts narration, FFmpeg zoompan + xfade + loudnorm BGM.",
      "24/7 Windows zero-touch supervisor with 15s health checks, AC anti-sleep guard, multi-account Google Flow credit rotation, Telegram alerts, and 72h video auto-purge.",
    ],
    evidence: [
      ["Pipeline", "1080×1920 Shorts · 08:30 & 19:30 IST"],
      ["Reliability", "40 API routes · 24/7 supervisor + GH Actions"],
    ],
  },
  {
    index: "02",
    slug: "blueflame",
    name: "BlueFlame",
    tag: "AI SaaS / Dual Portal",
    category: "saas",
    context: "Guest & studio admin platform",
    title: "Privacy-first AI event photo delivery & live camera tethering.",
    description:
      "Dual-portal photography SaaS pairing a live Guest Portal (blue-flame-rho.vercel.app) for in-browser 128-D face-api.js selfie matching with a Studio Admin Portal (blue-flame-rho.vercel.app/admin) for event creation, QR links, DSLR FTP tethering, album proofing, and Razorpay billing.",
    overview:
      "Built as two dedicated web portals backed by a privacy-first split architecture. Guests open the Guest Website to scan their face locally in browser memory — only a 128-float descriptor vector hits the server for squared L2 matching, never raw selfies. Photographers manage events, live DSLR watch-folder/FTP port 2121 ingestion, client proofing, and R2/S3 storage in the Studio Admin Portal.",
    href: "https://blue-flame-rho.vercel.app/",
    liveUrl: "https://blue-flame-rho.vercel.app/",
    liveLabel: "Guest Portal",
    githubUrl: "https://github.com/Praveenmanoharand/Blue-Flame",
    secondaryUrl: {
      label: "Studio Admin Portal",
      href: "https://blue-flame-rho.vercel.app/admin",
    },
    image: "/projects/blueflame-admin.png",
    gallery: [
      { src: "/projects/blueflame-admin.png", caption: "BlueFlame Studio & Portal" },
      { src: "/projects/blueflame-guest.jpg", caption: "Guest Selfie Portal" },
      { src: "/projects/blueflame-og.png", caption: "Platform Overview" },
    ],
    accent: "cobalt",
    figureTag: "Guest & Admin portals · 128-D matching",
    stack: "Node.js · face-api.js · Postgres · Cloudflare R2 · Razorpay",
    techStack: [
      "Node.js 18+",
      "@vladmandic/face-api",
      "TensorFlow.js",
      "PostgreSQL (vl_kv)",
      "Cloudflare R2 / AWS SigV4",
      "ftp-srv (Port 2121)",
      "Razorpay Subscriptions",
      "Cloudflared Tunnel",
      "Vercel",
    ],
    role: "Full-stack architecture, Guest & Admin portals, L2 matcher, FTP bridge, billing",
    keyFeatures: [
      "Guest Portal (blue-flame-rho.vercel.app): in-browser 128-D selfie matching via face-api.js and server Float32Array L2 distance thresholds (0.48 / 0.55 / 0.62) with zero selfie uploads.",
      "Studio Admin Portal (blue-flame-rho.vercel.app/admin): multi-studio isolation, event creation, permanent QR links, custom watermarks, and Razorpay Pro/Studio billing.",
      "Live DSLR camera tethering via watch-folder.js and built-in FTP bridge (port 2121, BF-XXX-XXX pair codes) with SHA-256 multi-camera deduplication.",
      "Client album proofing portal with optional PIN lock, favorite selection, per-photo notes, Lightroom filename export, CSV, and ZIP download.",
    ],
    evidence: [
      ["Portals", "Guest (/) + Studio Admin (/admin) live"],
      ["Privacy", "Zero-upload 128-D vector · DSLR FTP 2121"],
    ],
  },
  {
    index: "03",
    slug: "proposeai",
    name: "ProposeAI",
    tag: "AI SaaS / Live",
    category: "ai",
    context: "Client delivery platform",
    title: "Turn four project inputs into a client-ready PDF proposal.",
    description:
      "Flask + MongoDB + Tailwind SaaS workspace that converts client name, goal, timeline, and budget into structured JSON proposals via OpenRouter, with +/-20% one-click scope refinement, browser & server PDF export, Gmail SMTP delivery, and UPI + OTP plans.",
    overview:
      "Streamlines freelance and agency scoping into a single workflow. Users enter four fields to generate an Executive Summary, Scope of Work, phased Milestones with cost allocation, and Investment Breakdown — then refine budget/scope on the fly, export crisp A4 PDFs, or email clients directly.",
    href: "https://proposal-ai-inky.vercel.app/",
    liveUrl: "https://proposal-ai-inky.vercel.app/",
    githubUrl: "https://github.com/Praveenmanoharand/Proposal_Ai",
    image: "/projects/proposeai-dashboard.png",
    gallery: [
      { src: "/projects/proposeai-dashboard.png", caption: "Proposal Workspace" },
      { src: "/projects/proposeai-hero.png", caption: "Landing Overview" },
      { src: "/projects/proposeai-login.png", caption: "Account & Auth" },
    ],
    accent: "tomato",
    figureTag: "Proposal generator · PDF & SMTP",
    stack: "Python · Flask · MongoDB · OpenRouter · Tailwind · fpdf2",
    techStack: [
      "Python / Flask",
      "MongoDB (PyMongo)",
      "OpenRouter JSON Mode",
      "Tailwind CSS",
      "html2pdf.js / jsPDF",
      "fpdf2",
      "Gmail SMTP",
      "Vercel",
    ],
    role: "Product architecture, AI JSON pipeline, dual PDF export, SaaS billing",
    keyFeatures: [
      "Structured AI proposal engine turning 4 brief inputs into Executive Summary, Scope of Work, Milestones, and Investment Breakdown with deterministic fallback.",
      "One-click +/-20% scope and budget refinement (/api/refine-proposal) plus saved proposal history (view, rename, delete).",
      "Dual PDF pipeline: browser A4 download via html2pdf.js and server-rendered PDF via fpdf2 emailed straight to clients over Gmail SMTP.",
      "Tiered quota & subscription system (Free 3/mo, Pro 100/mo, Agency unlimited) with UPI + 6-digit SMTP OTP verification.",
    ],
    evidence: [
      ["Export", "Browser A4 + server fpdf2 & SMTP delivery"],
      ["State", "Live on Vercel · Free / Pro / Agency tiers"],
    ],
  },
  {
    index: "04",
    slug: "aura-ai",
    name: "Aura AI",
    tag: "AI Assistant / Live",
    category: "ai",
    context: "Conversational workspace",
    title: "Dual-LLM conversational assistant & knowledge workspace.",
    description:
      "Flask + MongoDB conversational AI assistant configured for Vercel that retrieves top sections from a 226 KB knowledge base plus 12-turn conversation memory, routing chat requests to Groq first with automatic 5-model OpenRouter free-tier fallback.",
    overview:
      "Built for resilient conversational AI without single-provider downtime. Authenticates users with bcrypt, persists threads and base64 avatars in MongoDB, supports Web Speech voice input and TTS playback, and renders public read-only shared conversation views.",
    href: "https://chatbot-ai-one-green.vercel.app/",
    liveUrl: "https://chatbot-ai-one-green.vercel.app/",
    githubUrl: "https://github.com/Praveenmanoharand/Chatbot_ai",
    image: "/projects/aura-ai.png",
    gallery: [{ src: "/projects/aura-ai.png", caption: "Aura AI Assistant" }],
    accent: "cobalt",
    figureTag: "Groq + OpenRouter dual-LLM router",
    stack: "Python · Flask · MongoDB · Groq · OpenRouter · Web Speech",
    techStack: [
      "Python / Flask",
      "MongoDB (PyMongo)",
      "bcrypt",
      "Groq API (Llama 3.3 70B)",
      "OpenRouter 5-Model Fallback",
      "Vanilla JS / HTML / CSS",
      "Web Speech API",
      "Vercel",
    ],
    role: "Dual-LLM backend routing, auth & sessions, multi-page workspace UI",
    keyFeatures: [
      "Dual-LLM orchestration: Groq primary (llama-3.3-70b-versatile, mixtral-8x7b) with automatic OpenRouter fallback across 5 free-tier models.",
      "Knowledge-base context injection (226 KB AI Knowledge.txt) combined with 12-turn persistent conversation memory.",
      "Full conversation CRUD (pin, archive, search, JSON export) plus server-rendered public share pages (/shared/<conv_id>).",
      "bcrypt authentication, MongoDB avatar & notification persistence, Web Speech API voice input/TTS, and dark/light UI modes.",
    ],
    evidence: [
      ["Routing", "Groq primary + 5-model OpenRouter fallback"],
      ["State", "Live on Vercel · 12-turn context & voice I/O"],
    ],
  },
  {
    index: "05",
    slug: "fixerpro",
    name: "Fixerpro",
    tag: "E-Commerce SaaS / Live",
    category: "saas",
    context: "Zero-storage image validator",
    title: "Privacy-first Amazon & Etsy product image validator & fixer.",
    description:
      "Zero-image-storage SaaS pairing an HTML5 Canvas SPA with Python HTTP/Vercel handlers. Validates Amazon (#FFFFFF, >=1000px, 85% frame fill) and Etsy rules in browser memory, strips backgrounds via Poof.bg/remove.bg onto 2000px canvases, runs Gemini critiques, and verifies Razorpay Pro checkout.",
    overview:
      "Sellers lose time and conversions to rejected marketplace photos. Fixerpro checks compliance locally in browser memory without ever storing product images on disk, streams background removals through Python memory onto pure #FFFFFF 2000×2000 canvases, and exports bulk ZIPs cleanly.",
    href: "https://fixerpro.site/",
    liveUrl: "https://fixerpro.site/",
    githubUrl: "https://github.com/Praveenmanoharand/Fixerpro-web",
    secondaryUrl: {
      label: "Vercel Deployment",
      href: "https://market-pro-seven.vercel.app/",
    },
    image: "/projects/fixerpro-og.png",
    gallery: [
      { src: "/projects/fixerpro-og.png", caption: "Fixerpro Validator" },
      { src: "/projects/fixerpro-icon.png", caption: "Fixerpro Brand Mark" },
    ],
    accent: "lime",
    figureTag: "Zero-storage Canvas + Razorpay SaaS",
    stack: "Python · Supabase Postgres · HTML5 Canvas · Gemini · Razorpay",
    techStack: [
      "Python ThreadingHTTPServer",
      "Supabase PostgreSQL / SQLite",
      "HTML5 Canvas & JSZip",
      "Poof.bg & remove.bg APIs",
      "Google Gemini Interactions API",
      "Razorpay Checkout (HMAC-SHA256)",
      "Google One-Tap OAuth",
      "Vercel",
    ],
    role: "Full-stack build, Canvas validator, security hardening, Razorpay billing",
    keyFeatures: [
      "Client-side HTML5 Canvas compliance validation for Amazon (#FFFFFF white check, >=1000px / 2000px rec, 85% frame fill) and Etsy (>=1500px, 4:3) with zero image persistence.",
      "In-memory AI background removal (Poof.bg primary, remove.bg fallback) auto-composed onto 2000×2000 white canvases with bulk JSZip export and Gemini visual critiques.",
      "Hardened auth & API security: PBKDF2-HMAC-SHA256 (310k rounds), HttpOnly SameSite=Lax sessions, Google One-Tap OAuth, 30 req/min/IP rate limiter, and 34 unittest cases.",
      "Live Razorpay Pro checkout (INR 499 / 30-day plan) verified via hmac.compare_digest alongside dual Supabase PostgreSQL / SQLite WAL persistence.",
    ],
    evidence: [
      ["Privacy", "Zero image persistence · 34 unittest cases"],
      ["State", "Live at fixerpro.site · Razorpay Pro"],
    ],
  },
];

/* ── project filter options ───────────────────────────── */

export const projectFilters: Array<{ id: "all" | Project["category"]; label: string }> = [
  { id: "all", label: "All (05)" },
  { id: "automation", label: "Automation" },
  { id: "saas", label: "SaaS Platforms" },
  { id: "ai", label: "AI Products" },
];

/* ── experiments / engineering case studies ───────────── */

export type Experiment = {
  number: string;
  category: "frontend" | "backend" | "full-stack";
  label: string;
  title: string;
  stack: string;
  href: string;
  githubUrl: string;
  liveUrl?: string;
  image: string;
  copy: string;
  problem: string;
  architecture: string;
  outcome: string;
};

export const experiments: Experiment[] = [
  {
    number: "01",
    category: "backend",
    label: "Backend",
    title: "ROSE 24/7 Slot Scheduler & FFmpeg Compiler",
    stack: "Node.js 22 · FFmpeg · edge-tts · GH Actions",
    href: "https://github.com/Praveenmanoharand/ROSE-Error404mee",
    githubUrl: "https://github.com/Praveenmanoharand/ROSE-Error404mee",
    liveUrl: "https://ai-veorose-studio.onrender.com",
    image: "/projects/rose-autopilot.png",
    copy: "Twice-daily IST slot locking with Git-synced deduplication vaults, Wikimedia scoring, Tamil edge-tts narration, and 1080×1920 FFmpeg rendering.",
    problem:
      "Daily automated Shorts pipelines silently duplicate topics or skip slots when local machines reboot or API quotas dip.",
    architecture:
      "Combined a 20-second local slot scheduler and 24/7 Windows supervisor with Git-persisted slot_locks.json + tamil_history_vault.json and a GitHub Actions catch-up cron.",
    outcome:
      "Reliable twice-daily 08:30 & 19:30 IST publishing to @HiddenTamilHistory with automated 72h storage cleanup and Telegram alerting.",
  },
  {
    number: "02",
    category: "frontend",
    label: "Frontend",
    title: "BlueFlame In-Browser Face Descriptor Matcher",
    stack: "face-api.js · TensorFlow.js · Float32Array",
    href: "https://blue-flame-rho.vercel.app/",
    githubUrl: "https://github.com/Praveenmanoharand/Blue-Flame",
    liveUrl: "https://blue-flame-rho.vercel.app/",
    image: "/projects/blueflame-guest.jpg",
    copy: "Zero-upload guest selfie matching that extracts 128-float descriptors client-side so raw guest photos never leave the device.",
    problem:
      "Uploading event guest selfies to cloud servers creates privacy liability, extra bandwidth cost, and slow mobile capture UX.",
    architecture:
      "Bundled @vladmandic/face-api (TinyFaceDetector, 68 landmarks, FaceRecognitionNet) in the browser to compute a 128-D vector and match via squared L2 distance on the server.",
    outcome:
      "Sub-second gallery matching across strict/balanced/lenient thresholds with zero biometric image uploads.",
  },
  {
    number: "03",
    category: "backend",
    label: "Backend",
    title: "BlueFlame DSLR Watch-Folder & FTP Bridge",
    stack: "Node.js · ftp-srv · SHA-256 · Cloudflare R2",
    href: "https://blue-flame-rho.vercel.app/admin",
    githubUrl: "https://github.com/Praveenmanoharand/Blue-Flame",
    liveUrl: "https://blue-flame-rho.vercel.app/admin",
    image: "/projects/blueflame-admin.png",
    copy: "Live camera ingestion bridge pairing Canon/Sony/Nikon FTP transfers via BF-XXX-XXX codes with direct SigV4 R2 presigned uploads.",
    problem:
      "Event photographers shooting multi-camera setups need raw JPEGs to reach live guest galleries within seconds without manual imports.",
    architecture:
      "Built watch-folder.js and an embedded ftp-srv on port 2121 with SHA-256 deduplication, Postgres vl_kv indexing, and zero-dependency AWS SigV4 R2 presigning.",
    outcome:
      "Supports up to 25 MB uploads bypassing serverless body limits while auto-refreshing live guest galleries.",
  },
  {
    number: "04",
    category: "full-stack",
    label: "Full-stack",
    title: "ProposeAI JSON Engine & Dual PDF Pipeline",
    stack: "Flask · OpenRouter · fpdf2 · html2pdf.js",
    href: "https://proposal-ai-inky.vercel.app/",
    githubUrl: "https://github.com/Praveenmanoharand/Proposal_Ai",
    liveUrl: "https://proposal-ai-inky.vercel.app/",
    image: "/projects/proposeai-hero.png",
    copy: "Prompt-driven JSON proposal generator with +/-20% budget refinement, matching browser & server A4 PDF rendering, and SMTP email delivery.",
    problem:
      "Freelancers waste hours reformatting scopes and revising pricing milestones when clients request quick budget adjustments.",
    architecture:
      "Structured OpenRouter JSON output (with deterministic fallback) feeds both html2pdf.js in the browser and fpdf2 + Gmail SMTP on Flask.",
    outcome:
      "Live SaaS with saved proposal history, client email delivery, and UPI + 6-digit OTP plan activation.",
  },
  {
    number: "05",
    category: "full-stack",
    label: "Full-stack",
    title: "Aura AI Dual-LLM Fallback & Voice Workspace",
    stack: "Flask · Groq · OpenRouter · Web Speech API",
    href: "https://chatbot-ai-one-green.vercel.app/",
    githubUrl: "https://github.com/Praveenmanoharand/Chatbot_ai",
    liveUrl: "https://chatbot-ai-one-green.vercel.app/",
    image: "/projects/aura-ai.png",
    copy: "Low-latency Groq primary routing with 5-model OpenRouter fallback, 226 KB knowledge injection, 12-turn memory, and shareable threads.",
    problem:
      "Single-provider free LLM endpoints hit rate limits mid-conversation and lose context across page reloads.",
    architecture:
      "Flask router injects relevant sections from AI Knowledge.txt + last 12 turns, tries Groq models first, and transparently falls back across OpenRouter free-tier models.",
    outcome:
      "Persistent MongoDB threads with pin/archive/search, voice-to-text, TTS playback, and public /shared/<id> pages.",
  },
  {
    number: "06",
    category: "frontend",
    label: "Frontend",
    title: "Fixerpro Client-Side Canvas Image Validator",
    stack: "HTML5 Canvas · JSZip · Gemini Critique",
    href: "https://fixerpro.site/",
    githubUrl: "https://github.com/Praveenmanoharand/Fixerpro-web",
    liveUrl: "https://fixerpro.site/",
    image: "/projects/fixerpro-og.png",
    copy: "Zero-storage browser pixel inspection for Amazon & Etsy listing guidelines paired with 2000px white-canvas composition and bulk ZIP export.",
    problem:
      "Uploading high-res product catalogs for simple compliance checks is slow and exposes unreleased seller inventory.",
    architecture:
      "Inspects edge pixel whiteness (#FFFFFF), resolution, and 85% bounding-box fill directly in HTML5 Canvas memory, calling Python memory-only background removal only when needed.",
    outcome:
      "Instant marketplace compliance pass/fail reporting, Gemini visual critiques, and bulk ZIP export live at fixerpro.site.",
  },
];

export const experimentFilters = ["All", "Frontend", "Backend", "Full-stack"];

/* ── now / beyond / principles ────────────────────────── */

export type NowItem = {
  label: string;
  summary: string;
  noteTitle: string;
  noteBody: string[];
  updated: string;
};

export const nowItems: NowItem[] = [
  {
    label: "Building",
    summary:
      "Hardening ROSE Automation's multi-account Google Flow rotation and automated Shorts catch-up reliability on @HiddenTamilHistory.",
    noteTitle: "Zero-touch media automation in production",
    noteBody: [
      "ROSE runs twice daily at 08:30 AM and 07:30 PM IST. The hardest part of autonomous media isn't generating one good script — it's ensuring zero duplicate topics, clean FFmpeg audio normalization, and automatic recovery when a local machine sleeps or an upstream API throttles.",
      "Right now I'm tightening the Git-backed slot lock handoff between the Windows zero-touch supervisor and GitHub Actions so missed windows recover deterministically.",
    ],
    updated: "Q4 2026",
  },
  {
    label: "Shipping",
    summary:
      "Expanding BlueFlame's live DSLR FTP tethering and Cloudflare R2 presigned upload paths for high-volume event studios.",
    noteTitle: "Privacy-first event photography without server uploads",
    noteBody: [
      "Keeping guest selfies in the browser via @vladmandic/face-api solved the biggest trust barrier for studio clients: only a 128-float vector touches the backend.",
      "The current focus is making the local FTP bridge (port 2121) and R2 direct presigned upload path effortless for wedding photographers shooting multi-camera setups.",
    ],
    updated: "Q4 2026",
  },
  {
    label: "Refining",
    summary:
      "Improving Fixerpro's HTML5 Canvas compliance heuristics and ProposeAI's dual browser/server PDF layout parity.",
    noteTitle: "In-browser Canvas inspection & pixel-accurate PDFs",
    noteBody: [
      "For Fixerpro, validating Amazon's 85% frame fill and pure #FFFFFF background rules entirely in browser memory keeps latency near zero and guarantees zero image storage.",
      "On ProposeAI, keeping browser html2pdf.js previews visually aligned with server-generated fpdf2 attachments ensures emailed client PDFs look identical to the live preview.",
    ],
    updated: "Q4 2026",
  },
  {
    label: "Focus",
    summary:
      "Full-stack product engineering roles and select studio engagements where I can own architecture, UI, and production services.",
    noteTitle: "Available for Q4 2026 product work",
    noteBody: [
      "I work best with small, focused teams where one engineer can bridge system boundaries — designing the data model, shipping the backend APIs, and polishing the frontend interactions.",
      "Open to full-time full-stack/AI product engineering roles or focused product builds from India (UTC +05:30) for remote teams worldwide.",
    ],
    updated: "Q4 2026",
  },
];

export type BeyondItem = {
  number: string;
  label: string;
  title: string;
  copy: string;
  image: string;
  imageAlt: string;
  storyTitle: string;
  storyBody: string[];
};

export const beyondItems: BeyondItem[] = [
  {
    number: "01",
    label: "Motion",
    title: "Frame studies",
    copy: "Rendering short sequences, then scrubbing them by hand to feel where the timing sits.",
    image: "/beyond/motion.jpg",
    imageAlt: "Flowing luminous motion wave ribbons in deep cobalt and warm gold",
    storyTitle: "Timing comes from scrubbing, not easing presets",
    storyBody: [
      "When building interactive canvases or FFmpeg Ken Burns cuts in ROSE Automation, an animation feels right only when you step through it frame by frame.",
      "I keep easing curves tight and restraint high: motion should explain spatial change or pace attention, never delay an action.",
    ],
  },
  {
    number: "02",
    label: "Type",
    title: "Editorial layout",
    copy: "Hierarchy, optical spacing, and how much weight a single headline can carry.",
    image: "/beyond/type.jpg",
    imageAlt: "Swiss typographic grid with geometric paper blocks and golden ratio guides",
    storyTitle: "Swiss grids and tabular precision",
    storyBody: [
      "Most SaaS interfaces fail because every element shouts at the same volume. Using condensed display type for structure, monospace for telemetry, and generous negative space lets complex workflows stay calm.",
      "That obsession shows up in ProposeAI's A4 proposal layouts as much as in this portfolio.",
    ],
  },
  {
    number: "03",
    label: "Edit",
    title: "Video pacing",
    copy: "Cutting documentary Shorts and build timelapses — pacing visuals to spoken cadence.",
    image: "/beyond/edit.jpg",
    imageAlt: "Dark multi-track video editing timeline with waveform bars and red playhead",
    storyTitle: "From manual timelines to automated FFmpeg graphs",
    storyBody: [
      "Editing short-form history stories by hand taught me the exact rhythm of hook, visual transition, and narration pause.",
      "Those pacing rules became the blueprint for ROSE Automation's FFmpeg zoompan, xfade, and loudnorm audio-ducking pipeline.",
    ],
  },
  {
    number: "04",
    label: "Colour",
    title: "One-signal palettes",
    copy: "Systems built from high-contrast neutral surfaces and a single deliberate signal colour.",
    image: "/beyond/color.jpg",
    imageAlt: "Precision matte black colour dials and optical glass prism refracting light",
    storyTitle: "Restraint makes status legible",
    storyBody: [
      "When dark ink and warm paper carry 95% of the interface, a single high-chroma signal immediately communicates state, focus, and primary action.",
      "Fewer colour tokens also simplify accessibility contrast checks across both dense dashboards and editorial landing pages.",
    ],
  },
  {
    number: "05",
    label: "Photo",
    title: "Structure & light",
    copy: "Studying framing, white-balance compliance, and architectural geometry.",
    image: "/beyond/photo.jpg",
    imageAlt: "Precision camera aperture iris blades framed by viewfinder crop marks",
    storyTitle: "Why photography instincts shape software tools",
    storyBody: [
      "Understanding how real photographers tether DSLRs, cull hundreds of RAW frames, and proof client albums led directly to BlueFlame's FTP bridge and proofing workflow.",
      "Similarly, marketplace studio lighting rules informed Fixerpro's client-side Canvas background and frame-fill validator.",
    ],
  },
];

export const principles: Array<[string, string, string]> = [
  [
    "01",
    "Make the path obvious",
    "If someone has to guess what happens next, the interface has failed. I'd rather cut a feature than add an explanation.",
  ],
  [
    "02",
    "Make the details count",
    "Performance, accessibility, error states and edge cases are the work — not the polish pass after the work.",
  ],
  [
    "03",
    "Ship, then learn",
    "Get the riskiest part in front of real use early. Keep the version that makes the whole product simpler.",
  ],
];

/* ── site rail (in-page anchors on home) ──────────────── */

export const railSections: Array<[string, string]> = [
  ["top", "Start"],
  ["about", "About"],
  ["services", "Services"],
  ["projects", "Projects"],
  ["experiments", "Experiments"],
  ["now", "Now"],
  ["beyond-code", "Beyond code"],
  ["github-activity", "GitHub"],
  ["principles", "Notes"],
  ["resume", "Resume"],
  ["contact", "Contact"],
  ["final-cta", "Close"],
];

/* ── nav / footer link groups ─────────────────────────── */

export const navLinks: Array<{ id: string; label: string; num: string; to: string }> = [
  { id: "about", label: "About", num: "01", to: "/#about" },
  { id: "services", label: "Services", num: "02", to: "/#services" },
  { id: "projects", label: "Projects", num: "03", to: "/#projects" },
  { id: "experiments", label: "Experiments", num: "04", to: "/#experiments" },
  { id: "contact", label: "Contact", num: "05", to: "/#contact" },
];

export const footerWorkLinks = [
  { href: "https://ai-veorose-studio.onrender.com", label: "ROSE Automation" },
  { href: "https://blue-flame-rho.vercel.app/", label: "BlueFlame" },
  { href: "https://proposal-ai-inky.vercel.app/", label: "ProposeAI" },
  { href: "https://chatbot-ai-one-green.vercel.app/", label: "Aura AI" },
  { href: "https://fixerpro.site/", label: "Fixerpro" },
  { href: `https://github.com/${GITHUB_USER}`, label: "GitHub" },
];

/* ── about / bio ──────────────────────────────────────── */

export const about = {
  lead:
    "I'm a full-stack developer who spends most of his time turning complex workflows into products people can actually rely on.",
  body: [
    "That usually means starting further back than the screen — what the data really looks like, which failure states exist, and how the pipeline holds up under load. The interface gets clearer once that is settled.",
    "Across autonomous AI video studios, privacy-first photography SaaS, proposal generators, and e-commerce validators, I own the full loop from system architecture to production deploy.",
  ],
  stack: [
    "TypeScript",
    "React",
    "Node.js",
    "Python",
    "Flask",
    "PostgreSQL",
    "MongoDB",
    "FFmpeg",
  ],
  stats: [
    { no: "05", label: "Shipped products" },
    { no: "06", label: "Engineering labs" },
    { no: "14", label: "Core technologies" },
  ] as Array<{ no: string; label: string }>,
  location: "Tamil Nadu, IN",
  coords: ["10.79°N", "78.70°E"],
};

/* ── skills ───────────────────────────────────────────── */

export type Skill = {
  name: string;
  level: "expert" | "advanced" | "comfortable";
  group: "Frontend" | "Backend" | "AI & Media" | "Data & Infra";
};

export const skills: Skill[] = [
  { name: "TypeScript / JS", level: "expert", group: "Frontend" },
  { name: "React & Vite", level: "expert", group: "Frontend" },
  { name: "HTML5 Canvas", level: "advanced", group: "Frontend" },
  { name: "Tailwind CSS", level: "expert", group: "Frontend" },
  { name: "Node.js (HTTP / FTP)", level: "expert", group: "Backend" },
  { name: "Python & Flask", level: "expert", group: "Backend" },
  { name: "REST & Auth Flows", level: "expert", group: "Backend" },
  { name: "Razorpay & SMTP", level: "advanced", group: "Backend" },
  { name: "Gemini / Groq / OpenRouter", level: "expert", group: "AI & Media" },
  { name: "FFmpeg & edge-tts", level: "advanced", group: "AI & Media" },
  { name: "face-api.js / TF.js", level: "advanced", group: "AI & Media" },
  { name: "PostgreSQL & Supabase", level: "advanced", group: "Data & Infra" },
  { name: "MongoDB", level: "advanced", group: "Data & Infra" },
  { name: "Cloudflare R2 / Vercel / CI", level: "expert", group: "Data & Infra" },
];

export const skillLevels: Record<Skill["level"], string> = {
  expert: "Expert",
  advanced: "Advanced",
  comfortable: "Comfortable",
};

/* ── experience ───────────────────────────────────────── */

export type Experience = {
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
};

export const experience: Experience[] = [
  {
    role: "Creator & Systems Engineer",
    company: "ROSE Automation",
    period: "2026 — Present",
    location: "India / Autonomous",
    description:
      "Architected a 40-route Node.js studio, dual IST slot scheduler, FFmpeg 1080×1920 compiler, YouTube v3 publisher, and 24/7 supervisor + GitHub Actions catch-up.",
  },
  {
    role: "Full-Stack SaaS Architect",
    company: "BlueFlame & Fixerpro",
    period: "2025 — 2026",
    location: "Remote",
    description:
      "Built privacy-first browser-side AI products: 128-D face-api.js photo delivery with DSLR FTP tethering (BlueFlame) and zero-storage Canvas listing validation with Razorpay Pro billing (Fixerpro).",
  },
  {
    role: "AI Product Engineer",
    company: "ProposeAI & Aura AI",
    period: "2024 — 2026",
    location: "Remote",
    description:
      "Shipped Flask + MongoDB AI SaaS products on Vercel — structured OpenRouter proposal generation with dual PDF/SMTP delivery, and Groq + OpenRouter dual-LLM conversational routing.",
  },
  {
    role: "Full-Stack Developer",
    company: "Independent Product Studio",
    period: "2022 — 2024",
    location: "Tamil Nadu, IN",
    description:
      "Delivered responsive React & Node.js web apps, design systems, and automated backend workflows for small product teams.",
  },
];

/* ── resume / profile ─────────────────────────────────── */

export const resumeSummary =
  "A concise view of the work — I design the structure, build the interface, and stand up the AI and backend services behind it.";

export const resumeHighlights = [
  ["ROSE Automation", "Autonomous AI Shorts studio & 24/7 pipeline"],
  ["BlueFlame", "Privacy-first AI event photo delivery & FTP tethering"],
  ["ProposeAI", "AI business proposal generator & dual PDF delivery"],
  ["Aura AI", "Dual-LLM Groq + OpenRouter assistant"],
  ["Fixerpro", "Zero-storage Amazon/Etsy validator & Razorpay SaaS"],
];

/* ── contact ──────────────────────────────────────────── */

export const contactCopy = {
  lead: "Let's get in touch.",
  copy:
    "Got something in mind? Tell me what it needs to do and who it's for. A new AI product, a sharper interface, or a backend pipeline that has to hold up — all fair game.",
  replyTime: "≤ 48 hours",
  timezone: "UTC +05:30 · IST",
  engagement: "Full-time / Project",
};
