// The drawings along the line. Each one is about the real work in that chapter.
import * as THREE from 'three'
import { C, Mats, Sketch, makeMats, ring } from './ink'

type V3 = [number, number, number]
export interface Station { group: THREE.Group; mats: Mats; tick?: (t: number, up: number) => void }

const wrap = (s: Sketch, mats: Mats) => { const group = new THREE.Group(); group.add(s.build(mats)); return group }
/** move along a polyline, f in 0..1 */
const along = (p: V3[], f: number): V3 => {
  const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1], q[2] - p[i][2])); let d = f * L.reduce((a, b) => a + b, 0)
  for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [0, 1, 2].map((j) => p[i][j] + (p[i + 1][j] - p[i][j]) * k) as V3 } d -= L[i] }
  return p[p.length - 1]
}
const heading = (p: V3[], f: number) => { const a = along(p, Math.max(0, f - 0.01)), b = along(p, Math.min(1, f + 0.01)); return Math.atan2(-(b[2] - a[2]), b[0] - a[0]) }

export function hello(photo: THREE.Texture): Station {
  const m = makeMats(), s = new Sketch()
  // coffee
  s.cyl(2.7, 2.35, 5.2, -6.6, 0, 1.2, { delay: 0.1, color: '#ffffff' }); s.cyl(2.35, 2.35, 0.05, -6.6, 5.12, 1.2, { delay: 0.1, color: '#6b4a33', shadow: false, w: 1.2, hull: false })
  s.geo(new THREE.TorusGeometry(1.35, 0.36, 10, 24), -9.4, 2.7, 1.2, { delay: 0.2, edges: false, hull: true, color: '#ffffff' })
  s.cyl(4, 3.4, 0.4, -6.6, 0, 1.2, { delay: 0 })
  // frame for the photo
  s.box(8, 9.6, 0.24, 0.6, 0.2, -1.4, { rot: [-0.14, 0.12, 0.05], color: '#ffffff', delay: 0.3 })
  const group = wrap(s, m)
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShaderMaterial({
    uniforms: { map: { value: photo }, k: { value: 0 } }, transparent: true,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 u; uniform sampler2D map; uniform float k; void main(){ vec2 q = vec2(u.x*.74+.2,u.y*.74+.26); gl_FragColor=vec4(texture2D(map,q).rgb,k); }',
  }))
  const holder = new THREE.Group(); holder.position.set(0.6, 0.2, -1.4); holder.rotation.set(-0.14, 0.12, 0.05, 'YXZ'); pic.position.set(0, 5.5, 0.2); holder.add(pic); pic.renderOrder = 6; group.add(holder)
  // the puzzle: one layer is always being turned
  const layers = [0, 1, 2].map((l) => {
    const q = new Sketch(), y = l * 1.75; q.box(5.1, 1.7, 5.1, 0, y, 0, { color: '#ffffff' })
    const cols = [C.yellow, C.red, C.blue, C.green, '#ffffff']
    for (let i = 0; i < 3; i++) for (let f = 0; f < 4; f++) q.box(1.4, 1.4, 0.06, (i - 1) * 1.68, y + 0.15, 2.56, { color: cols[(i * 2 + l * 3 + f * 2 + (i * l) % 3) % 5], shadow: false, w: 1.1, about: f * Math.PI / 2 })
    if (l === 2) for (let i = 0; i < 9; i++) q.box(1.4, 0.06, 1.4, ((i % 3) - 1) * 1.68, y + 1.7, (Math.floor(i / 3) - 1) * 1.68, { color: cols[(i * 3 + 1) % 5], shadow: false, w: 1.1 })
    const g = q.build(m), o = new THREE.Group(); o.position.set(9.6, 0, 0.6); o.rotation.y = 0.5; o.add(g); group.add(o); return g
  })
  const steam: THREE.Group[] = []
  const sm = makeMats(1, 1)
  for (let i = 0; i < 3; i++) { const q = new Sketch(); q.line(Array.from({ length: 14 }, (_, j) => [Math.sin(j * 0.7 + i) * 0.4 + (i - 1) * 1.1, j * 0.3, 0] as V3), { w: 1.4 }); const g = q.build(sm); g.position.set(-6.6, 5.8, 1.2); steam.push(g); group.add(g) }
  return { group, mats: m, tick: (t, up) => { (pic.material as THREE.ShaderMaterial).uniforms.k.value = Math.max(0, Math.min(1, up * 4 - 3)); const turn = (t * 0.4) % 3, k = Math.min(1, (turn % 1) * 2.4), n = Math.floor(t * 0.4); layers[2].rotation.y = (Math.floor((n + 2) / 3) + (n % 3 === 0 ? k * k * (3 - 2 * k) : 0)) * Math.PI / 2; steam.forEach((g, i) => { g.visible = up > 0.95; g.position.y = 5.7 + ((t * 0.35 + i / 3) % 1) * 1.2; g.scale.y = 0.6 + Math.sin(t * 1.3 + i) * 0.2 }) } }
}

