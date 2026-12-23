import * as THREE from 'three'
import { C, Sketch, makeMats, paper, shared } from './ink'
import { CUM, DOTS, LENGTH, PATH, at, near, S } from './signature'
import * as St from './stations'
import { TrailMascot } from './trail'

THREE.ColorManagement.enabled = false

interface Stop { d: number; pos: [number, number]; h: number; dist: number; pitch: number; yaw: number; ahead: number }
const lp = (x: number, y: number): [number, number] => [(x + y * 0.16 - 3) * S, -y * S]
const stop = (at_: [number, number], pos: [number, number], from: number, h: number, dist: number, pitch: number, yaw: number, ahead = 26): Stop => ({ d: near(at_[0], at_[1], from), pos: lp(...pos), h, dist, pitch, yaw, ahead })

// where each chapter sits on the word, in the order the pen reaches them
const STOPS: Stop[] = []
const add = (...a: Parameters<typeof stop>) => STOPS.push(stop(...a))
add([-0.3, 0], [-0.34, 0.33], 0, 2.6, 58, 0.44, 0.06, 2)
add([1.56, 0.04], [1.55, -0.42], 150, 5.4, 60, 0.42, -0.34)
add([2.32, 1.08], [2.44, 1.42], 300, 5.6, 58, 0.36, 0.36, 84)
add([2.95, 0.05], [2.9, -0.42], 500, 5, 50, 0.36, -0.42)
add([3.62, 0.05], [3.62, -0.42], 640, 4, 44, 0.38, 0.4)
add([4.5, 1.12], [4.44, 1.5], 760, 4.4, 52, 0.36, -0.2)
add([4.4, 0.02], [4.32, -0.44], 860, 5.6, 58, 0.46, 0.42, 62)
add([5.42, 2.16], [5.98, 1.72], 1000, 4.4, 50, 0.4, -0.3)
add([5.26, 0.05], [5.2, -0.44], 1130, 2.6, 54, 0.6, 0.3)
add([6.36, 0.2], [6.3, -0.46], 1330, 6.2, 60, 0.32, -0.28)
export const FINALE = STOPS.length

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t

type Mood = 'idle' | 'happy' | 'focused' | 'watching' | 'suspicious' | 'angry' | 'asleep'
const MOODS: Mood[] = ['happy', 'watching', 'focused', 'suspicious', 'asleep', 'idle']

export class World {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(32, 1, 1, 2400)
  private stations: St.Station[]; private p = 0; private goal = 0; private first = true
  private road!: THREE.ShaderMaterial; private ground!: THREE.ShaderMaterial; private pen!: THREE.Group; private dots: THREE.Mesh[] = []
  private raf = 0; private t0 = performance.now(); private ptr = new THREE.Vector2(); private lean = new THREE.Vector2()
  private face = document.createElement('canvas'); private faceTex: THREE.CanvasTexture; private mood = 0; private faceAt = 0
  private ray = new THREE.Raycaster(); private doodle: THREE.Vector3 | null = null; private doodles = new THREE.Group(); private off: (() => void)[] = []
  private w = 1; private h = 1; private last = 0
  /** -1 puts the drawing on the left (text right), 1 the other way round */
  sides: number[] = []

