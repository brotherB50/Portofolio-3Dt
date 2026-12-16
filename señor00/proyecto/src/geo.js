import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const pi = Math.PI,
  tau = 2 * pi,
  { sin, cos, abs, sqrt } = Math,
  v = (...a) => new T.Vector3(...a),
  sp = (n, e) => Math.sign(n) * Math.abs(n) ** e
export function group(p, name, x = 0, y = 0, z = 0) {
  let a = new T.Group()
  a.name = name
  a.position.set(x, y, z)
  p?.add(a)
  return a
}
export function mesh(p, g, m, x = 0, y = 0, z = 0) {
  let o = new T.Mesh(g, m)
  o.name = m.name || 'detalle'
  o.position.set(x, y, z)
  p.add(o)
  return o
}
export function mat(name, color, r = 0.45, m = 0.15) {
  return new T.MeshStandardMaterial({ name, color, roughness: r, metalness: m, side: T.DoubleSide })
}
export function box(p, m, w, h, d, x = 0, y = 0, z = 0, r = 0, n = 2) {
  return mesh(p, r ? new RoundedBoxGeometry(w, h, d, n, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
}
export function ball(p, m, w, h, d, x = 0, y = 0, z = 0, n = 22) {
  let o = mesh(p, new T.SphereGeometry(1, n, Math.ceil(n * 0.7)), m, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export function cyl(p, m, r, h, x = 0, y = 0, z = 0, n = 40) {
  return mesh(p, new T.CylinderGeometry(r, r, h, n), m, x, y, z)
}
export function ring(p, m, r, t, x = 0, y = 0, z = 0, n = 56) {
  return mesh(p, new T.TorusGeometry(r, t, 8, n), m, x, y, z)
}
export function tube(p, m, points, r, n = 5, div = 0, loop = false) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        points.map((el) => v(...el)),
        loop,
      ),
      div || Math.max(3, points.length * 2),
      r,
      n,
      loop,
    ),
    m,
  )
}
export function grid(p, m, U, V, fn, flip = false, closed = false) {
  let pos = [],
    uv = [],
    ix = []
  for (let j = 0; j <= V; j++)
    for (let i = 0; i <= U; i++) {
      pos.push(...fn(i / U, j / V, i, j))
      uv.push(i / U, j / V)
      if (i < U && j < V) {
        let a = j * (U + 1) + i,
          b = a + 1,
          c = a + U + 1,
          d = c + 1
        ix.push(...(flip ? [a, c, b, c, d, b] : [a, b, c, c, b, d]))
      }
    }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  if (closed) {
    let n = g.attributes.normal
    for (let j = 0; j <= V; j++) {
      let i = j * (U + 1),
        mid = v()
          .fromBufferAttribute(n, i)
          .add(v().fromBufferAttribute(n, i + U))
          .normalize()
      for (let k of [i, i + U]) n.setXYZ(k, mid.x, mid.y, mid.z)
    }
  }
  return mesh(p, g, m)
}
// Interpola perfiles superelípticos a lo largo de Y o Z.
export function loft(p, m, rows, n = 32, e = 1, zAxis = false, warp = null) {
  let up = rows[0][0] < rows.at(-1)[0]
  return grid(
    p,
    m,
    n,
    rows.length - 1,
    (u, t, i, j) => {
      let [y, w, d, c = 0, x = 0, k = e] = rows[j],
        a = u * tau,
        X = x + w * sp(sin(a), k),
        Z = c + d * sp(cos(a), k)
      if (warp) [X, y, Z] = warp(X, y, Z, a, t, j)
      return zAxis ? [X, Z, y] : [X, y, Z]
    },
    zAxis ? up : !up,
    true,
  )
}
export function surf(rows, y, x) {
  let j = 0
  while (j < rows.length - 2 && rows[j + 1][0] < y) j++
  let a = rows[j],
    b = rows[j + 1],
    f = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1)
  let [_, w, d, c, X, k] = a.map((n, i) => T.MathUtils.lerp(n, b[i], f))
  return c + d * Math.pow(Math.max(0.001, 1 - Math.pow(Math.min(abs((x - X) / w), 1), 2 / k)), k / 2)
}
export function batch(root) {
  const nodes = []
  root.traverse((o) => {
    if (o.isGroup) nodes.push(o)
  })
  for (const a of nodes) {
    const by = new Map()
    for (const o of a.children)
      if (o.isMesh) {
        if (!by.has(o.material)) by.set(o.material, [])
        by.get(o.material).push(o)
      }
    for (const [m, set] of by)
      if (set.length > 1) {
        const geos = set.map((o) => {
          o.updateMatrix()
          const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
          g.applyMatrix4(o.matrix)
          return g
        })
        const g = mergeGeometries(geos)
        if (g) {
          mesh(a, g, m)
          set.forEach((o) => {
            a.remove(o)
            o.geometry.dispose()
          })
        }
        geos.forEach((g) => g.dispose())
      }
  }
}
export function canvas(w, h, paint) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
export function seed(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