export function cohesity(): Station {
  const m = makeMats(), s = new Sketch()
  // server racks: the platform
  const rack = (x: number, z: number, h: number, d: number) => {
    s.box(3.2, h, 3.2, x, 0, z, { delay: d }); const n = Math.floor(h / 1.15)
    for (let i = 0; i < n; i++) { const y = 0.5 + i * 1.12; s.line([[x - 1.3, y, z + 1.62], [x + 1.3, y, z + 1.62], [x + 1.3, y + 0.7, z + 1.62], [x - 1.3, y + 0.7, z + 1.62], [x - 1.3, y, z + 1.62]], { w: 1, delay: d, at: d + 0.3 }); s.line([[x - 1, y + 0.35, z + 1.64], [x - 0.2, y + 0.35, z + 1.64]], { w: 3.2, delay: d, ink: i % 3 === 0 ? C.red : i % 3 === 1 ? C.green : C.blue, at: d + 0.4 }) }
  }
  rack(-6, -3.4, 9.4, 0.2); rack(-2.4, -3.4, 12.6, 0.35); rack(1.2, -3.4, 10.4, 0.5); rack(4.8, -3.4, 7.4, 0.6)
  // the gate every API passes: V1 in, V2 out
  s.box(1.1, 5.4, 1.5, -2.6, 0, 4.2, { delay: 0.3 }); s.box(1.1, 5.4, 1.5, 2.2, 0, 4.2, { delay: 0.4 }); s.box(7.4, 1.5, 2, -0.2, 5.4, 4.2, { delay: 0.6, color: C.yellow })
  s.line([[-2.1, 6.6, 5.25], [-1.7, 5.75, 5.25], [-1.3, 6.6, 5.25]], { ink: C.ink, w: 2.4, delay: 0.6 }); s.line([[-0.5, 6.1, 5.25], [0.5, 6.1, 5.25]], { w: 2, delay: 0.6 }); s.line([[0.2, 6.4, 5.25], [0.55, 6.1, 5.25], [0.2, 5.8, 5.25]], { w: 2, delay: 0.6 })
  s.line([[1.0, 6.6, 5.25], [1.4, 5.75, 5.25], [1.8, 6.6, 5.25]], { ink: C.blue, w: 2.4, delay: 0.6 })
  s.line([[-1.12, 6.32, 5.25], [-0.98, 6.5, 5.25], [-0.98, 5.75, 5.25]], { w: 2, delay: 0.6 })
  s.line([[2.02, 6.35, 5.25], [2.2, 6.55, 5.25], [2.42, 6.35, 5.25], [2.02, 5.75, 5.25], [2.5, 5.75, 5.25]], { w: 2, ink: C.blue, delay: 0.6 })
  // partner systems plugged in by cable
  const partner = (x: number, z: number, r: number, h: number, d: number, c?: string) => { s.cyl(r, r, h, x, 0, z, { delay: d, color: c }); s.cyl(r, r, 0.02, x, h * 0.5, z, { delay: d, hull: false, w: 1, shadow: false }) }
  partner(-13, -0.6, 1.9, 3.2, 0.5); partner(-12, -7.4, 1.6, 4.6, 0.6); partner(11.4, -7, 1.9, 4, 0.6); partner(13, -1.2, 1.6, 2.8, 0.7)
  const cable = (a: V3, b: V3, d: number) => s.line(Array.from({ length: 19 }, (_, i) => { const f = i / 18; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * 1.8, a[2] + (b[2] - a[2]) * f] as V3 }), { ink: C.blue, w: 2, delay: d })
  cable([-13, 3.2, -0.6], [-7.4, 7, -3.4], 0.5); cable([-12, 4.6, -7.4], [-7.4, 8.6, -4], 0.6); cable([11.4, 4, -7], [6.4, 6.6, -4], 0.6); cable([13, 2.8, -1.2], [6.4, 5, -3], 0.7)
  const road: V3[] = [[-17, 0, 5.6], [-8, 0, 4.4], [0, 0, 4.2], [7, 0, 4], [12.6, 0, 4.4]]
  s.line(road.map((p) => [p[0], 0.02, p[2] - 1.3]), { w: 1.2 }); s.line(road.map((p) => [p[0], 0.02, p[2] + 1.3]), { w: 1.2 })
  const group = wrap(s, m)
  const mk = (c: string) => { const q = new Sketch(), mm = makeMats(1, 1); q.box(1.7, 1.2, 1.3, 0, 0.35, 0, { color: c }); q.line([[-0.85, 0.36, 0.67], [0, 1.1, 0.67], [0.85, 0.36, 0.67]], { w: 1.2 }); return q.build(mm) }
  const carts = Array.from({ length: 6 }, () => { const a = mk(C.paper), b = mk(C.yellow); group.add(a, b); return [a, b] })
  return { group, mats: m, tick: (t, up) => carts.forEach(([a, b], i) => { const f = (t * 0.035 + i / 6) % 1, p = along(road, f), v2 = p[0] > -0.2; a.visible = up > 0.96 && !v2; b.visible = up > 0.96 && v2; for (const g of [a, b]) { g.position.set(p[0], 0, p[2]); g.rotation.y = heading(road, f) } }) }
}

