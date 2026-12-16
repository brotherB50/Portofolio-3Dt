import * as T from 'three'
import { character } from './character'
import { performer } from './motion'
import { chair, desk } from './furniture'
import { lighting, sky } from './light'
import { v, cos, sin, pi, tau, canvas, seed, mesh, group, ring } from './geo'
export const basic = (color, opacity = 1) =>
  new T.MeshBasicMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    side: T.DoubleSide,
    depthWrite: opacity >= 1,
  })
export const soft = canvas(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 1, 64, 64, 64)
  g.addColorStop(0, 'white')
  g.addColorStop(0.21, '#ffffff95')
  g.addColorStop(0.57, '#ffffff24')
  g.addColorStop(1, '#ffffff00')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
export function particles(p, n, r, offset = 0, color = 0xc6b6ff, size = 0.025) {
  const rng = seed(n + 42),
    pts = []
  for (let i = 0; i < n; i++)
    pts.push(v((rng() - 0.5) * r, (rng() - 0.5) * r * 0.67 + 1, offset + (rng() - 0.7) * r))
  const q = new T.Points(
    new T.BufferGeometry().setFromPoints(pts),
    new T.PointsMaterial({
      color,
      size,
      map: soft,
      transparent: true,
      opacity: 0.91,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  p.add(q)
  return q
}
export function studio(el) {
  const renderer = new T.WebGLRenderer({
    canvas: el,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(26, 1, 0.018, 37),
    scene = new T.Scene(),
    rig = character(),
    animate = performer(rig)
  const gl = renderer.getContext(),
    dbg = gl.getExtension('WEBGL_debug_renderer_info'),
    cpu = dbg && /swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  if (cpu) for (const m of Object.values(rig.m)) m.bumpMap = null
  scene.background = sky()
  const light = lighting(scene, renderer),
    seat = chair(),
    table = desk()
  scene.add(rig.root, seat, table)
  const floor = group(scene, 'Suelo')
  const ground = canvas(512, 512, (c) => {
    const g = c.createRadialGradient(253, 254, 12, 253, 254, 256)
    g.addColorStop(0, '#1b152d')
    g.addColorStop(0.21, '#261e3e')
    g.addColorStop(0.48, '#150f28')
    g.addColorStop(0.84, '#130e2400')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
  })
  mesh(
    floor,
    new T.PlaneGeometry(19, 19),
    new T.MeshBasicMaterial({ map: ground, transparent: true, opacity: 0.87, depthWrite: false }),
    0,
    0,
    0,
  ).rotation.x = -pi / 2
  for (const i of [1.32, 1.355, 2.2, 3.8, 5.47])
    ring(floor, basic(0x9588ff, 0.23), i, 0.004, 0, 0.002, 0, 124).rotation.x = pi / 2
  const shadow = mesh(
    floor,
    new T.PlaneGeometry(1.75, 1.08),
    new T.MeshBasicMaterial({ color: 0, map: soft, transparent: true, depthWrite: false }),
    0,
    0.01,
    0,
  )
  shadow.rotation.x = -pi / 2
  const dust = particles(scene, 1150, 5.8, -0.4, 0xcac1ff, 0.034),
    embers = particles(scene, 135, 4.6, -0.36, 0xc67aff, 0.058)
  const bloom = mesh(
    rig.word,
    new T.PlaneGeometry(0.288, 0.16),
    new T.MeshBasicMaterial({
      map: soft,
      color: 0xdfd3ff,
      blending: T.AdditiveBlending,
      opacity: 0.127,
      transparent: true,
      depthWrite: false,
    }),
    0,
    0,
    0.002,
  )
  function draw({
    st,
    t,
    d,
    y,
    a,
    h,
    x = 0,
    Y = 0,
    px = 0,
    py = 0,
    dt = 0.016,
    snap = false,
    power = 1,
    work = false,
    noFloor = false,
    focus = v(),
    yaw = 0,
  }) {
    animate(st, t, dt, px, py, snap)
    rig.root.rotation.y = yaw
    rig.word.visible = power > 0.02 && st !== 12
    rig.m.leds.color.setScalar(
      st === 7 && sin(14 * t) > 0.6 ? 0.1 : power * (st === 2 ? 0.884 + 0.105 * sin(t * 4.29) : 1),
    )
    seat.visible = work || [1, 2, 10, 12, 13].includes(st)
    table.visible = work || st === 2
    floor.visible = !noFloor && !table.visible && st !== 1
    shadow.position.set(rig.root.position.x, 0.01, rig.root.position.z)
    dust.rotation.y = t * 0.022
    dust.position.y = 0.16 * sin(t * 0.46)
    embers.rotation.y = -0.052 * t
    bloom.material.opacity = 0.104 + 0.025 * sin(3 * t)
    camera.position.set(focus.x + d * sin(a), y + h, focus.z + d * cos(a))
    camera.lookAt(focus.x, y, focus.z)
    const w = el.width,
      ht = el.height
    camera.setViewOffset(w, ht, -x * w, -Y * ht, w, ht)
    renderer.render(scene, camera)
  }
  return { renderer, rig, light, scene, camera, draw, cpu }
}