  constructor(private canvas: HTMLCanvasElement, photo: string) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.setClearColor(new THREE.Color(paper.x, paper.y, paper.z), 1)
    this.face.width = this.face.height = 360; this.faceTex = new THREE.CanvasTexture(this.face)
    const tex = new THREE.TextureLoader().load(photo)
    this.stations = [St.hello(tex), St.cohesity(), St.bank(), St.logs(), St.coins(), St.trailHill(this.faceTex), St.landscape(), St.headphones(), St.vans(), St.campus()]
    this.stations.forEach((s, i) => { s.group.position.set(STOPS[i].pos[0], 0, STOPS[i].pos[1]); this.scene.add(s.group) })
    this.page(); this.line(); this.penModel(); this.scene.add(this.doodles)
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void) => { window.addEventListener(k, f, { passive: true }); this.off.push(() => window.removeEventListener(k, f)) }
    on('resize', () => this.size()); on('pointermove', (e) => this.move(e)); on('pointerup', () => { this.doodle = null }); on('pointercancel', () => { this.doodle = null })
    const down = (e: PointerEvent) => this.down(e); canvas.addEventListener('pointerdown', down); this.off.push(() => canvas.removeEventListener('pointerdown', down))
    this.size(); this.loop()
  }

  private page() {
    this.ground = new THREE.ShaderMaterial({
      uniforms: { ...shared, uFar: { value: 0 }, uTall: { value: 0 } }, depthWrite: false,
      vertexShader: 'varying vec3 w; void main(){ vec4 q = modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
      fragmentShader: /* glsl */ `varying vec3 w; uniform vec3 uPaper; uniform vec2 uFog; uniform float uFar, uTall;
        float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        float ln(float x,float hw){ float f=fwidth(x); return 1.-smoothstep(hw-f*.5,hw+f*.8,abs(x)); }
        void main(){
          float d=length(w-cameraPosition), fog=1.-smoothstep(uFog.x,uFog.y,d);
          vec3 c = uPaper*(.985+.03*n(w.xz*.35)-.02*n(w.xz*3.1));
          float z = mod(w.z+10.,20.)-10.; float hw = mix(.17,.32,uFar);
          c = mix(c, vec3(.55,.67,.80), ln(z,hw)*.8*step(-190.,w.z));
          c = mix(c, vec3(.80,.27,.22), ln(w.x+238.,mix(.12,.45,uFar))*.6);
          vec2 pg = abs(w.xz-vec2(0.,40.))-vec2(276.,300.+700.*uTall); float o = max(pg.x,pg.y);
          vec3 desk = vec3(.115,.15,.31)*(.92+.12*n(w.xz*vec2(.02,.4)));
          desk *= mix(.55,1.,smoothstep(0.,26.,o));
          float hole = min(min(length(w.xz-vec2(-257.,-150.)),length(w.xz-vec2(-257.,40.))),length(w.xz-vec2(-257.,230.)))-6.5;
          c = mix(c, desk, max(smoothstep(-.4,.4,o),1.-smoothstep(-.4,.4,hole)));
          gl_FragColor = vec4(mix(uPaper,c,fog),1.);
        }`,
    })
    const g = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), this.ground); g.renderOrder = 0; this.scene.add(g)
  }

  private ribbon(pts: [number, number][], cum: number[], color: string, width: number) {
    const pos: number[] = [], nor: number[] = [], ds: number[] = [], idx: number[] = []
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1
      for (const s of [-1, 1]) { pos.push(p[0], 0.06, p[1]); nor.push((-dz / L) * s, (dx / L) * s, s); ds.push(cum[i]) }
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k) }
    })
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aN', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(ds, 1)); g.setIndex(idx)
    const n = parseInt(color.slice(1), 16)
    const m = new THREE.ShaderMaterial({
      uniforms: { ...shared, uTo: { value: 0 }, uW: { value: width }, uCol: { value: new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec3 aN; attribute float aD; uniform float uW; varying float vD,vS,vF; void main(){ vD=aD; vS=aN.z; float w=uW*(1.+.18*sin(aD*.11)+.1*sin(aD*.37)); vec4 v=viewMatrix*vec4(position+vec3(aN.x,0.,aN.y)*w,1.); vF=length(v.xyz); gl_Position=projectionMatrix*v; }',
      fragmentShader: 'uniform float uTo; uniform vec3 uCol; uniform vec2 uFog; varying float vD,vS,vF; float h(float x){return fract(sin(x*91.7)*4375.5);} float n(float x){float i=floor(x);return mix(h(i),h(i+1.),smoothstep(0.,1.,fract(x)));} void main(){ if(vD>uTo) discard; float e=.86+.12*n(vD*2.3+vS*9.); float f=fwidth(vS); float a=1.-smoothstep(e-f,e+f,abs(vS)); a*=.9+.1*n(vD*.9); a*=1.-smoothstep(uFog.x,uFog.y,vF); if(a<.01) discard; gl_FragColor=vec4(uCol,a); }',
    })
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 3; mesh.frustumCulled = false
    return mesh
  }
  private line() {
    const r = this.ribbon(PATH, CUM, C.blue, 0.75); this.road = r.material as THREE.ShaderMaterial; this.scene.add(r)
    for (const d of DOTS) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C.blue, depthWrite: false, transparent: true })); m.position.set(d[0], 0.1, d[1]); m.renderOrder = 3; m.scale.setScalar(0.0001); this.dots.push(m); this.scene.add(m) }
  }
  private penModel() {
    const s = new Sketch()
    s.geo(new THREE.ConeGeometry(0.75, 3, 14).rotateX(Math.PI).translate(0, 1.5, 0), 0, 0, 0, { color: C.yellow, angle: 60, hull: true })
    s.cyl(0.95, 0.75, 1.4, 0, 3, 0, { color: '#ffffff' }, 14); s.cyl(0.95, 0.95, 11, 0, 4.4, 0, { color: C.blue }, 14); s.cyl(1.05, 1.05, 6.6, 0, 15.4, 0, { color: C.blue }, 14)
    s.box(0.3, 5.6, 0.36, 0, 16, 1.15, { color: C.yellow }); s.cyl(0.6, 0.95, 0.8, 0, 22, 0, { color: C.yellow }, 14)
    this.pen = new THREE.Group(); const b = s.build(makeMats(1, 1)); b.rotation.set(-0.42, 0, -0.5); this.pen.add(b); this.scene.add(this.pen)
  }
  private drawFace(t: number) {
    const c = this.face.getContext('2d')!; c.clearRect(0, 0, 360, 360)
    TrailMascot.draw(c, 180, 190, { r: 118, mood: MOODS[this.mood], t: t * 1000, look: null, blink: t % 4 > 3.86, shadow: false }); this.faceTex.needsUpdate = true
  }

  private hit(e: PointerEvent) { this.ray.setFromCamera(new THREE.Vector2((e.clientX / this.w) * 2 - 1, 1 - (e.clientY / this.h) * 2), this.cam); return this.ray }
  private onPage(e: PointerEvent) { const o = this.hit(e).ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); return o && o.distanceTo(this.cam.position) < 900 ? o : null }
  private down(e: PointerEvent) {
    const trail = this.stations[5].group.getObjectByName('trail')
    if (trail?.visible && this.hit(e).intersectObject(trail).length) { this.mood = (this.mood + 1) % MOODS.length; return }
    if (e.pointerType !== 'touch' && e.button === 0) this.doodle = this.onPage(e)
  }
  private move(e: PointerEvent) {
    this.ptr.set((e.clientX / this.w) * 2 - 1, (e.clientY / this.h) * 2 - 1)
    if (!this.doodle) return
    const q = this.onPage(e); if (!q) return
    const L = q.distanceTo(this.doodle); if (L < 0.35 * (this.cam.position.y / 25)) return
    if (this.doodles.children.length > 1500) { const o = this.doodles.children[0] as THREE.Mesh; o.geometry.dispose(); (o.material as THREE.Material).dispose(); this.doodles.remove(o) }
    const m = this.ribbon([[this.doodle.x, this.doodle.z], [q.x, q.z]], [0, L], C.red, 0.3 * Math.max(1, this.cam.position.y / 60)); (m.material as THREE.ShaderMaterial).uniforms.uTo.value = 1e9; this.doodles.add(m); this.doodle = q
  }

  size() {
    this.w = window.innerWidth; this.h = this.canvas.clientHeight || window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, this.w < 760 ? 2 : 1.75)
    this.r.setPixelRatio(dpr); this.r.setSize(this.w, this.h, false); shared.uRes.value.set(this.w * dpr, this.h * dpr); shared.uPx.value = dpr
    this.cam.aspect = this.w / this.h
  }
  progress(p: number) { this.goal = clamp(p, 0, FINALE); if (this.first) { this.p = this.goal; this.first = false } }

  private loop = () => { this.raf = requestAnimationFrame(this.loop); if (!document.hidden) this.frame() }
  private frame() {
    const t = (performance.now() - this.t0) / 1000, dt = Math.min(0.05, t - this.last); this.last = t
    this.p += (this.goal - this.p) * (1 - Math.exp(-dt * 5.5)); const p = this.p
    const intro = smooth(0.2, 2.4, t)
    const i = Math.min(FINALE - 1, Math.floor(p)), f = p - i, e = smooth(0.22, 0.8, f), last = i === FINALE - 1
    const a = STOPS[i], b = last ? a : STOPS[i + 1], tall = this.w / this.h < 0.9
    const d = mix(a.d, last ? LENGTH : b.d, e), fin = last ? e : 0
    // camera: hold on a drawing, then follow the line to the next one
    const [lx, lz] = at(d), via = Math.sin(e * Math.PI) * (last ? 0 : 0.85)
    const wide = tall ? clamp(0.92 / (this.w / this.h), 1, 2) : clamp(1.6 / (this.w / this.h), 1, 1.6)
    const tx = mix(mix(a.pos[0], b.pos[0], e), lx, via), tz = mix(mix(a.pos[1], b.pos[1], e), lz, via)
    let dist = mix(a.dist, b.dist, e) * wide + Math.sin(e * Math.PI) * (last ? 0 : 26), pitch = mix(a.pitch, b.pitch, e) + via * 0.24, yaw = mix(a.yaw, b.yaw, e), h = mix(a.h, b.h, e), x = tx, z = tz
    const fit = Math.max(540 / (2 * Math.tan(0.279) * (this.w / this.h)), 330 / (2 * Math.tan(0.279)))
    dist = mix(dist, fit, fin); pitch = mix(pitch, 1.36, fin); yaw = mix(yaw, 0, fin); h = mix(h, 0, fin); x = mix(x, 4, fin); z = mix(z, tall ? -45 : -52, fin)
    dist *= mix(1.35, 1, i === 0 ? intro : 1)
    this.lean.lerp(this.ptr, 1 - Math.exp(-dt * 3)); yaw += this.lean.x * -0.07 * (1 - fin); pitch = clamp(pitch + this.lean.y * 0.035 * (1 - fin), 0.12, 1.45)
    this.cam.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, h + Math.sin(pitch) * dist, z + Math.cos(yaw) * Math.cos(pitch) * dist); this.cam.lookAt(x, h, z)
    // leave room for the words
    const side = mix(this.sides[i] ?? 1, last ? 0 : (this.sides[i + 1] ?? 1), e)
    this.cam.setViewOffset(this.w, this.h, tall ? 0 : -side * this.w * 0.2, tall ? this.h * mix(0.23, 0.16, fin) : this.h * 0.13 * fin, this.w, this.h)
    shared.uFog.value.set(mix(dist * 1.5, 4000, fin * fin), mix(dist * 4.2, 9000, fin * fin)); shared.uBoil.value = Math.floor(t * 5) % 4
    this.ground.uniforms.uFar.value = fin; this.ground.uniforms.uTall.value = tall ? 1 : 0
    // the pen writes just ahead of you
    const tip = Math.min(LENGTH, mix(0, d + mix(a.ahead, b.ahead, e), i === 0 ? smooth(0.4, 2.6, t) : 1)), [px, pz] = at(tip)
    this.road.uniforms.uTo.value = tip; this.road.uniforms.uW.value = mix(0.75, 2.5, fin); this.pen.position.set(px, 0.1 + fin * 1, pz); this.pen.scale.setScalar(mix(1, 2.6, fin)); this.pen.rotation.z = Math.sin(d * 0.5) * 0.05
    this.dots.forEach((m, k) => m.scale.setScalar(Math.max(1e-4, 4.6 * smooth(0.7 + k * 0.1, 0.8 + k * 0.1, f) * (last ? 1 : 0))))
    this.stations.forEach((s, k) => {
      let v = k === 0 ? smooth(0.9, 3.4, t) : clamp((p - (k - 0.76)) / 0.48); if (p > k) v = Math.max(1 - clamp((p - k - 0.42) / 0.36), fin > 0 ? smooth(0.02, 0.5, fin) : 0)
      s.group.scale.setScalar(mix(1, 1.4, fin))
      s.group.visible = v > 0 && (fin > 0.02 || Math.abs(k - p) < 1); if (!s.group.visible) return
      s.mats.uDraw.value = clamp(v / 0.62); s.mats.uRise.value = clamp((v - 0.38) / 0.62); s.tick?.(t, s.mats.uRise.value)
    })
    if (t - this.faceAt > 0.06 && this.stations[5].group.visible) { this.faceAt = t; this.drawFace(t) }
    this.r.render(this.scene, this.cam)
  }
  dispose() {
    cancelAnimationFrame(this.raf); this.off.forEach((f) => f())
    this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose() } }); this.r.dispose()
  }
}