export function bank(): Station {
  const m = makeMats(), s = new Sketch()
  for (let i = 0; i < 3; i++) s.box(17 - i * 1.3, 0.6, 9.6 - i * 1.1, 0, i * 0.6, -3, { delay: i * 0.05 })
  s.box(12, 7.2, 5.4, 0, 1.8, -3.8, { delay: 0.2 })
  for (let i = 0; i < 6; i++) { const x = -5.8 + i * 2.32; s.cyl(0.55, 0.62, 6.6, x, 2.1, 0, { delay: 0.25 + i * 0.05, color: '#ffffff' }, 16); s.box(1.6, 0.35, 1.6, x, 1.8, 0, { delay: 0.25 + i * 0.05 }); s.box(1.6, 0.4, 1.6, x, 8.7, 0, { delay: 0.3 + i * 0.05 }) }
  s.box(14.4, 1.2, 8, 0, 9.1, -3, { delay: 0.55 })
  const roof = new THREE.Shape(); roof.moveTo(-7.6, 0); roof.lineTo(7.6, 0); roof.lineTo(0, 3.4); roof.closePath()
  s.geo(new THREE.ExtrudeGeometry(roof, { depth: 8.4, bevelEnabled: false }), 0, 10.3, -7.2, { delay: 0.7 })
  s.line(ring(0.85, 0, 11.5, 1.24, 'z'), { delay: 0.7, ink: C.blue, w: 2.2 })
  s.box(2.6, 4.8, 0.1, 0, 1.8, -1.05, { delay: 0.3, tone: 0.5 })
  // conveyor of checks through the reader
  s.box(27, 1, 2.6, 0, 0, 7.4, { delay: 0.1 }); for (let i = 0; i < 26; i++) s.line([[-13 + i * 1.04, 0.95, 8.72], [-13 + i * 1.04, 0.1, 8.72]], { w: 0.9, delay: 0.1 })
  s.box(4.6, 4.2, 0.6, 0, 0, 5.7, { delay: 0.5, color: C.yellow }); s.box(4.6, 4.2, 0.6, 0, 0, 9.1, { delay: 0.5, color: C.yellow }); s.box(4.6, 1, 4, 0, 3.4, 7.4, { delay: 0.7, color: C.yellow })
  s.line(ring(0.8, 0, 2.1, 9.42, 'z'), { w: 2.4, delay: 0.5 }); s.line(ring(0.3, 0, 2.1, 9.42, 'z', 0, 6.283, 14), { w: 2.6, delay: 0.5 })
  const group = wrap(s, m)
  const mk = (ok: boolean) => { const q = new Sketch(), mm = makeMats(1, 1); q.box(2.3, 0.08, 1.3, 0, 0, 0, { color: '#ffffff', shadow: false }); q.line([[-0.8, 0.12, -0.3], [0.3, 0.12, -0.3]], { w: 1.1 }); q.line([[-0.8, 0.12, 0.1], [0.1, 0.12, 0.1]], { w: 1.1 }); if (ok) q.line([[0.25, 0.14, 0.2], [0.55, 0.14, 0.48], [1, 0.14, -0.35]], { ink: C.green, w: 3 }); return q.build(mm) }
  const checks = Array.from({ length: 7 }, () => { const a = mk(false), b = mk(true); group.add(a, b); return [a, b] })
  return { group, mats: m, tick: (t, up) => checks.forEach(([a, b], i) => { const x = -13 + ((t * 0.05 + i / 7) % 1) * 26, ok = x > 0; a.visible = up > 0.96 && !ok; b.visible = up > 0.96 && ok; a.position.set(x, 1.06, 7.4); b.position.set(x, 1.06, 7.4) }) }
}

