import * as T from 'three'
import {
  pi,
  tau,
  sin,
  cos,
  v,
  group,
  mesh,
  mat,
  box,
  ball,
  cyl,
  ring,
  tube,
  loft,
  batch,
  canvas,
  seed,
} from './geo'
import { basic, soft, particles } from './studio'
import { character } from './character'
import { pose, clamp } from './motion'
const ink = mat('Obsidiana', 0x10111b, 0.43, 0.45),
  metal = mat('Acero', 0x363647, 0.33, 0.72),
  silver = mat('Porcelana', 0xe8edff, 0.26, 0.38)
const cyan = basic(0x59ddff),
  ultra = basic(0xb58aff),
  faint = basic(0x9588ff, 0.23),
  red = basic(0xff3d3d),
  white = basic(0xfdfaff)
function halo(p, x, y, z, w, c = 0x9b59ff, a = 0.7) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: c,
      depthWrite: false,
      opacity: a,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  )
  p.add(s)
  s.position.set(x, y, z)
  s.scale.set(w, w, 1)
  return s
}
function label(p, lines, x, y, z, w, h, color = '#c5aaff', size = 38) {
  const tex = canvas(768, Math.round((768 * h) / w), (c, W, H) => {
    c.fillStyle = '#0a081dd8'
    c.fillRect(0, 0, W, H)
    c.fillStyle = color
    c.fillRect(0, 0, 7, H)
    c.fillRect(0, 0, W, 2)
    c.fillRect(0, H - 2, W, 2)
    c.font = '500 ' + size + 'px "IBM Plex Mono",monospace'
    lines.forEach((s, i) => c.fillText(s, 43, ((i + 0.72) * H) / lines.length, W - 70))
  })
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, depthWrite: false }),
    x,
    y,
    z,
  )
}
function companion(p) {
  const orb = group(p, 'Compañero')
  ball(orb, silver, 0.157, 0.16, 0.154)
  ball(orb, ink, 0.139, 0.116, 0.094, 0, 0.005, 0.083)
  ring(orb, metal, 0.079, 0.011, 0, 0.006, 0.144)
  ball(orb, cyan, 0.059, 0.059, 0.042, 0, 0.006, 0.146)
  ball(orb, white, 0.042, 0.042, 0.028, 0, 0.006, 0.166)
  halo(orb, 0, 0.006, 0.19, 0.38, 0x55ccff, 0.65)
  for (let s of [-1, 1]) {
    const arm = group(orb, 'Aleta' + s, s * 0.165, -0.026, 0)
    ball(arm, silver, 0.04, 0.088, 0.048, 0, -0.038)
    arm.rotation.z = s * 0.52
  }
  loft(orb, silver, [
    [-0.137, 0.087, 0.08],
    [-0.194, 0.12, 0.099],
    [-0.248, 0.103, 0.096],
    [-0.307, 0.06, 0.062],
    [-0.324, 0, 0],
  ])
  ring(orb, cyan, 0.062, 0.007, 0, -0.299).rotation.x = pi / 2
  const orbit = ring(orb, faint, 0.253, 0.002)
  orbit.rotation.x = 1.12
  for (let i = 0; i < 5; i++)
    ball(
      orbit,
      i === 0 ? white : cyan,
      0.009,
      0.009,
      0.009,
      0.253 * cos(i * 1.257),
      0.253 * sin(i * 1.257),
      0,
      8,
    )
  return (t, x = 0.626, y = 1.49, z = 0.081) => {
    orb.position.set(x, y + 0.048 * sin(t * 2.35), z)
    orb.rotation.set(0.16 * sin(t * 1.2), -0.79 + 0.46 * cos(t), 0.13 * sin(1.3 * t))
    orbit.rotation.z = t
    for (let s of [-1, 1]) orb.getObjectByName('Aleta' + s).rotation.z = s * (0.47 + 0.31 * sin(3 * t))
  }
}
function gate(p) {
  const gate = group(p, 'Umbral', 0, 1.34, -1.23)
  for (let i = 0; i < 5; i++)
    ring(
      gate,
      [ultra, white, metal, faint, faint][i],
      1.29 + i * 0.038,
      [0.022, 0.013, 0.028, 0.005, 0.005][i],
      0,
      0,
      0,
      112,
    )
  for (let i = 0; i < 100; i++) {
    const a = (i / 100) * tau
    box(
      gate,
      i % 5 ? faint : ultra,
      0.009,
      i % 5 ? 0.038 : 0.103,
      0.009,
      1.51 * sin(a),
      1.51 * cos(a),
    ).rotation.z = -a
  }
  for (let i = 0; i < 15; i++)
    halo(gate, 1.3 * sin((tau * i) / 15), 1.3 * cos((tau * i) / 15), 0.015, 1.14, 0x863bff, 0.54)
  batch(gate)
  return gate
}
function network(p, large = false) {
  const vertices = [],
    links = [],
    rand = seed(918),
    N = large ? 64 : 19,
    R = large ? 1.31 : 0.346
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996,
      h = 1 - (2 * (i + 0.5)) / N,
      r = R * Math.sqrt(1 - h * h),
      x = r * cos(a),
      z = r * sin(a)
    const point = v(x, h * R, z)
    vertices.push(point)
    ball(p, i % 3 ? cyan : white, 0.013, 0.013, 0.013, x, h * R, z, 8)
    for (let j = 0; j < i; j++)
      if (vertices[j].distanceTo(point) < R * (large ? 0.644 : 1.04)) links.push(vertices[j], point)
    if (rand() > 0.27) halo(p, x, h * R, z, 0.153, i % 2 ? 0x00baff : 0x9861ff, 0.72)
  }
  const lines = new T.LineSegments(
    new T.BufferGeometry().setFromPoints(links),
    new T.LineBasicMaterial({ color: 0x79dfff, transparent: true, opacity: large ? 0.36 : 0.71 }),
  )
  p.add(lines)
  batch(p)
}
export const spots = [
  [-2.8, -2.61],
  [0, -3.76],
  [2.8, -2.61],
  [3.57, 1.49],
  [-3.57, 1.49],
]
export function world(scene) {
  const cached = new Map()
  function set(id) {
    const g = group(scene, 'Escena ' + id)
    let update = () => {}
    if (id === 1 || id === 10) {
      const a = label(
        g,
        id === 1
          ? ['const blocks = [0, 0]', 'const id = blocks.join("")', 'console.log("<" + id + ">")']
          : ['PROJECT_00', 'STATUS: CLASSIFIED'],
        -0.332,
        1.03,
        0.319,
        0.307,
        0.13,
        '#95cfff',
        37,
      )
      a.rotation.y = 0.41
      const b = label(
        g,
        [
          'Java   Kotlin   Python   Dart',
          'JS    HTML    CSS    XML    SQL',
          'MySQL    Flutter    Android Studio',
          'Git   GitHub   Linux   Godot   GDScript',
        ],
        0.354,
        1.101,
        0.302,
        0.32,
        0.161,
        '#cfbcff',
        33,
      )
      b.rotation.y = -0.46
      const orb = id === 10 ? companion(g) : null
      const ok = label(g, ['>  <00>   ✓'], 0.348, 0.984, 0.338, 0.254, 0.054, '#94ffcf', 52)
      const err = label(g, ['>  SyntaxError'], 0.348, 0.984, 0.338, 0.254, 0.054, '#ff838a', 52)
      ok.rotation.y = err.rotation.y = -0.46
      update = (t, x, y, e) => {
        a.position.y = 1.035 + 0.018 * sin(t)
        err.visible = id === 1 && e % 12 < 5
        ok.visible = id === 1 && !err.visible
        b.visible = id === 1
        orb?.(t, 0.433, 1.307, -0.16)
        if (id === 10) a.visible = e < 6
      }
    }
    if (id === 2 || id === 4) {
      const cloud = group(g, 'Grafo', id === 4 ? 0 : 0.5, id === 4 ? 1.28 : 1.24, id === 4 ? -1.27 : 0.377)
      network(cloud, id === 4)
      if (id === 4) particles(g, 2400, 4.7, -1, 0x62efff, 0.027)
      else {
        cloud.scale.setScalar(0.78)
        label(
          g,
          ['SELECT id, name', 'FROM nodes', 'ORDER BY score DESC'],
          -0.34,
          1.16,
          0.226,
          0.323,
          0.133,
          '#83deff',
          47,
        ).rotation.y = 0.49
        ring(cloud, faint, 0.388, 0.003)
      }
      update = (t, x, y) => {
        cloud.rotation.set(0.24 * sin(t * 0.4) + y * 0.59, t * 0.19 + x * 0.89, 0.21)
      }
    }
    if (id === 3) {
      const hall = group(g, 'Laboratorio')
      for (let i = 0; i < 11; i++) {
        let z = -i * 1.37 - 0.1
        for (let s of [-1, 1]) {
          box(hall, metal, 0.17, 3.24, 0.15, s * 1.41, 1.56, z)
          box(hall, ink, 0.12, 3.2, 1.36, s * 1.545, 1.56, z - 0.68)
          box(hall, red, 0.025, 0.92, 0.05, s * 1.31, 1.69, z + 0.036)
          box(hall, red, 0.022, 0.03, 1.35, s * 1.44, 0.152, z - 0.66)
          box(hall, ink, 0.51, 0.51, 0.18, s * 1.34, 2.97, z).rotation.z = pi / 4
          halo(hall, s * 1.23, 1.84, z + 0.06, 1.42, 0xff1212, 0.61)
        }
        box(hall, metal, 2.92, 0.109, 0.138, 0, 3.13, z)
        box(hall, i % 2 ? red : white, 0.93, 0.062, 0.119, 0, 3.071, z + 0.076)
      }
      box(hall, ink, 3.07, 0.05, 15, 0, -0.025, -7.3)
      box(hall, ink, 3.07, 0.05, 15, 0, 3.22, -7.3)
      box(hall, ink, 3.55, 3.38, 0.15, 0, 1.46, -10)
      batch(hall)
      const doors = [-1, 1].map((s) => box(g, metal, 1.48, 3.14, 0.1, s * 0.742, 1.58, -1.42, 0.046))
      const watcher = group(g, 'Sombra', -0.81, 0.85, -3.96)
      loft(watcher, ink, [
        [-0.846, 0.262, 0.19],
        [-0.63, 0.196, 0.146],
        [-0.14, 0.142, 0.118],
        [0.244, 0.163, 0.136],
        [0.456, 0.242, 0.162],
        [0.55, 0.218, 0.153],
        [0.646, 0.089, 0.092],
      ])
      ball(watcher, ink, 0.112, 0.156, 0.13, 0, 0.754, 0)
      for (let s of [-1, 1]) {
        tube(
          watcher,
          ink,
          [
            [0.228 * s, 0.47, 0],
            [0.219 * s, 0.202, 0.064],
            [s * 0.251, -0.097, 0.071],
            [s * 0.286, -0.262, 0.038],
          ],
          0.041,
          8,
        )
        ball(watcher, red, 0.022, 0.009, 0.016, s * 0.041, 0.772, 0.129)
      }
      label(g, ['E R E B O   /   B-04'], -0.944, 1.86, -0.412, 0.6, 0.131, '#ff8b89', 46)
      update = (t, x, y, e) => {
        doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (0.742 + clamp(e * 0.72) * 1.44)))
        watcher.position.x = -0.8 + 0.26 * sin(t)
      }
    }
    if (id === 5) {
      const h = group(g, 'Esqueleto de ejemplo', -0.633, 0.34, 0.042)
      h.scale.setScalar(0.68)
      const pairs = [
        [0, 1],
        [1, 2],
        [1, 3],
        [1, 4],
        [3, 5],
        [4, 6],
        [5, 7],
        [6, 8],
        [2, 9],
        [2, 10],
        [9, 11],
        [10, 12],
      ]
      const joints = Array.from({ length: 13 }, () => ball(h, cyan, 0.033, 0.033, 0.033, 0, 0, 0, 10))
      const links = pairs.map(() => cyl(h, white, 0.006, 1, 0, 0, 0, 8))
      ring(h, faint, 0.143, 0.005, 0, 1.715)
      update = (t) => {
        const f = sin(t * 2),
          points = [
            [0, 1.715],
            [0, 1.39],
            [0, 0.91],
            [-0.22, 1.39],
            [0.22, 1.39],
            [-0.427, 1.46 - 0.18 * f],
            [0.427, 1.46 + 0.18 * f],
            [-0.45, 1.68 - 0.24 * f],
            [0.45, 1.68 + 0.24 * f],
            [-0.127, 0.5],
            [0.127, 0.5],
            [-0.154, 0.095],
            [0.154, 0.095],
          ]
        joints.forEach((n, i) => n.position.set(...points[i], 0))
        links.forEach((n, i) => {
          const a = joints[pairs[i][0]].position,
            b = joints[pairs[i][1]].position
          n.position.lerpVectors(a, b, 0.5)
          n.scale.y = a.distanceTo(b)
          n.quaternion.setFromUnitVectors(v(0, 1), v().subVectors(b, a).normalize())
        })
      }
    }
    if (id === 6) {
      const phones = ['TunningGarage', 'Click Fast!', 'Flutter'].map((name, i) => {
        const q = group(g, name, i === 2 ? 0.55 : -0.535, i === 1 ? 0.82 : 1.418, i === 2 ? 0.1 : 0.27)
        box(q, metal, 0.257, 0.487, 0.027, 0, 0, 0, 0.013, 4)
        box(q, ink, 0.245, 0.473, 0.015, 0, 0, 0.011, 0.007)
        label(q, [name], 0, -0.131, 0.023, 0.213, 0.057, '#f3edff', 85)
        if (i === 1) ball(q, cyan, 0.075, 0.075, 0.016, 0, 0.035, 0.02)
        else if (i === 2) box(q, cyan, 0.127, 0.127, 0.014, 0, 0.035, 0.027).rotation.z = 0.785
        else {
          box(q, ultra, 0.186, 0.06, 0.029, 0, 0.011, 0.022, 0.014)
          box(q, ultra, 0.117, 0.077, 0.021, 0, 0.047, 0.022, 0.01)
          for (let s of [-1, 1]) ring(q, white, 0.021, 0.006, 0.057 * s, -0.013, 0.044)
        }
        return q
      })
      update = (t) =>
        phones.forEach((p, i) => {
          p.rotation.y = 0.46 * cos(t + i)
          p.rotation.z = 0.13 * sin(t * 0.8 + i)
          p.position.y = (i === 1 ? 0.813 : 1.416) + 0.044 * sin(t + i)
        })
    }
    if (id === 7 || id === 9) {
      const bot = companion(g),
        idea = mesh(
          g,
          new T.IcosahedronGeometry(0.13, 1),
          new T.MeshBasicMaterial({ color: 0x89eaff, wireframe: true }),
          0.437,
          1.29,
          0.392,
        )
      const portal = id === 9 ? gate(g) : null
      update = (t, x, y, e) => {
        bot(t, (id === 9 ? 0.642 : 0.612) + 0.53 * (1 - clamp(e * 0.38)))
        idea.rotation.set(t, t * 0.64, 0)
        idea.scale.setScalar(id === 9 ? 0.001 : (0.87 + 0.21 * sin(2 * t)) * clamp((e - 0.8) * 0.62))
        if (portal) portal.rotation.z = t * 0.086
      }
    }
    if (id === 8) {
      const mirrors = [],
        template = character()
      for (let i = 0; i < 6; i++) {
        const a = (i < 3 ? -1 : 1) * (0.36 + 0.51 * (i % 3)),
          q = group(g, 'Reflejo' + i, 1.87 * sin(a), 0.22, -1.94 * cos(a))
        q.rotation.y = -a * 0.58
        box(q, ink, 0.768, 1.77, 0.028, 0, 0.808, -0.14, 0.014)
        for (let s of [-1, 1]) box(q, i % 2 ? cyan : ultra, 0.012, 1.78, 0.023, 0.38 * s, 0.808, -0.133)
        pose(template, [2, 3, 7, 9, 14, 6][i], i)
        const mirror = template.root.clone()
        mirror.scale.setScalar(0.716)
        mirror.position.y = 0.089
        q.add(mirror)
        mirrors.push(mirror.getObjectByName('Cabeza'))
        mirror.rotation.y = a * 0.06
        label(q, [['{ }', 'λ', 'EREBO', 'XYZ', 'AI', '00'][i]], 0, 0.023, 0.17, 0.41, 0.098, '#ccbaff', 87)
      }
      update = (t, x, y) =>
        mirrors.forEach((h, i) => h.rotation.set(0.15 * sin(t + i), x * 0.5 + 0.29 * cos(t + i), y * 0.18))
    }
    if (id === 11) {
      spots.forEach(([x, z], i) => {
        const q = group(g, 'Expositor' + i, x, 0, z)
        cyl(q, metal, 0.42, 0.714, 0, 0.357)
        cyl(q, ink, 0.447, 0.072, 0, 0.714)
        ring(q, ultra, 0.405, 0.009, 0, 0.758).rotation.x = pi / 2
        mesh(q, new T.IcosahedronGeometry(0.181, 0), i % 2 ? ultra : cyan, 0, 1.072).rotation.z = 0.38 * i
        label(
          q,
          [['EREBO', 'LINK', 'MOCAP', 'APPS', '00'][i]],
          0,
          1.6,
          0,
          0.72,
          0.205,
          '#f8f2ff',
          111,
        ).rotation.y = Math.atan2(-x, -z)
      })
      for (let i = 0; i < 48; i++) {
        const a = (tau * i) / 48
        box(g, i % 6 === 0 ? ultra : metal, 0.06, 3.37, 0.06, 5.9 * sin(a), 1.684, 5.9 * cos(a))
      }
      batch(g)
    }
    cached.set(id, { g, update })
    return cached.get(id)
  }
  return (id, t, px, py, e) => {
    const active = cached.get(id) || set(id)
    cached.forEach((item) => (item.g.visible = item === active))
    active.update(t, px, py, e)
  }
}
