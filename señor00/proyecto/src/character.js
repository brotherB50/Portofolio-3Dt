import * as T from 'three'
import {
  pi,
  tau,
  sin,
  cos,
  v,
  sp,
  group,
  mesh,
  mat,
  box,
  ball,
  cyl,
  ring,
  tube,
  grid,
  loft,
  surf,
  batch,
  canvas,
  seed,
} from './geo'
function fabrics() {
  const suit = mat('Sarga de lana', 0x121118, 0.711, 0.08),
    lapel = mat('Solapas de satén', 0x191824, 0.69, 0.15),
    fold = mat('Costura', 0x111117, 0.7, 0.04),
    stitch = mat('Pespunte', 0x36333e, 0.58, 0.13),
    shirt = mat('Popelina', 0xddd8de, 0.64, 0.04),
    tie = mat('Seda violeta', 0x550b86, 0.6, 0.25),
    knot = mat('Nudo', 0x4a0d74, 0.61, 0.22)
  const leather = mat('Guantes de piel', 0x121119, 0.52, 0.12),
    lacquer = mat('Charol', 0x12111b, 0.28, 0.32),
    sole = mat('Caucho', 0x090911, 0.66, 0.05),
    steel = mat('Acero', 0x777687, 0.25, 0.83),
    graphite = mat('Aluminio anodizado', 0x24222a, 0.31, 0.67),
    shell = mat('Carcasa cerámica', 0x19171f, 0.38, 0.48),
    black = mat('Juntas', 0x07070c, 0.52, 0.13),
    glass = mat('Cristal ahumado', 0x010104, 0.29, 0.82)
  const rand = seed(121),
    fabric = canvas(256, 256, (c, w, h) => {
      const d = c.createImageData(w, h)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let i = 4 * (y * w + x)
          d.data[i] =
            d.data[i + 1] =
            d.data[i + 2] =
              148 + rand() * 55 + 30 * sin(((x + y) * pi) / 2) + 14 * cos((x - y) * pi)
          d.data[i + 3] = 255
        }
      c.putImageData(d, 0, 0)
    })
  fabric.wrapS = fabric.wrapT = T.RepeatWrapping
  fabric.repeat.set(3, 2)
  for (const m of [suit, lapel, tie, knot, shirt, leather, shell]) {
    m.envMapIntensity = m === suit ? 0.19 : m === shirt ? 0.38 : m === lapel ? 0.49 : 0.7
    m.bumpMap = fabric
    m.bumpScale = m === shell ? 0.00006 : m === leather ? 0.00011 : 0.00022
    if ([lapel, tie, knot].includes(m)) {
      m.roughnessMap = fabric
      m.roughness += 0.1
    }
  }
  glass.envMapIntensity = 0.23
  const leds = new T.MeshBasicMaterial({ name: 'Píxeles <00>', color: 0xffffff, toneMapped: false })
  return {
    suit,
    lapel,
    fold,
    stitch,
    shirt,
    tie,
    knot,
    leather,
    lacquer,
    sole,
    steel,
    graphite,
    shell,
    black,
    glass,
    leds,
  }
}
function helmet(head, m) {
  const { graphite, shell, black, glass, steel, leather, leds } = m,
    h = group(head, 'Casco', 0, 0.141, 0.009)
  const profile = [
    [-0.144, 0.0001, 0.0001, 0.004, 0, 0.92],
    [-0.141, 0.041, 0.046, 0.006, 0, 0.96],
    [-0.132, 0.074, 0.076, 0.007, 0, 0.94],
    [-0.113, 0.104, 0.104, 0.005, 0, 0.9],
    [-0.088, 0.124, 0.12, 0.005, 0, 0.87],
    [-0.057, 0.136, 0.132, 0.004, 0, 0.85],
    [-0.034, 0.14, 0.136, 0.004, 0, 0.83],
    [-0.031, 0.1406, 0.1364, 0.004, 0, 0.82],
    [-0.03, 0.1395, 0.135, 0.004, 0, 0.82],
    [-0.028, 0.141, 0.137, 0.004, 0, 0.82],
    [0.003, 0.143, 0.138, 0.003, 0, 0.78],
    [0.037, 0.142, 0.135, 0, 0, 0.74],
    [0.064, 0.139, 0.129, -0.002, 0, 0.68],
    [0.085, 0.137, 0.12, -0.008, 0, 0.63],
    [0.11, 0.134, 0.109, -0.014, 0, 0.58],
    [0.123, 0.131, 0.098, -0.019, 0, 0.54],
    [0.135, 0.127, 0.089, -0.024, 0, 0.51],
    [0.142, 0.121, 0.083, -0.025, 0, 0.5],
    [0.144, 0.115, 0.077, -0.025, 0, 0.48],
  ]
  loft(h, shell, profile, 64, 0.78, true)
  function seam(row, r, material = black) {
    let [z, w, d, c, _, k] = row
    tube(
      h,
      material,
      Array.from({ length: 64 }, (_, i) => [
        w * sp(sin((i * tau) / 64), k),
        c + d * sp(cos((i * tau) / 64), k),
        z,
      ]),
      r,
      6,
      96,
      true,
    )
  }
  seam(profile[8], 0.00115)
  seam(profile[13], 0.00095)
  for (const s of [-1, 1])
    for (let a of [0.53, 1.89])
      tube(
        h,
        black,
        profile
          .slice(a < 1 ? 3 : 1, 14)
          .map(([z, w, d, c, _, k]) => [s * w * sp(sin(a), k), c + d * sp(cos(a), k), z]),
        0.00091,
      )
  const trim = [
    [0.14, 0.12, 0.082, -0.025],
    [0.144, 0.118, 0.079, -0.025],
    [0.145, 0.116, 0.077, -0.025],
    [0.144, 0.113, 0.074, -0.025],
    [0.142, 0.111, 0.072, -0.025],
  ]
  loft(h, graphite, trim, 64, 0.48, true)
  seam([...trim[1], 0, 0.48], 0.00068, steel)
  seam([...trim[3], 0, 0.48], 0.0014, black)
  loft(
    h,
    glass,
    [
      [0.141, 0.114, 0.075, -0.025],
      [0.145, 0.109, 0.071, -0.025],
      [0.147, 0.102, 0.067, -0.025],
      [0.1495, 0.085, 0.055, -0.025],
      [0.1515, 0.061, 0.041, -0.025],
      [0.153, 0.026, 0.017, -0.025],
      [0.1533, 0, 0, -0.025],
    ],
    64,
    0.47,
    true,
  )
  const word = group(h, 'Visor', 0, -0.025, 0.154)
  const chars = [
    ['0000', '0001', '0010', '0100', '1000', '0100', '0010', '0001', '0000'],
    ['01110', '10001', '10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  ]
  let count = 0
  for (const i of [0, 1, 1, 0]) {
    const glyph = chars[i]
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < glyph[y].length; x++) {
        if (glyph[y][x] === '0') continue
        const xx = (count + (count > 13 ? 3 - x : x) - 10) * 0.0083,
          yy = (4 - y) * 0.00845
        let b = box(word, leds, 0.00796, 0.00804, 0.0007, xx, yy, -0.51 * xx * xx - 0.78 * yy * yy)
        b.rotation.y = xx
        b.rotation.x = -yy * 1.5
      }
    count += glyph[0].length + 1
  }
  for (let s of [-1, 1]) {
    let pad = group(h, 'Auricular' + s, s * 0.129, -0.019, -0.005)
    pad.rotation.z = (-s * pi) / 2
    for (let [r, th, y, material] of [
      [0.073, 0.021, 0.007, black],
      [0.071, 0.009, 0.023, graphite],
      [0.067, 0.014, 0.032, shell],
      [0.064, 0.003, 0.04, black],
      [0.061, 0.009, 0.045, graphite],
      [0.056, 0.002, 0.05, steel],
      [0.054, 0.003, 0.052, black],
    ])
      cyl(pad, material, r, th, 0, y, 0, 56)
    ring(pad, leather, 0.061, 0.012, 0, 0.009, 0).rotation.x = pi / 2
    ball(pad, graphite, 0.054, 0.009, 0.054, 0, 0.052, 0, 40)
    ring(pad, black, 0.049, 0.001, 0, 0.055, 0).rotation.x = pi / 2
    box(h, graphite, 0.016, 0.06, 0.044, s * 0.164, 0.048, -0.006, 0.007)
    box(h, black, 0.017, 0.024, 0.035, s * 0.164, 0.062, -0.006, 0.004)
  }
  function arch(r, th, width, start, end, material) {
    grid(
      h,
      material,
      16,
      46,
      (u, t) => {
        const a = start + t * (end - start),
          q = r + th * sp(cos(tau * u), 0.47)
        return [sin(a) * q, cos(a) * q - 0.001, -0.009 + width * sp(sin(tau * u), 0.47)]
      },
      false,
      true,
    )
  }
  arch(0.163, 0.004, 0.023, -1.34, 1.34, black)
  arch(0.169, 0.003, 0.021, -1.28, 1.28, graphite)
  arch(0.156, 0.007, 0.023, -0.96, 0.96, leather)
  arch(0.171, 0.0035, 0.022, -0.83, 0.83, shell)
  for (const s of [-1, 1]) arch(0.17, 0.005, 0.023, s * 0.85, s * 1.13, graphite)
  return word
}
function tailoring(torso, m) {
  const { suit, lapel, fold, shirt, tie, knot, graphite, steel, black, leather } = m
  const rows = [
    [0.045, 0.18, 0.113, -0.002, 0, 0.84],
    [0.051, 0.18, 0.113, -0.002, 0, 0.88],
    [0.078, 0.174, 0.11, 0, 0, 0.86],
    [0.148, 0.163, 0.103, 0.003, 0, 0.85],
    [0.178, 0.162, 0.102, 0.004, 0, 0.86],
    [0.191, 0.164, 0.104, 0.005, 0, 0.86],
    [0.21, 0.163, 0.105, 0.006, 0, 0.88],
    [0.252, 0.171, 0.112, 0.008, 0, 0.9],
    [0.285, 0.183, 0.118, 0.009, 0, 0.89],
    [0.36, 0.205, 0.129, 0.009, 0, 0.87],
    [0.406, 0.215, 0.126, 0.005, 0, 0.85],
    [0.45, 0.226, 0.115, 0.001, 0, 0.84],
    [0.477, 0.231, 0.107, -0.003, 0, 0.82],
    [0.49, 0.231, 0.097, -0.005, 0, 0.81],
    [0.502, 0.216, 0.091, -0.008, 0, 0.84],
    [0.532, 0.136, 0.079, -0.009, 0, 0.95],
    [0.556, 0.082, 0.069, -0.01, 0, 1],
    [0.56, 0.055, 0.048, 0, 0, 1],
  ]
  const z = (y, x) => surf(rows, y, x)
  loft(torso, suit, rows, 56)
  loft(
    torso,
    leather,
    [
      [0.497, 0.065, 0.066],
      [0.53, 0.056, 0.055],
      [0.61, 0.055, 0.054],
      [0.65, 0.066, 0.059],
    ],
    36,
  )
  loft(
    torso,
    shirt,
    [
      [0.507, 0.085, 0.074],
      [0.538, 0.082, 0.078],
      [0.573, 0.069, 0.069],
      [0.574, 0.06, 0.06],
    ],
    40,
    1,
    false,
    (x, y, z, a) => [
      x,
      y - 0.03 * Math.pow(Math.max(0, cos(a)), 3),
      z + 0.025 * Math.pow(Math.max(0, cos(a)), 4),
    ],
  )
  function panel(points, material, s, offset = 0.003, volume = 0.001, edge = null) {
    let pt = (u, t, i, j) => {
      const [y, a, b, h = offset] = points[j],
        x = s * (a + (b - a) * u)
      return [x, y, z(y, x) + h + volume * sin(pi * u)]
    }
    grid(torso, material, 12, points.length - 1, pt, s === -1)
    if (edge)
      tube(
        torso,
        edge,
        points.map((_, j) => pt(1, 0, 0, j)),
        0.00082,
        5,
        points.length * 2,
      )
  }
  for (const s of [-1, 1]) {
    panel(
      [
        [0.25, 0, 0.004],
        [0.284, 0, 0.021],
        [0.36, 0, 0.05],
        [0.405, 0, 0.066],
        [0.45, 0, 0.078],
        [0.49, 0, 0.087],
        [0.505, 0, 0.084],
        [0.523, 0, 0.065],
        [0.537, 0, 0.05, 0.011],
      ],
      shirt,
      s,
      0.003,
      0.0015,
    )
    panel(
      [
        [0.241, -0.001, 0.001, 0.006],
        [0.278, 0.009, 0.034],
        [0.36, 0.035, 0.086],
        [0.41, 0.054, 0.115],
        [0.45, 0.067, 0.137],
        [0.457, 0.069, 0.139],
        [0.47, 0.072, 0.113],
        [0.493, 0.079, 0.089],
        [0.5, 0.08, 0.08],
      ],
      lapel,
      s,
      0.009,
      0.004,
      fold,
    )
    panel(
      [
        [0.441, 0.067, 0.067],
        [0.467, 0.071, 0.11],
        [0.481, 0.074, 0.127],
        [0.489, 0.077, 0.131],
        [0.502, 0.078, 0.12],
        [0.531, 0.079, 0.095],
        [0.545, 0.075, 0.08],
      ],
      lapel,
      s,
      0.01,
      0.0035,
      fold,
    )
    panel(
      [
        [0.433, 0.062, 0.063, 0.017],
        [0.453, 0.05, 0.077, 0.018],
        [0.479, 0.037, 0.086, 0.02],
        [0.5, 0.021, 0.084, 0.024],
        [0.523, 0.008, 0.077, 0.022],
        [0.537, 0.021, 0.072, 0.026],
        [0.551, 0.04, 0.069, 0.015],
        [0.568, 0.053, 0.059, 0.053],
      ],
      shirt,
      s,
      0.019,
      0.004,
      shirt,
    )
    tube(
      torso,
      fold,
      [0.24, 0.285, 0.36, 0.41, 0.45, 0.48, 0.5, 0.53].map((y, i) => {
        let x = s * [0.001, 0.012, 0.035, 0.054, 0.067, 0.074, 0.08, 0.079][i]
        return [x, y, z(y, x) + 0.008]
      }),
      0.0014,
    )
    tube(
      torso,
      shirt,
      [
        [0.434, 0.062, 0.017],
        [0.453, 0.05, 0.018],
        [0.479, 0.037, 0.02],
        [0.5, 0.021, 0.024],
        [0.523, 0.008, 0.022],
      ].map(([y, w, h]) => [s * w, y, z(y, w) + h + 0.001]),
      0.0015,
    )
    const flap = group(torso, 'Cartera' + s, 0.131 * s, 0.126, 0.079)
    flap.rotation.y = s * 0.54
    flap.rotation.z = -s * 0.036
    box(flap, fold, 0.091, 0.046, 0.009, 0, -0.002, 0, 0.004)
    box(flap, suit, 0.09, 0.045, 0.009, 0, 0, 0.002, 0.004)
  }
  const pocket = group(torso, 'Pañuelo', 0.139, 0.375, 0.12)
  pocket.rotation.y = 0.46
  pocket.rotation.z = 0.115
  box(pocket, lapel, 0.075, 0.013, 0.008, 0, 0, 0.001, 0.002)
  grid(pocket, shirt, 8, 2, (u, t) => [
    (u - 0.5) * 0.064,
    0.005 + t * (0.008 + 0.01 * sin(pi * u)),
    0.002 + sin(u * 8) * 0.0015,
  ])
  const tieRows = [
    [0.253, 0.001],
    [0.277, 0.014],
    [0.31, 0.025],
    [0.353, 0.028],
    [0.407, 0.024],
    [0.45, 0.018],
    [0.466, 0.015],
    [0.477, 0.012],
    [0.482, 0.014],
  ]
  grid(torso, tie, 16, tieRows.length - 1, (u, t, i, j) => {
    const [y, w] = tieRows[j],
      x = w * (u * 2 - 1)
    return [x, y, z(y, x) + 0.011 + 0.01 * sin(pi * u) - 0.005 * Math.exp(-((u - 0.5) ** 2) * 50) * t ** 3]
  })
  loft(
    torso,
    knot,
    [
      [0.468, 0.012, 0.009, 0.13],
      [0.472, 0.017, 0.014, 0.131],
      [0.492, 0.03, 0.017, 0.125],
      [0.501, 0.028, 0.014, 0.121],
      [0.51, 0.017, 0.011, 0.115],
      [0.516, 0, 0, 0.111],
    ],
    24,
    0.72,
  )
  tube(
    torso,
    fold,
    [0.054, 0.078, 0.148, 0.178, 0.211, 0.242].map((y) => [0.001, y, z(y, 0.001) + 0.001]),
    0.0015,
  )
  for (let y of [0.107, 0.231]) {
    const d = z(y, 0)
    cyl(torso, graphite, 0.011, 0.006, 0, y, d + 0.004).rotation.x = pi / 2
    ring(torso, black, 0.0088, 0.0018, 0, y, d + 0.007)
    for (let s of [-1, 1]) ball(torso, steel, 0.0013, 0.0013, 0.001, 0, y + s * 0.0025, d + 0.007, 8)
  }
  tube(
    torso,
    fold,
    rows.slice(0, -2).map(([y, w, d, c]) => [0, y, c - d]),
    0.0011,
  )
}
function arm(torso, m, s) {
  const { suit, fold, shirt, leather, black, graphite, steel, glass } = m
  const a = group(torso, 'Hombro' + s, 0.211 * s, 0.444, 0),
    b = group(a, 'Codo' + s, 0, -0.273, 0),
    hand = group(b, 'Muñeca' + s, 0, -0.247, 0)
  ball(a, suit, 0.051, 0.056, 0.053, 0, -0.272, 0.001, 26)
  const crease = (x, y, z, t) => [
    x * (1 + 0.017 * sin(6 * t + y * 18)),
    y + 0.006 * sin(2 * t + y * 26) * Math.min(1, Math.abs(y) * 6),
    z * (1 + 0.023 * cos(4 * t - y * 18)),
  ]
  loft(
    a,
    suit,
    [
      [0.059, 0.001, 0.001, 0, -s * 0.014],
      [0.054, 0.031, 0.04, 0, -s * 0.014],
      [0.044, 0.048, 0.061, 0, -s * 0.013],
      [0.025, 0.058, 0.075, 0, -s * 0.01],
      [0.001, 0.062, 0.078, 0, -s * 0.006],
      [-0.045, 0.062, 0.075],
      [-0.11, 0.059, 0.069],
      [-0.166, 0.053, 0.064],
      [-0.197, 0.05, 0.058],
      [-0.205, 0.052, 0.059],
      [-0.214, 0.051, 0.056],
      [-0.229, 0.047, 0.052],
      [-0.234, 0.053, 0.057],
      [-0.243, 0.054, 0.058],
      [-0.249, 0.05, 0.053],
      [-0.265, 0.051, 0.054],
      [-0.282, 0.051, 0.053],
      [-0.3, 0.044, 0.044],
      [-0.315, 0.026, 0.026],
      [-0.321, 0, 0],
    ],
    28,
    0.96,
    false,
    crease,
  )
  loft(
    b,
    suit,
    [
      [0.054, 0.006, 0.008],
      [0.039, 0.038, 0.039],
      [0.019, 0.049, 0.051],
      [0, 0.05, 0.054],
      [-0.013, 0.051, 0.053],
      [-0.023, 0.047, 0.05],
      [-0.034, 0.055, 0.057],
      [-0.039, 0.055, 0.056],
      [-0.047, 0.048, 0.05],
      [-0.069, 0.052, 0.055],
      [-0.115, 0.05, 0.053],
      [-0.17, 0.046, 0.049],
      [-0.212, 0.044, 0.047],
      [-0.216, 0.044, 0.047],
      [-0.217, 0.035, 0.038],
    ],
    28,
    0.95,
    false,
    crease,
  )
  cyl(b, fold, 0.045, 0.004, 0, -0.213, 0)
  loft(
    b,
    shirt,
    [
      [-0.19, 0.042, 0.043],
      [-0.227, 0.041, 0.043],
      [-0.23, 0.04, 0.043],
      [-0.231, 0.032, 0.033],
    ],
    26,
    0.93,
  )
  cyl(b, black, 0.032, 0.041, 0, -0.235, 0)
  tube(
    b,
    fold,
    [
      [-0.007, 0.03, -0.034],
      [0, -0.034, -0.057],
      [0, -0.118, -0.053],
      [0.004, -0.212, -0.047],
    ],
    0.001,
  )
  for (let i = 0; i < 3; i++) {
    let x = s * (0.042 + i * 0.001),
      y = -0.194 + 0.018 * i
    cyl(b, graphite, 0.007, 0.004, x, y, -0.021, 18).rotation.z = pi / 2
    ring(b, black, 0.006, 0.001, x + s * 0.002, y, -0.021, 20).rotation.y = pi / 2
  }
  if (s > 0) {
    cyl(b, leather, 0.037, 0.023, 0, -0.242, 0)
    cyl(b, steel, 0.025, 0.009, s * 0.037, -0.241, 0).rotation.z = pi / 2
    cyl(b, glass, 0.022, 0.01, s * 0.038, -0.241, 0).rotation.z = pi / 2
    tube(
      b,
      shirt,
      [
        [0.044, -0.231, 0],
        [0.044, -0.241, 0],
        [0.044, -0.249, 0.012],
      ],
      0.001,
    )
  }
  loft(
    hand,
    leather,
    [
      [0.014, 0.028, 0.03],
      [0, 0.03, 0.032],
      [-0.024, 0.029, 0.041],
      [-0.049, 0.025, 0.044],
      [-0.072, 0.022, 0.041],
      [-0.08, 0.015, 0.037],
      [-0.082, 0, 0],
    ],
    24,
    0.77,
  )
  for (let i = -1; i <= 1; i++)
    tube(
      hand,
      fold,
      [
        [0.03 * s, -0.013, i * 0.011],
        [0.028 * s, -0.04, i * 0.015],
        [0.023 * s, -0.065, i * 0.019],
      ],
      0.0012,
    )
  const digits = []
  for (let i = 0; i < 4; i++) {
    const len = [0.065, 0.079, 0.087, 0.079][i],
      w = [0.009, 0.0102, 0.0108, 0.0104][i],
      finger = group(hand, 'Dedo' + s + '_' + i, 0, -0.065 + (i === 0 ? 0.008 : 0), -0.031 + i * 0.0205)
    loft(
      finger,
      leather,
      [
        [0.008, w, w],
        [0, w * 1.14, w],
        [-len * 0.34, w, w * 0.98, -0.001],
        [-len * 0.44, w * 1.07, w, -0.001],
        [-len * 0.51, w * 0.88, w * 0.86, -0.001],
        [-len * 0.56, 0, 0, -0.001],
      ],
      12,
      0.95,
    )
    const tip = group(finger, 'Falange' + s + '_' + i, 0, -len * 0.44, -0.001)
    loft(
      tip,
      leather,
      [
        [0.009, 0, 0],
        [0.006, w * 0.86, w * 0.86],
        [0, w, w],
        [-len * 0.193, w * 0.96, w * 0.93, 0, 0],
        [-len * 0.294, w * 0.92, w * 0.93, -0.001, -s * 0.001],
        [-len * 0.49, w * 0.86, w * 0.84, -0.001, -s * 0.0065],
        [-len * 0.56, w * 0.67, w * 0.64, -0.001, -s * 0.009],
        [-len * 0.6, 0, 0, -0.001, -s * 0.011],
      ],
      12,
      0.95,
    )
    tube(
      tip,
      black,
      [
        [0.003 * s, 0.001, -w],
        [0.01 * s, 0.002, 0],
        [0.003 * s, 0.001, w],
      ],
      0.00085,
    )
    digits.push({ finger, tip })
  }
  const thumb = group(hand, 'Pulgar' + s, -s * 0.012, -0.018, 0.027)
  thumb.rotation.x = -0.58
  thumb.rotation.z = -s * 0.32
  loft(
    thumb,
    leather,
    [
      [0.013, 0.012, 0.013],
      [0, 0.019, 0.018],
      [-0.019, 0.018, 0.018],
      [-0.039, 0.014, 0.014],
      [-0.049, 0.013, 0.013, -0.004],
      [-0.071, 0.012, 0.012, -0.012],
      [-0.078, 0, 0, -0.016],
    ],
    16,
  )
  return { a, b, hand, digits, thumb, s }
}
function leg(hips, m, s) {
  const { suit, leather, fold, lacquer, sole, steel } = m
  const thigh = group(hips, 'Cadera' + s, 0.092 * s, 0, 0),
    knee = group(thigh, 'Rodilla' + s, 0, -0.436, 0),
    foot = group(knee, 'Tobillo' + s, 0, -0.422, 0)
  const fabric = (x, y, z, a, t) => {
    let w = 0.014 * sin(a * 5 + y * 7) + 0.02 * cos(a * 3 + 9 * y) + 0.034 * Math.exp(-Math.abs(sin(a)) * 18)
    return [
      x * (1 + w),
      y + (0.004 * sin(a * 2 + 32 * y) + 0.007 * cos(a + 27 * y)) * sin(pi * t),
      z * (1 + w),
    ]
  }
  loft(
    thigh,
    suit,
    [
      [0.082, 0, 0],
      [0.058, 0.073, 0.086],
      [0.022, 0.088, 0.106],
      [-0.04, 0.095, 0.105],
      [-0.085, 0.094, 0.103],
      [-0.123, 0.088, 0.099],
      [-0.193, 0.083, 0.093],
      [-0.269, 0.075, 0.082],
      [-0.356, 0.068, 0.075],
      [-0.377, 0.066, 0.074],
      [-0.389, 0.069, 0.075],
      [-0.398, 0.065, 0.07],
      [-0.42, 0.066, 0.073],
      [-0.441, 0.067, 0.07],
      [-0.469, 0.056, 0.055],
      [-0.493, 0.03, 0.031],
      [-0.496, 0, 0],
    ],
    28,
    0.89,
    false,
    fabric,
  )
  loft(
    knee,
    suit,
    [
      [0.053, 0.023, 0.025],
      [0.035, 0.056, 0.06],
      [0.01, 0.066, 0.07],
      [0, 0.068, 0.071],
      [-0.018, 0.066, 0.069],
      [-0.027, 0.064, 0.067],
      [-0.036, 0.068, 0.071],
      [-0.067, 0.067, 0.073, -0.005],
      [-0.13, 0.068, 0.074, -0.011],
      [-0.211, 0.064, 0.069, -0.009],
      [-0.277, 0.06, 0.066, -0.006],
      [-0.303, 0.061, 0.068],
      [-0.322, 0.068, 0.073],
      [-0.329, 0.069, 0.073],
      [-0.341, 0.061, 0.063],
      [-0.359, 0.066, 0.071],
      [-0.383, 0.07, 0.075],
      [-0.394, 0.065, 0.069],
      [-0.412, 0.066, 0.07],
      [-0.417, 0.058, 0.061],
    ],
    28,
    0.84,
    false,
    fabric,
  )
  tube(
    knee,
    fold,
    [
      [s * 0.064, 0, 0],
      [s * 0.066, -0.11, -0.004],
      [s * 0.06, -0.27, 0],
      [s * 0.068, -0.325, 0],
      [s * 0.061, -0.341, 0],
      [s * 0.068, -0.383, 0],
      [s * 0.065, -0.411, 0],
    ],
    0.0011,
  )
  const shoe = group(foot, 'Oxford' + s)
  shoe.rotation.y = 0.108 * s
  const shape = [
    [-0.081, 0, 0.001, -0.051],
    [-0.075, 0.034, 0.032, -0.032],
    [-0.059, 0.051, 0.054, -0.012],
    [-0.027, 0.058, 0.063, -0.004],
    [0.02, 0.058, 0.065, -0.003],
    [0.059, 0.057, 0.058, -0.009],
    [0.085, 0.059, 0.047, -0.019],
    [0.11, 0.063, 0.036, -0.03],
    [0.14, 0.067, 0.03, -0.036],
    [0.179, 0.066, 0.029, -0.038],
    [0.208, 0.058, 0.026, -0.04],
    [0.225, 0.037, 0.02, -0.047],
    [0.23, 0, 0.001, -0.052],
  ]
  loft(shoe, lacquer, shape, 32, 0.76, true)
  loft(
    shoe,
    sole,
    shape.map(([y, w]) => [y * 1.04, w * 1.071, 0.0105, -0.073 + (y > 0.2 ? 0.005 : 0)]),
    24,
    0.39,
    true,
  )
  box(shoe, sole, 0.108, 0.023, 0.113, 0, -0.076, -0.016, 0.008)
  const border = shape.slice(1, -1).map(([z, w]) => [w * 1.066, -0.063, z * 1.038])
  tube(
    shoe,
    leather,
    [
      ...border,
      [0, -0.058, 0.239],
      ...border
        .slice()
        .reverse()
        .map(([x, y, z]) => [-x, y, z]),
      [0, -0.062, -0.084],
    ],
    0.0033,
    6,
    56,
    true,
  )
  for (let i = 0; i < 5; i++) {
    let z = 0.047 + i * 0.013,
      y = 0.058 - 0.0074 * i
    tube(
      shoe,
      leather,
      [
        [-0.025, y - 0.007, z],
        [0, y, z + 0.004],
        [0.025, y - 0.009, z + 0.009],
      ],
      0.0026,
    )
    for (const d of [-1, 1])
      ring(shoe, steel, 0.003, 0.0009, d * 0.025, y - 0.007, z + 0.003, 12).rotation.x = 1.1
  }
  tube(
    shoe,
    fold,
    [
      [-0.061, -0.048, 0.159],
      [-0.052, -0.018, 0.154],
      [0, -0.006, 0.148],
      [0.052, -0.018, 0.154],
      [0.061, -0.048, 0.159],
    ],
    0.0014,
    6,
    26,
  )
  return { thigh, knee, foot, s }
}
export function character() {
  const m = fabrics(),
    root = group(null, 'Senor00'),
    hips = group(root, 'Pelvis', 0, 0.943),
    torso = group(hips, 'Columna'),
    head = group(torso, 'Cabeza', 0, 0.601, 0.009)
  const word = helmet(head, m)
  tailoring(torso, m)
  loft(
    hips,
    m.suit,
    [
      [-0.067, 0.02, 0.026, -0.008],
      [-0.059, 0.082, 0.062, -0.01],
      [-0.047, 0.139, 0.088, -0.005],
      [-0.016, 0.172, 0.104, -0.004],
      [0.032, 0.176, 0.109, -0.005],
      [0.065, 0.169, 0.103],
    ],
    40,
    0.78,
  )
  loft(
    hips,
    m.leather,
    [
      [0.026, 0.184, 0.113],
      [0.059, 0.18, 0.114],
    ],
    32,
    0.84,
  )
  box(hips, m.graphite, 0.054, 0.033, 0.011, 0, 0.04, 0.114, 0.004)
  const sides = [-1, 1].map((s) => {
    const tail = group(torso, 'Faldón' + s, 0, 0.072, 0)
    grid(
      tail,
      m.suit,
      32,
      12,
      (u, t) => {
        const a = u * pi + (1 - u) * 0.375 * (1 - t) ** 2.4
        return [
          s * (0.211 - t * 0.033) * sp(sin(a), 0.84),
          -0.133 + 0.143 * t + 0.026 * (1 - t) ** 5 * Math.exp(-u * 21),
          (0.137 - 0.024 * t) * sp(cos(a), 0.85),
        ]
      },
      s < 0,
    )
    return { ...arm(torso, m, s), ...leg(hips, m, s), tail }
  })
  for (const cloth of [m.suit, m.lapel, m.shirt, m.tie, m.leather, m.shell]) {
    cloth.vertexColors = true
    root.traverse((node) => {
      if (node.material !== cloth) return
      const p = node.geometry.attributes.position,
        colors = [],
        part = node.parent.name
      for (let i = 0; i < p.count; i++) {
        const x = Math.abs(p.getX(i)),
          y = p.getY(i),
          z = p.getZ(i)
        let f = 1
        if (part === 'Columna') {
          f = 1 - 0.62 * Math.exp(-((y - 0.55) ** 2) / 0.003) * Math.exp((-x * x) / 0.025)
          if (cloth === m.suit) {
            f *= 1 - 0.76 * Math.exp(-((x - 0.183) ** 2) / 0.0011 - (y - 0.347) ** 2 / 0.013)
            f *=
              1 -
              0.63 *
                Math.exp(-((x - Math.max(0, 0.61 * (y - 0.24))) ** 2) / 0.00023) *
                (z > 0.06 && y > 0.242 ? 1 : 0)
            f *= 1 - 0.48 * Math.exp(-((y - 0.1) ** 2) / 0.0002 - (x - 0.13) ** 2 / 0.002)
          }
          if (cloth === m.shirt) f *= 1 - 0.56 * Math.exp((-x * x) / 0.00092)
        }
        if (part.startsWith('Cadera')) f = 0.6 + 0.4 * Math.min(1, -y * 4 + 0.24)
        if (part.startsWith('Hombro')) f = 0.95 - 0.28 * Math.exp(-((y + 0.22) ** 2) / 0.0009)
        if (part === 'Casco')
          f = 1 - 0.65 * Math.exp(-((x - 0.13) ** 2) / 0.0014 - (y + 0.02) ** 2 / 0.009 - (z * z) / 0.01)
        f = Math.max(0.15, f)
        colors.push(f, f, f)
      }
      node.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    })
  }
  batch(root)
  return { root, hips, torso, head, word, sides, m }
}