export function logs(): Station {
  // 10,000 logs, literally
  const m = makeMats(), s = new Sketch()
  const log = (x: number, y: number, z: number, d: number, c?: string, L = 9) => {
    s.cyl(1.05, 1.05, L, x, y, z + L / 2, { rot: [-Math.PI / 2, 0, 0], delay: d, color: c }, 18)
    s.line(ring(0.62, x, y, z + L / 2 + 0.03, 'z', 0.3, 6, 18), { w: 1, delay: d }); s.line(ring(0.26, x, y, z + L / 2 + 0.03, 'z', 0, 5.4, 12), { w: 1, delay: d })
  }
  for (let r = 0; r < 5; r++) for (let i = 0; i < 6 - r; i++) log(-7.2 + i * 2.14 + r * 1.07, 1.05 + r * 1.84, -3 + ((i * 7 + r * 3) % 5) * 0.16, 0.1 + r * 0.14, r === 1 && i === 2 ? C.red : undefined)
  log(9, 1.05, -4, 0.3, undefined, 7); 
  const group = wrap(s, m)
  // the magnifying glass that finds the one that matters
  const g = new Sketch(), gm = makeMats(1, 1)
  g.geo(new THREE.TorusGeometry(2.9, 0.34, 10, 40), 0, 0, 0, { edges: false, hull: true, color: C.yellow, shadow: false }); g.cyl(0.5, 0.42, 5.6, 2.2, -2.1, 0, { rot: [0, 0, -2.36], color: C.ink, shadow: false }, 14)
  g.line([[-1.5, 1.2, 0], [-0.8, 1.8, 0]], { w: 2, ink: C.blue }); g.line([[-1.8, 0.5, 0], [-0.4, 1.7, 0]], { w: 1.4, ink: C.blue })
  const glass = g.build(gm); group.add(glass)
  return { group, mats: m, tick: (t, up) => { glass.visible = up > 0.9; const k = Math.sin(t * 0.5); glass.position.set(-1.9 + (k > 0 ? 0 : k * 3.4), 3 + (k > 0 ? 0 : -k * 2.6), 5.2); glass.rotation.z = Math.sin(t * 0.7) * 0.08 } }
}

