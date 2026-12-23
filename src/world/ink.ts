// Ink engine: every object is a set of hand-wobbled ink lines plus paper-coloured faces that
// hide what is behind them and carry light-driven hatching. uDraw draws the lines, uRise lifts
// the flat blueprint into 3D.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const C = { paper: '#f4eee0', ink: '#24232b', blue: '#1f2f8a', red: '#c8372d', yellow: '#f0b429', green: '#2fb37f', sand: '#efc98f' }
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255) }
export const paper = rgb(C.paper)

/** uniforms shared by every material in the world */
export const shared = {
  uRes: { value: new THREE.Vector2(1, 1) },
  uBoil: { value: 0 },
  uFog: { value: new THREE.Vector2(70, 190) },
  uPaper: { value: paper },
  uPx: { value: 1 },
  uLight: { value: new THREE.Vector3(-0.52, 0.72, 0.46).normalize() },
}

const COMMON = /* glsl */ `
  uniform float uRise, uDraw, uBoil; uniform vec2 uRes, uFog; uniform vec3 uPaper, uLight; uniform float uPx;
  float rise(float d){ float x = clamp(uRise*1.7 - d*0.7, 0., 1.); float y = x-1.; return max(0., 1. + 2.3*y*y*y + 1.3*y*y); }
  float h31(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  vec3 wob(vec3 p){ vec3 q = floor(p*7.+.5)+uBoil*17.; return (vec3(h31(q),h31(q+11.),h31(q+29.))-.5); }
`

const LINE_V = /* glsl */ `${COMMON}
  attribute vec3 aA, aB, aCol; attribute vec4 aStyle; // width, delay, t0, t1
  varying vec3 vCol; varying float vSide, vAlong, vFog, vSeed;
  void main(){
    vCol = aCol;
    float r = rise(aStyle.y), g = clamp((uDraw-aStyle.z)/max(1e-4,aStyle.w-aStyle.z),0.,1.);
    vec3 A = aA + wob(aA)*.055, B = aB + wob(aB)*.055;
    A.y *= r; B.y *= r; B = mix(A,B,g);
    vec4 wa = modelViewMatrix*vec4(A,1.), wb = modelViewMatrix*vec4(B,1.);
    float da = length(wa.xyz), db = length(wb.xyz);
    wa.xyz *= 1.-(.05+.0035*da)/da; wb.xyz *= 1.-(.05+.0035*db)/db;
    vec4 a = projectionMatrix*wa, b = projectionMatrix*wb;
    if(g<=0. || a.w<.3 || b.w<.3){ gl_Position = vec4(2.,2.,2.,1.); return; }
    vec2 sa = a.xy/a.w*uRes*.5, sb = b.xy/b.w*uRes*.5, d = sb-sa; float L = length(d); d = L>1e-3 ? d/L : vec2(1.,0.);
    vec4 c = position.x<.5 ? a : b; float dist = position.x<.5 ? da : db;
    float press = .8+.45*h31(floor((position.x<.5?aA:aB)*7.+.5));
    float w = max(.9*uPx, aStyle.x*uPx*clamp(38./dist,.32,2.)*press);
    vec2 off = vec2(-d.y,d.x)*position.y*(w*.5+.8) + d*(position.x*2.-1.)*w*.4;
    c.xy += off/(uRes*.5)*c.w; gl_Position = c;
    vSide = position.y*(w*.5+.8)/max(.5,w*.5); vAlong = position.x*L; vSeed = h31(aA);
    vFog = 1.-smoothstep(uFog.x,uFog.y,dist);
  }`
const LINE_F = /* glsl */ `
  varying vec3 vCol; varying float vSide, vAlong, vFog, vSeed;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54); }
  void main(){
    float e = 1.-smoothstep(.72,1.15,abs(vSide));
    float grain = .86+.14*h(floor(vec2(vAlong*.7,vSide*3.)+vSeed*90.));
    float a = e*grain*vFog; if(a<.02) discard; gl_FragColor = vec4(vCol,a);
  }`

const HATCH = /* glsl */ `
  float lines(float c, float w){ float f = fwidth(c); float d = abs(fract(c)-.5); float l = 1.-smoothstep(w-f,w+f,d); return mix(l, w*2., smoothstep(.35,.9,f)); }
`
const FILL_V = /* glsl */ `${COMMON}
  attribute vec3 aCol; attribute vec2 aStyle; // delay, tone
  varying vec3 vCol, vP, vN; varying float vFog, vTone, vUp;
  void main(){
    float r = rise(aStyle.x); vec3 p = position; p.y *= r; vUp = r;
    vCol = aCol; vP = position; vN = normalize(mat3(modelMatrix)*normal); vTone = aStyle.y;
    vec4 v = modelViewMatrix*vec4(p,1.); vFog = 1.-smoothstep(uFog.x,uFog.y,length(v.xyz)); gl_Position = projectionMatrix*v;
  }`
