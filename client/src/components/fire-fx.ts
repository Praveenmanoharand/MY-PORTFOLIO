/*
  Smoke-trail fire reveal — raw WebGL, zero dependencies.
  The fire image is dim everywhere (red + black theme) and flares up only along the
  cursor's path as a soft, wavy, water/smoke-like trail that fades in ~1 second.
*/
export const FIRE = {
  brush: 0.085, // brush radius (fraction of hero height)
  linger: 1.0, // seconds for the trail to fade out
  refract: 0.05, // liquid distortion strength
  base: 0.16, // brightness of the fire where the cursor hasn't been
};

const IMG_ASPECT = 1672 / 941;

const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const NOISE = `
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .55*n(p)+.3*n(p*2.03)+.15*n(p*4.1);}
`;

/* pass 1: advect + fade the old trail with smoky noise flow, then add a soft brush segment */
const TRAIL_FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uPrev;uniform vec2 uA,uB;
uniform float uAspect,uRad,uStr,uDecay,uT,uDt;
varying vec2 v;${NOISE}
void main(){
  vec2 q=v*vec2(uAspect,1.);
  vec2 np=q*3.+uT*.15;float e=.01;
  vec2 flow=vec2(fbm(np+vec2(0.,e))-fbm(np-vec2(0.,e)),-(fbm(np+vec2(e,0.))-fbm(np-vec2(e,0.))))/(2.*e);
  vec2 uv=v-flow*vec2(1./uAspect,1.)*.0006*uDt*60.;
  float prev=max(texture2D(uPrev,uv).r*uDecay-.004,0.);
  vec2 pa=q-uA,ba=uB-uA;
  float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.);
  float d=length(pa-ba*t);
  float s=(1.-smoothstep(0.,uRad,d))*uStr;
  gl_FragColor=vec4(clamp(prev+s,0.,1.),0.,0.,1.);
}`;

/* pass 2: dim fire everywhere, full fire inside the (noise-warped, refracted) trail */
const SHOW_FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTrail,uFire;uniform vec2 uCover;
uniform float uT,uRefr,uBase,uAspect;
varying vec2 v;${NOISE}
float tr(vec2 p){return texture2D(uTrail,p).r;}
void main(){
  float t=tr(v);float e=.004;
  vec2 g=vec2(tr(v+vec2(e,0.))-tr(v-vec2(e,0.)),tr(v+vec2(0.,e))-tr(v-vec2(0.,e)));
  vec2 w=(vec2(n(v*6.+uT*.2),n(v*6.-uT*.2))-.5)*.006*t;
  vec2 uv=v+g*uRefr+w;
  vec3 f=texture2D(uFire,(uv-.5)*uCover+.5).rgb;
  float nn=fbm(v*vec2(uAspect,1.)*5.+uT*.12);
  float m=smoothstep(.06,.62,t*(.7+.6*nn)+(nn-.5)*.12*t);
  gl_FragColor=vec4(f*(uBase+1.05*m),1.);
}`;

type Prog = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null };

