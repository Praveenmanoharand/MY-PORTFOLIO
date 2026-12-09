/*
  Button fire — raw WebGL, no deps. Hovering a hero button (data-magnetic) lights flames along the
  button's own rounded-rect outline (size follows the button). On leave the flames cool, rise and
  turn into smoke over ~1.5–2 s. Touch: a tap gives a ~0.6 s burst.
  Two channels in one low-res texture:  R = heat (fire)   G = smoke.
*/
export const BTN_FIRE = {
  rise: 0.22, // how fast flames climb (fraction of hero height per second)
  heatDecay: 1.9, // fire cools down (per second)
  smokeDecay: 0.9, // smoke lingers longer (per second)
  release: 0.8, // seconds for a button's flame source to die after the cursor leaves
  inside: 0.35, // flame strength ON the button face (lower = label stays readable)
};

const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const HP = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const NOISE = `
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .55*n(p)+.3*n(p*2.03)+.15*n(p*4.1);}
`;

const SIM_FS = `${HP}uniform sampler2D uPrev;uniform vec2 uRes,uTex,uL;uniform vec4 uB0,uB1;
uniform float uT,uDt,uRise,uDH,uDS,uIn;varying vec2 v;${NOISE}
float sd(vec2 p,vec4 b){vec2 q=abs(p-b.xy)-b.zw+vec2(b.w);return length(max(q,0.))+min(max(q.x,q.y),0.)-b.w;}
float src(vec4 b,float l,vec2 p){
  if(l<.01)return 0.;
  float d=sd(p,b);
  float w=14.+b.w*.9;
  float s=d>0.?1.-smoothstep(0.,w,d):uIn;
  float up=.75+.5*clamp((p.y-b.y)/b.w,-1.,1.);
  float fl=.55+.9*n(vec2(p.x*.07,p.y*.05-uT*3.6));
  return s*up*fl*l;
}
void main(){
  vec2 p=v*uRes;
  float wob=fbm(vec2(v.x*7.,v.y*5.-uT*.8))-.5;
  vec2 pr=texture2D(uPrev,v-vec2(wob*.012,uRise*uDt)).rg;
  float h=max(pr.r*exp(-uDH*uDt)-.004,0.);
  vec2 ps=v-vec2(wob*.02,uRise*.55*uDt);
  float s=(texture2D(uPrev,ps).g*4.+texture2D(uPrev,ps+vec2(uTex.x,0.)).g+texture2D(uPrev,ps-vec2(uTex.x,0.)).g
    +texture2D(uPrev,ps+vec2(0.,uTex.y)).g+texture2D(uPrev,ps-vec2(0.,uTex.y)).g)/8.;
  s=max(s*exp(-uDS*uDt)-.003,pr.r*.5);
  h=max(h,src(uB0,uL.x,p));h=max(h,src(uB1,uL.y,p));
  gl_FragColor=vec4(min(h,1.),min(s,1.),0.,1.);
}`;

const SHOW_FS = `${HP}uniform sampler2D uSim;uniform float uT;varying vec2 v;${NOISE}
void main(){
  vec2 w=vec2(n(v*18.+uT*.6),n(v*18.-uT*.5))-.5;
  vec2 hs=texture2D(uSim,v+w*.006).rg;
  float s=hs.g;
  float h=hs.r*(.72+.55*n(v*vec2(46.,26.)+vec2(0.,-uT*2.2)));  // flame tongues
  vec3 c=mix(vec3(.35,.02,.01),vec3(1.,.17,.05),smoothstep(0.,.4,h));
  c=mix(c,vec3(1.,.62,.2),smoothstep(.35,.75,h));
  c=mix(c,vec3(1.,.9,.6),smoothstep(.75,1.,h));
  c*=smoothstep(.04,.22,h);
  vec3 sm=vec3(.27,.13,.11)*smoothstep(.04,.5,s);
  gl_FragColor=vec4(c+sm,1.);
}`;

type Prog = { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null };
function makeProgram(gl: WebGLRenderingContext, fs: string): Prog | null {
  const sh = (t: number, s: string) => {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, s);
    gl.compileShader(o);
    return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
  };
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, v); gl.attachShader(p, f);
  gl.bindAttribLocation(p, 0, "p");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  const c: Record<string, WebGLUniformLocation | null> = {};
  return { p, u: (n) => (n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n))) };
}