const FILL_F = /* glsl */ `
  uniform vec3 uPaper, uLight; uniform float uInk;
  varying vec3 vCol, vP, vN; varying float vFog, vTone, vUp;
  ${HATCH}
  void main(){
    if(vUp<.02) discard;
    vec3 n = normalize(vN); float l = clamp(dot(n,uLight)*.62+.42,0.,1.) - vTone;
    vec3 an = abs(n); vec2 q = an.y>an.x&&an.y>an.z ? vP.xz : (an.x>an.z ? vP.zy : vP.xy);
    float k = q.x*.55+q.y; float ink = 0.;
    float jit = sin(q.x*1.7+q.y*.9)*.05;
    ink = max(ink, lines(k*1.5+jit,.055)*(1.-smoothstep(.42,.62,l)));
    ink = max(ink, lines(k*3.+.5+jit,.10)*(1.-smoothstep(.24,.36,l)));
    ink = max(ink, lines((q.x*.6-q.y)*2.2+jit,.09)*(1.-smoothstep(.08,.18,l)));
    vec3 base = vCol*mix(.93,1.,smoothstep(.1,.7,l));
    vec3 c = mix(base, vec3(.14,.137,.17), ink*.72);
    gl_FragColor = vec4(mix(uPaper,c,vFog*smoothstep(.02,.25,vUp)),1.);
  }`
// the same faces, flattened on the page along the light, drawn as ground hatching
const SHADOW_V = /* glsl */ `${COMMON}
  attribute vec2 aStyle; varying vec2 vG; varying float vFog;
  void main(){
    vec3 p = position; p.y *= rise(aStyle.x); vec4 w = modelMatrix*vec4(p,1.);
    w.xz -= uLight.xz/uLight.y*max(0.,w.y)*.8; w.y = .03; vG = w.xz;
    vec4 v = viewMatrix*w; vFog = 1.-smoothstep(uFog.x,uFog.y,length(v.xyz)); gl_Position = projectionMatrix*v;
    if(p.y<0. ) gl_Position = gl_Position;
  }`
const SHADOW_F = /* glsl */ `
  uniform vec3 uPaper; varying vec2 vG; varying float vFog; ${HATCH}
  void main(){ float i = lines((vG.x*.8+vG.y)*1.35+sin(vG.x*.8)*.06,.13); vec3 c = mix(uPaper*.94, vec3(.14,.137,.17), i*.62); gl_FragColor = vec4(mix(uPaper,c,vFog),1.); }`
const HULL_V = /* glsl */ `${COMMON}
  attribute vec3 aCol; attribute vec2 aStyle; varying float vFog, vUp;
  void main(){
    float r = rise(aStyle.x); vUp = r; vec3 p = position; p.y *= r; vec4 v = modelViewMatrix*vec4(p,1.); float d = length(v.xyz);
    vec3 n = normalize(normalMatrix*normal); vec4 c = projectionMatrix*v; vec2 s = (projectionMatrix*vec4(n,0.)).xy; float sl = length(s); s = sl>1e-4 ? s/sl : vec2(0.);
    c.xy += s*(1.9*uPx*clamp(38./d,.32,2.))/(uRes*.5)*c.w; gl_Position = c; vFog = 1.-smoothstep(uFog.x,uFog.y,d);
  }`
const HULL_F = /* glsl */ `varying float vFog, vUp; uniform vec3 uPaper; void main(){ if(vUp<.05||vFog<.02) discard; gl_FragColor = vec4(mix(uPaper,vec3(.14,.137,.17),vFog),1.); }`

export interface Mats { uRise: { value: number }; uDraw: { value: number }; line: THREE.Material; fill: THREE.Material; shadow: THREE.Material; hull: THREE.Material }
export function makeMats(rise = 0, draw = 0): Mats {
  const uRise = { value: rise }, uDraw = { value: draw }, uniforms = { ...shared, uRise, uDraw }
  const m = (vertexShader: string, fragmentShader: string, extra: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...extra })
  return {
    uRise, uDraw,
    line: m(LINE_V, LINE_F, { transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    fill: m(FILL_V, FILL_F, { side: THREE.DoubleSide }),
    shadow: m(SHADOW_V, SHADOW_F, { depthWrite: false, depthTest: false, side: THREE.DoubleSide }),
    hull: m(HULL_V, HULL_F, { side: THREE.BackSide }),
  }
}

type V3 = [number, number, number]
export interface Opt { color?: string; w?: number; delay?: number; tone?: number; rot?: V3; at?: number; angle?: number; smooth?: boolean; shadow?: boolean; edges?: boolean; ink?: string; hull?: boolean; about?: number }

const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g }

export class Sketch {
  private a: number[] = []; private b: number[] = []; private col: number[] = []; private st: number[] = []
  private fills: THREE.BufferGeometry[] = []; private hulls: THREE.BufferGeometry[] = []; private shadows: THREE.BufferGeometry[] = []