export function coins(): Station {
  const m = makeMats(), s = new Sketch()
  const h = [2, 4, 3, 6, 8]
  h.forEach((n, i) => { for (let j = 0; j < n; j++) s.cyl(1.35, 1.35, 0.72, -7 + i * 3.4 + ((j * 5) % 3) * 0.12, j * 0.74, ((j * 3) % 4) * 0.1, { delay: 0.1 + i * 0.1, color: j % 2 ? C.paper : C.yellow }, 22) })
  const top = h.map((n, i) => [-7 + i * 3.4, n * 0.74 + 1.5, 0] as V3)
  s.line(top, { ink: C.blue, w: 3, delay: 0.6 }); s.line([[top[4][0] - 1.2, top[4][1] - 0.1, 0], top[4], [top[4][0] - 0.3, top[4][1] - 1.3, 0]], { ink: C.blue, w: 3, delay: 0.7 })
  // ID card: the KYC flow
  s.box(5.4, 3.4, 0.2, -8.6, 0.2, 4.6, { rot: [-0.25, 0.25, 0], delay: 0.4, color: '#ffffff' })
  const on = (x: number, y: number): V3 => { const v = new THREE.Vector3(x, y, 0.13).applyEuler(new THREE.Euler(-0.25, 0.25, 0, 'YXZ')); return [v.x - 8.6, v.y + 0.2, v.z + 4.6] }
  s.line(ring(0.55, -1.5, 2.2, 0, 'z', 0, 6.283, 20).map((q) => on(q[0], q[1])), { delay: 0.4, w: 2, ink: C.blue }); s.line(ring(0.95, -1.5, 0.55, 0, 'z', 0, Math.PI, 16).map((q) => on(q[0], q[1])), { delay: 0.4, w: 2, ink: C.blue })
  for (let i = 0; i < 3; i++) s.line([on(0, 2.5 - i * 0.6), on(i === 2 ? 1.2 : 2.2, 2.5 - i * 0.6)], { delay: 0.4, w: 1.6 }); s.line([on(1.2, 0.6), on(1.55, 0.3), on(2.2, 1.05)], { delay: 0.5, w: 3.4, ink: C.green })
  return { group: wrap(s, m), mats: m }
}

export function trailHill(face: THREE.Texture): Station {
  const m = makeMats(), s = new Sketch()
  // a winding trail of read pages leading to Trail
  s.geo(new THREE.SphereGeometry(8.5, 30, 12, 0, Math.PI * 2, 0, 0.95).translate(0, -4.95, 0), 0, 0, -1.5, { edges: false, hull: true, delay: 0.1, color: '#e4ecd2' })
  const pg = (x: number, z: number, ry: number, d: number, c = '#ffffff') => { s.box(2.6, 0.14, 3.3, x, 0, z, { rot: [0, ry, 0], delay: d, color: c }); const cs = Math.cos(ry), sn = Math.sin(ry); for (let i = 0; i < 4; i++) { const lz = -1.1 + i * 0.62, a: V3 = [x + -0.9 * cs + lz * sn, 0.18, z + 0.9 * sn + lz * cs], b: V3 = [x + 0.8 * cs + lz * sn, 0.18, z - 0.8 * sn + lz * cs]; s.line([a, b], { w: 1, delay: d, ink: i ? C.ink : C.blue }) } }
  pg(-12, 6.6, 0.3, 0.1); pg(-8.6, 8, -0.2, 0.2); pg(-4.6, 7.4, 0.25, 0.3); pg(-0.6, 8.4, -0.12, 0.4, C.yellow); pg(4, 7.4, 0.2, 0.5); pg(8.4, 6.2, 0.5, 0.6)
  const tree = (x: number, z: number, k: number) => { s.cyl(0.16 * k, 0.2 * k, 1.4 * k, x, 0, z, { delay: 0.5 }, 8); s.cyl(0.02, 1.2 * k, 2.8 * k, x, 1.2 * k, z, { delay: 0.6, color: '#cfe6d3' }, 9) }
  tree(-9.6, -3, 1.2); tree(-11.4, 0, 0.9); tree(9.6, -3.4, 1.4); tree(11.8, -0.6, 1)
  const group = wrap(s, m)
  const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: face, transparent: true, depthWrite: false })); p.position.set(0, 7, 0); p.renderOrder = 12; p.name = 'trail'; group.add(p)
  return { group, mats: m, tick: (t, up) => { const k = Math.max(0, Math.min(1, up * 3 - 2)); p.visible = k > 0.01; p.scale.set(k, k * (1 + Math.sin(t * 2.2) * 0.02), 1); p.position.y = 1.4 + 4 * k } }
}