export function createButtonFire(host: HTMLElement, canvas: HTMLCanvasElement) {
  const btns = Array.from(host.querySelectorAll<HTMLElement>("[data-magnetic]")).slice(0, 2);
  if (!btns.length) return null;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sim = makeProgram(gl, SIM_FS), show = makeProgram(gl, SHOW_FS);
  if (!sim || !show) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let rt: { t: WebGLTexture; f: WebGLFramebuffer }[] = [];
  let cur = 0, sw = 0, sh = 0, hw = 1, hh = 1;
  const free = () => rt.forEach((r) => { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); });
  const resize = () => {
    const r = host.getBoundingClientRect();
    hw = r.width; hh = r.height;
    const s = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
    canvas.width = Math.max(2, Math.round(r.width * s)); canvas.height = Math.max(2, Math.round(r.height * s));
    free();
    sw = Math.max(64, canvas.width); sh = Math.max(36, canvas.height);
    rt = [0, 1].map(() => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const f = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f };
    });
    cur = 0;
  };

  const lvl = [0, 0], hov = [false, false], burst = [0, 0];
  const box: number[][] = [[0, 0, 1, 1], [0, 0, 1, 1]];
  const ptr = { x: 0, y: 0, has: false, px: 0, py: 0, pt: 0, speed: 0 };
  let raf = 0, last = 0, lastActive = 0, visible = true, dead = false;

  const draw = (now: number, dt: number) => {
    const a = rt[cur], b = rt[1 - cur];
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
    gl.viewport(0, 0, sw, sh);
    gl.useProgram(sim.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t);
    gl.uniform1i(sim.u("uPrev"), 0);
    gl.uniform2f(sim.u("uRes"), hw, hh); gl.uniform2f(sim.u("uTex"), 1 / sw, 1 / sh);
    gl.uniform2f(sim.u("uL"), lvl[0], lvl[1]);
    gl.uniform4f(sim.u("uB0"), box[0][0], box[0][1], box[0][2], box[0][3]);
    gl.uniform4f(sim.u("uB1"), box[1][0], box[1][1], box[1][2], box[1][3]);
    gl.uniform1f(sim.u("uT"), now / 1000); gl.uniform1f(sim.u("uDt"), dt);
    gl.uniform1f(sim.u("uRise"), BTN_FIRE.rise); gl.uniform1f(sim.u("uDH"), BTN_FIRE.heatDecay);
    gl.uniform1f(sim.u("uDS"), BTN_FIRE.smokeDecay); gl.uniform1f(sim.u("uIn"), BTN_FIRE.inside);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    cur = 1 - cur;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(show.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rt[cur].t);
    gl.uniform1i(show.u("uSim"), 0); gl.uniform1f(show.u("uT"), now / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const near = (i: number) => {
    const r = btns[i].getBoundingClientRect();
    return ptr.has && ptr.x >= r.left - 6 && ptr.x <= r.right + 6 && ptr.y >= r.top - 6 && ptr.y <= r.bottom + 6;
  };

  const frame = (now: number) => {
    raf = 0;
    if (dead || !visible) return;
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    const hr = host.getBoundingClientRect();
    let active = false;
    btns.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const hot = near(i) || now < burst[i];
      if (hot && !hov[i]) lvl[i] = Math.min(1.4, lvl[i] + 0.3 + Math.min(ptr.speed / 1500, 0.5)); // fast entry = bigger flame
      hov[i] = hot;
      lvl[i] = hot ? lvl[i] + (1 - lvl[i]) * Math.min(1, dt * 6) : lvl[i] * Math.exp(-dt / BTN_FIRE.release);
      if (!hot && lvl[i] < 0.01) lvl[i] = 0;
      if (lvl[i] > 0) active = true;
      box[i] = [r.left - hr.left + r.width / 2, hr.height - (r.top - hr.top + r.height / 2), r.width / 2, r.height / 2];
    });
    if (active) lastActive = now;
    draw(now, dt);
    if (now - lastActive < 3200) raf = requestAnimationFrame(frame); // keep going until the smoke is gone
  };
  const kick = () => {
    if (raf || dead || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const track = (e: PointerEvent) => {
    const now = performance.now();
    if (ptr.has && now > ptr.pt) ptr.speed = ptr.speed * 0.6 + (Math.hypot(e.clientX - ptr.px, e.clientY - ptr.py) / (now - ptr.pt)) * 1000 * 0.4;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.px = e.clientX; ptr.py = e.clientY; ptr.pt = now; ptr.has = true;
  };
  const onMove = (e: PointerEvent) => { track(e); if (btns.some((_, i) => near(i))) kick(); };
  const onDown = (e: PointerEvent) => {
    track(e);
    btns.forEach((_, i) => { if (near(i)) burst[i] = performance.now() + 600; }); // tap = short burst
    kick();
  };
  const onLeave = () => { ptr.has = false; };

  const ro = new ResizeObserver(() => { resize(); draw(performance.now(), 0.016); });
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && lastActive) kick(); });
  const onLost = (e: Event) => { e.preventDefault(); dead = true; host.removeAttribute("data-flame"); };

  resize();
  ro.observe(host); io.observe(host);
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerdown", onDown);
  host.addEventListener("pointerup", onLeave);
  host.addEventListener("pointercancel", onLeave);
  host.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerup", onLeave);
      host.removeEventListener("pointercancel", onLeave);
      host.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      free();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