  /** polyline; each stroke draws itself between time `at` and at+0.45 */
  line(pts: V3[], o: Opt = {}) {
    const c = rgb(o.ink ?? C.ink), t = (o.at ?? o.delay ?? 0) * 0.55
    const segs: [THREE.Vector3, THREE.Vector3][] = []; let total = 0
    for (let i = 1; i < pts.length; i++) {
      const p = new THREE.Vector3(...pts[i - 1]), q = new THREE.Vector3(...pts[i]), L = p.distanceTo(q); if (L < 1e-5) continue
      const n = Math.max(1, Math.round(L / 1.6)); total += L
      for (let j = 0; j < n; j++) segs.push([p.clone().lerp(q, j / n), p.clone().lerp(q, (j + 1) / n)])
    }
    let s = 0
    for (const [p, q] of segs) {
      const L = p.distanceTo(q)
      this.a.push(p.x, p.y, p.z); this.b.push(q.x, q.y, q.z); this.col.push(c.x, c.y, c.z)
      this.st.push(o.w ?? 1.7, o.delay ?? 0, t + (s / total) * 0.42, t + ((s + L) / total) * 0.42 + 0.002); s += L
    }
    return this
  }

  geo(g: THREE.BufferGeometry, x = 0, y = 0, z = 0, o: Opt = {}) {
    const e = o.rot ?? [0, 0, 0]
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...e, 'YXZ')), new THREE.Vector3(1, 1, 1))
    if (o.about) m.premultiply(new THREE.Matrix4().makeRotationY(o.about))
    const add = (src: THREE.BufferGeometry, list: THREE.BufferGeometry[]) => {
      const q = (src.index ? src.toNonIndexed() : src.clone()); q.applyMatrix4(m); q.deleteAttribute('uv')
      const n = q.attributes.position.count, c = rgb(o.color ?? C.paper), ca = new Float32Array(n * 3), sa = new Float32Array(n * 2)
      for (let i = 0; i < n; i++) { ca.set([c.x, c.y, c.z], i * 3); sa.set([o.delay ?? 0, o.tone ?? 0], i * 2) }
      q.setAttribute('aCol', new THREE.BufferAttribute(ca, 3)); q.setAttribute('aStyle', new THREE.BufferAttribute(sa, 2)); list.push(q)
    }
    add(g, this.fills); if (o.shadow !== false) add(g, this.shadows)
    if (o.hull) add(g, this.hulls)
    if (o.edges !== false) {
      const bare = g.clone(); bare.deleteAttribute('uv'); bare.deleteAttribute('normal')
      const eg = new THREE.EdgesGeometry(mergeVertices(bare, 1e-3), o.angle ?? 30), p = eg.attributes.position, v = new THREE.Vector3(), u = new THREE.Vector3()
      for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(m); u.fromBufferAttribute(p, i + 1).applyMatrix4(m); this.line([[v.x, v.y, v.z], [u.x, u.y, u.z]], o) }
    }
    return this
  }
  /** box standing on y */
  box(w: number, h: number, d: number, x = 0, y = 0, z = 0, o: Opt = {}) { return this.geo(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), x, y, z, o) }
  cyl(r1: number, r2: number, h: number, x = 0, y = 0, z = 0, o: Opt = {}, seg = 28) { return this.geo(new THREE.CylinderGeometry(r1, r2, h, seg).translate(0, h / 2, 0), x, y, z, { angle: 40, hull: true, ...o }) }
  ball(r: number, x = 0, y = 0, z = 0, o: Opt = {}) { return this.geo(new THREE.SphereGeometry(r, 26, 18), x, y, z, { edges: false, hull: true, ...o }) }

  build(m: Mats): THREE.Group {
    const g = new THREE.Group()
    const mesh = (list: THREE.BufferGeometry[], mat: THREE.Material, order: number) => {
      if (!list.length) return
      const me = new THREE.Mesh(mergeGeometries(list), mat); me.renderOrder = order; me.frustumCulled = false; g.add(me)
    }
    mesh(this.shadows, m.shadow, 1); mesh(this.fills, m.fill, 5); mesh(this.hulls, m.hull, 5)
    if (this.a.length) {
      const q = quad(); const at = (n: string, v: number[], k: number) => q.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(v), k))
      at('aA', this.a, 3); at('aB', this.b, 3); at('aCol', this.col, 3); at('aStyle', this.st, 4); q.instanceCount = this.a.length / 3
      const me = new THREE.Mesh(q, m.line); me.renderOrder = 10; me.frustumCulled = false; g.add(me)
    }
    return g
  }
}

export const ring = (r: number, x: number, y: number, z: number, axis: 'x' | 'y' | 'z' = 'y', a0 = 0, a1 = Math.PI * 2, n = 36): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n, c = Math.cos(a) * r, s = Math.sin(a) * r; return axis === 'y' ? [x + c, y, z + s] : axis === 'z' ? [x + c, y + s, z] : [x, y + c, z + s] })