export function landscape(): Station {
  // the objective's surface: a small local hill, and the higher one past it
  const m = makeMats(), s = new Sketch()
  const f = (x: number, z: number) => Math.max(0, 3.4 * Math.exp(-((x + 8) ** 2 + (z - 1.5) ** 2) / 11) + 11.5 * Math.exp(-((x - 5) ** 2 + (z + 1.5) ** 2) / 19) + 1.1 + 0.55 * Math.sin(x * 0.75) * Math.cos(z * 0.8) - 1.4 * Math.exp(-((x + 2.6) ** 2 + z * z) / 9))
  const W = 28, D = 15, nx = 56, nz = 30, g = new THREE.PlaneGeometry(W, D, nx, nz).rotateX(-Math.PI / 2), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); g.computeVertexNormals()
  s.geo(g, 0, 0, 0, { edges: false, delay: 0.3 })
  for (let j = 0; j <= 15; j++) s.line(Array.from({ length: nx + 1 }, (_, i) => { const x = -W / 2 + (i * W) / nx, z = -D / 2 + j; return [x, f(x, z) + 0.03, z] as V3 }), { w: j % 15 ? 0.95 : 1.9, delay: 0.3, at: (j / 15) * 0.8 })
  for (let j = 0; j <= 28; j++) s.line(Array.from({ length: nz + 1 }, (_, i) => { const x = -W / 2 + j, z = -D / 2 + (i * D) / nz; return [x, f(x, z) + 0.03, z] as V3 }), { w: j % 28 ? 0.95 : 1.9, delay: 0.3, at: (j / 28) * 0.8 })
  const way: V3[] = Array.from({ length: 41 }, (_, i) => { const k = i / 40, x = -8 + 13 * k, z = 1.5 - 3 * k + Math.sin(k * Math.PI) * 3.2; return [x, f(x, z) + 0.1, z] })
  for (let i = 0; i < 40; i += 2) s.line([way[i], way[i + 1]], { ink: C.red, w: 3.2, delay: 0.3, at: 0.9 })
  s.line([[5, 12.3, -1.5], [5, 16.4, -1.5]], { w: 2.2, delay: 0.3 }); s.geo(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([5, 16.4, -1.5, 8.2, 15.4, -1.5, 5, 14.4, -1.5], 3)).setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)), 0, 0, 0, { color: C.red, delay: 0.3, shadow: false })
  const group = wrap(s, m), b = new Sketch(); b.ball(0.8, 0, 0, 0, { color: C.blue, shadow: false }); const ball = b.build(makeMats(1, 1)); group.add(ball)
  return { group, mats: m, tick: (t, up) => { ball.visible = up > 0.97; const c = (t * 0.11) % 1.25, e = Math.min(1, c), q = along(way, e < 0.35 ? e * 0.7 : 0.245 + ((e - 0.35) / 0.65) ** 1.4 * 0.755); ball.position.set(q[0], q[1] + 0.7, q[2]) } }
}