function makeProgram(gl: WebGLRenderingContext, fs: string): Prog | null {
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.bindAttribLocation(p, 0, "p");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  const cache: Record<string, WebGLUniformLocation | null> = {};
  return { p, u: (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
}

export function createFireFx(host: HTMLElement, canvas: HTMLCanvasElement, src: string) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const trailP = makeProgram(gl, TRAIL_FS), showP = makeProgram(gl, SHOW_FS);
  if (!trailP || !showP) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const tex = (w: number, h: number, data: ArrayBufferView | null) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };

  let fireTex = tex(1, 1, new Uint8Array([0, 0, 0, 255]));
  let rt: { t: WebGLTexture; f: WebGLFramebuffer }[] = [];
  let cur = 0, tw = 0, th = 0, aspect = 1;

  const freeTargets = () => rt.forEach((r) => { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); });

  const resize = () => {
    const r = host.getBoundingClientRect();
    const s = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75;
    const w = Math.max(2, Math.round(r.width * s)), h = Math.max(2, Math.round(r.height * s));
    canvas.width = w; canvas.height = h; aspect = w / h;
    freeTargets();
    tw = Math.max(96, w >> 2); th = Math.max(54, h >> 2);
    rt = [0, 1].map(() => {
      const t = tex(tw, th, null), f = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f };
    });
    cur = 0;
  };

  let px = 0.5, py = 0.5, cx = 0.5, cy = 0.5, moved = false, inside = false;

  const render = (now: number, dt: number) => {
    let str = 0, rad = FIRE.brush, speed = 0;
    const ax = px * aspect, bx = cx * aspect;
    if (moved) {
      speed = Math.hypot(bx - ax, cy - py) / Math.max(dt, 0.001);
      str = Math.min(0.22 + speed * 0.35, 0.9);
      rad = FIRE.brush * (0.8 + Math.min(speed, 2) * 0.25);
    }
    // pass 1 — trail
    const a = rt[cur], b = rt[1 - cur];
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
    gl.viewport(0, 0, tw, th);
    gl.useProgram(trailP.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t);
    gl.uniform1i(trailP.u("uPrev"), 0);
    gl.uniform2f(trailP.u("uA"), ax, py); gl.uniform2f(trailP.u("uB"), bx, cy);
    gl.uniform1f(trailP.u("uAspect"), aspect); gl.uniform1f(trailP.u("uRad"), rad);
    gl.uniform1f(trailP.u("uStr"), str);
    gl.uniform1f(trailP.u("uDecay"), Math.pow(0.02, dt / FIRE.linger));
    gl.uniform1f(trailP.u("uT"), now / 1000); gl.uniform1f(trailP.u("uDt"), dt);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    cur = 1 - cur;
    px = cx; py = cy;
    // pass 2 — display
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(showP.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rt[cur].t);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fireTex);
    gl.uniform1i(showP.u("uTrail"), 0); gl.uniform1i(showP.u("uFire"), 1);
    const cover: [number, number] = aspect > IMG_ASPECT ? [1, IMG_ASPECT / aspect] : [aspect / IMG_ASPECT, 1];
    gl.uniform2f(showP.u("uCover"), cover[0], cover[1]);
    gl.uniform1f(showP.u("uT"), now / 1000); gl.uniform1f(showP.u("uRefr"), FIRE.refract);
    gl.uniform1f(showP.u("uBase"), FIRE.base); gl.uniform1f(showP.u("uAspect"), aspect);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return moved;
  };

  // loop — runs only while there is a trail to animate (or on touch devices, a gentle auto path)
  const auto = matchMedia("(pointer: coarse)").matches;
  let raf = 0, last = 0, lastSplat = 0, userT = 0, visible = true, dead = false;

  const frame = (now: number) => {
    raf = 0;
    if (dead || !visible) return;
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    if (auto && now - userT > 1500) {
      const t = now / 1000;
      cx = 0.55 + 0.3 * Math.sin(t * 0.6); cy = 0.5 + 0.25 * Math.sin(t * 0.9 + 1);
      moved = true; inside = true;
    }
    if (render(now, dt)) lastSplat = now;
    moved = false;
    if (auto || now - lastSplat < FIRE.linger * 1000 + 700) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (raf || dead || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    cx = (e.clientX - r.left) / r.width; cy = 1 - (e.clientY - r.top) / r.height;
    if (!inside) { px = cx; py = cy; inside = true; }
    moved = true; userT = performance.now(); lastSplat = userT; kick();
  };
  const onLeave = () => { inside = false; };
  const onLost = (e: Event) => { e.preventDefault(); dead = true; host.removeAttribute("data-fx"); };

  const ro = new ResizeObserver(() => { if (dead) return; resize(); render(performance.now(), 0.016); });
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); });
  const img = new Image();
  img.onload = () => {
    if (dead) return;
    gl.deleteTexture(fireTex);
    fireTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, fireTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    render(performance.now(), 0.016);
    host.setAttribute("data-fx", "on");
    if (auto) kick();
  };
  img.onerror = () => { dead = true; cancelAnimationFrame(raf); host.removeAttribute("data-fx"); };
  img.src = src;

  resize();
  ro.observe(host); io.observe(host);
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      freeTargets(); gl.deleteTexture(fireTex);
      img.onload = null; img.onerror = null;
      gl.deleteBuffer(buf); gl.deleteProgram(trailP.p); gl.deleteProgram(showP.p);
    },
  };
}