export function headphones(): Station {
  const m = makeMats(), s = new Sketch()
  s.geo(new THREE.TorusGeometry(5.2, 0.5, 12, 40, Math.PI), 0, 5.4, 0, { edges: false, hull: true, delay: 0.3 })
  for (const k of [-1, 1]) { s.cyl(2.5, 2.5, 1.5, k * 5.2 - 0.75, 4.2, 0, { rot: [0, 0, -Math.PI / 2], delay: 0.3, color: C.yellow }); s.cyl(1.9, 2.3, 0.9, k * 5.2 - (k > 0 ? 0.75 : -0.75), 4.2, 0, { rot: [0, 0, (k * Math.PI) / 2], delay: 0.3, color: '#ffffff' }) }
  // audiogram on the page
  for (let i = 0; i <= 6; i++) s.line([[-10 + i * 3.3, 0.02, 5], [-10 + i * 3.3, 0.02, 10]], { w: 0.9 }); for (let i = 0; i <= 3; i++) s.line([[-10, 0.02, 5 + i * 1.66], [9.8, 0.02, 5 + i * 1.66]], { w: 0.9 })
  s.line([[-10, 0.05, 6], [-6.7, 0.05, 6.3], [-3.4, 0.05, 6.1], [-0.1, 0.05, 7.2], [3.2, 0.05, 8.7], [6.5, 0.05, 8.1], [9.8, 0.05, 7]], { ink: C.red, w: 3, at: 0.8 })
  const group = wrap(s, m), wm = makeMats(1, 1), waves: THREE.Group[] = []
  for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { const q = new Sketch(); q.line(ring(2.4, 0, 0, 0, 'z', k > 0 ? -0.75 : Math.PI - 0.75, k > 0 ? 0.75 : Math.PI + 0.75, 16), { ink: C.blue, w: 2.6 }); const w = q.build(wm); w.userData = { i, k }; waves.push(w); group.add(w) }
  return { group, mats: m, tick: (t, up) => waves.forEach((w) => { const { i, k } = w.userData as { i: number; k: number }, f = (t * 0.4 + i / 3) % 1; w.visible = up > 0.95 && f < 0.9; w.position.set(k * 5.2, 4.2, 0); w.scale.setScalar(1.2 + f * 1.6) }) }
}

export function vans(): Station {
  const m = makeMats(), s = new Sketch()
  const stops: V3[] = [[-12, 0, 5], [-7, 0, 0.6], [-9, 0, -5], [0, 0, -4], [2, 0, 3], [8, 0, 5.4], [12, 0, -1], [7, 0, -5.6]]
  const loop: V3[] = [...stops, stops[7]]
  s.line(loop.map((p) => [p[0], 0.04, p[2]] as V3), { ink: C.red, w: 3 })
  const house = (x: number, z: number, k: number, d: number) => { s.box(2.6 * k, 2 * k, 2.2 * k, x, 0, z, { delay: d }); const r = new THREE.Shape(); r.moveTo(-1.6 * k, 0); r.lineTo(1.6 * k, 0); r.lineTo(0, 1.4 * k); r.closePath(); s.geo(new THREE.ExtrudeGeometry(r, { depth: 2.6 * k, bevelEnabled: false }), x, 2 * k, z - 1.3 * k, { delay: d + 0.1 }); s.box(0.6 * k, 1.1 * k, 0.05, x, 0, z + 1.1 * k, { delay: d, tone: 0.4 }) }
  house(-3.4, 5.4, 1, 0.2); house(-13, -2, 1.1, 0.3); house(-4.6, -7.6, 1.2, 0.4); house(5, -0.8, 1.2, 0.4); house(12.6, 3.6, 1, 0.5); house(11.6, -6.6, 1.1, 0.5); house(3.6, -8.4, 1, 0.6)
  stops.forEach((p, i) => { s.cyl(0.02 + 0.5, 0.03, 1.7, p[0], 0, p[2], { delay: 0.3 + i * 0.06, color: C.red }, 10); s.ball(0.75, p[0], 2, p[2], { delay: 0.3 + i * 0.06, color: C.red }) })
  const group = wrap(s, m)
  const mk = () => { const q = new Sketch(); q.box(1.9, 1.5, 1.3, -0.3, 0.35, 0, { color: C.yellow }); q.box(0.8, 1, 1.3, 1.05, 0.35, 0, { color: '#ffffff' }); for (const x of [-0.8, 0.9]) for (const z of [-0.7, 0.5]) q.cyl(0.36, 0.36, 0.2, x, 0.36, z, { rot: [Math.PI / 2, 0, 0], color: C.ink }, 10); return q.build(makeMats(1, 1)) }
  const vs = [0, 1, 2].map(() => { const v = mk(); group.add(v); return v })
  return { group, mats: m, tick: (t, up) => vs.forEach((v, i) => { v.visible = up > 0.96; let f = (t * 0.03 + i * 0.66) % 2; const back = f > 1; if (back) f = 2 - f; const p = along(stops, f); v.position.set(p[0], 0, p[2] + (back ? 0.9 : -0.1)); v.rotation.y = heading(stops, f) + (back ? Math.PI : 0) }) }
}

export function campus(): Station {
  const m = makeMats(), s = new Sketch()
  // the Tirumala hills behind the campus
  for (let r = 0; r < 4; r++) {
    const z = -14 + r * 2.6, f = (x: number) => (7.6 - r * 1.6) * (1 - (x / 21) ** 2) * (0.72 + 0.2 * Math.sin(x * 0.33 + r * 2.1) + 0.12 * Math.sin(x * 0.83 + r)) + 1.6 - r * 0.2
    const xs = Array.from({ length: 49 }, (_, i) => -20 + (i * 40) / 48), sh = new THREE.Shape(); sh.moveTo(-20, 0); xs.forEach((x) => sh.lineTo(x, Math.max(0, f(x)))); sh.lineTo(20, 0)
    s.geo(new THREE.ShapeGeometry(sh), 0, 0, z, { delay: r * 0.06, edges: false, shadow: false, color: r % 2 ? C.paper : '#e4ecd2' }); s.line(xs.map((x) => [x, Math.max(0, f(x)), z + 0.02] as V3), { delay: r * 0.06, w: 2 })
    for (let i = 3; i < 46; i += 2) { const x = xs[i], y = f(x); if (y > 1.4) s.line([[x, y - 0.35, z + 0.04], [x - 0.5, y - 0.9 - ((i * 7) % 5) * 0.32, z + 0.04]], { delay: r * 0.06, w: 1 }) }
  }
  const block = (w: number, h: number, x: number, z: number, d: number) => { s.box(w, h, 4, x, 0, z, { delay: d }); for (let r = 0; r < Math.floor(h / 1.9); r++) for (let i = 0; i < Math.floor(w / 1.5); i++) { const a = x - w / 2 + 0.6 + i * 1.5, b = 0.7 + r * 1.9; s.line([[a, b, z + 2.02], [a + 0.8, b, z + 2.02], [a + 0.8, b + 1, z + 2.02], [a, b + 1, z + 2.02], [a, b, z + 2.02]], { w: 1, delay: d, at: d + 0.3 }) } }
  block(9, 6, -7.2, -2, 0.3); block(9, 6, 7.2, -2, 0.4); block(5.4, 8.4, 0, -2.6, 0.5)
  // the cap, thrown
  const group = wrap(s, m), q = new Sketch()
  q.cyl(1.9, 2, 1.3, 0, -1.3, 0, { color: C.blue }); q.box(5.6, 0.25, 5.6, 0, 0, 0, { color: C.blue, rot: [0, 0.78, 0] }); q.line([[0, 0.3, 0], [2.6, 0.3, 1.8], [2.7, -1.8, 1.9]], { ink: C.yellow, w: 3.4 }); q.ball(0.34, 2.7, -2, 1.9, { color: C.yellow, shadow: false })
  const cap = q.build(makeMats(1, 1)); group.add(cap)
  return { group, mats: m, tick: (t, up) => { cap.visible = up > 0.9; cap.position.set(0, 11.6 + Math.abs(Math.sin(t * 1.1)) * 2.2, -1.4); cap.rotation.set(0.24 + Math.sin(t * 1.1) * 0.12, t * 0.3, 0.1) } }
}
