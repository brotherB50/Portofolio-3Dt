import * as T from 'three'
import { v, cos, sin, pi, tau, canvas, seed } from './geo'
export function lighting(scene, renderer) {
  const data = new Float32Array(512 * 256 * 4)
  const lamps = [
    [[-0.83, 0.5, 0.5], 0.26, 0.51, [1, 0.91, 1], 2.55],
    [[0.65, 0.54, 0.24], 0.155, 0.38, [0.66, 0.74, 1], 4.7],
    [[0, 1, -0.38], 0.58, 0.22, [1, 0.87, 1], 3.16],
    [[-1, 0.3, -1], 0.46, 0.63, [0.53, 0.042, 1], 6.3],
    [[0.72, -0.1, -0.76], 0.15, 0.84, [0.67, 0.51, 1], 4.3],
    [[0.32, -0.7, 0.66], 0.57, 0.14, [0.36, 0.27, 0.54], 0.68],
  ].map(([d, w, h, c, k]) => {
    const D = v(...d).normalize(),
      u = v()
        .crossVectors(v(0, 1, 0), D)
        .normalize(),
      vv = v().crossVectors(D, u)
    return [D, u, vv, w, h, c, k]
  })
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 512; x++) {
      let a = (x / 512 - 0.5) * tau,
        b = (y / 256 - 0.5) * pi
      const p = v(cos(a) * cos(b), sin(b), sin(a) * cos(b)),
        color = new T.Color(0.03, 0.026, 0.057)
      for (const [D, u, vv, w, h, c, k] of lamps)
        if (D.dot(p) > 0.2) {
          let f = k * Math.exp(-((p.dot(u) / w) ** 6 + (p.dot(vv) / h) ** 6))
          color.r += c[0] * f
          color.g += c[1] * f
          color.b += c[2] * f
        }
      color.toArray(data, (y * 512 + x) * 4)
      data[(y * 512 + x) * 4 + 3] = 1
    }
  const tex = new T.DataTexture(data, 512, 256, T.RGBAFormat, T.FloatType)
  tex.mapping = T.EquirectangularReflectionMapping
  tex.needsUpdate = true
  const pm = new T.PMREMGenerator(renderer)
  scene.environment = pm.fromEquirectangular(tex).texture
  pm.dispose()
  tex.dispose()
  scene.environmentIntensity = 0.61
  function lamp(x, y, z, c, i) {
    const l = new T.DirectionalLight(c, i)
    l.position.set(x, y, z)
    scene.add(l)
    return l
  }
  return {
    key: lamp(3, 4, 3.8, 0xfff5ff, 1.37),
    rim: lamp(-3, 1.34, -2.16, 0xa931ff, 8.7),
    edge: lamp(3, 2, -3, 0xaaaaff, 3.74),
    fill: lamp(-2, 0.28, 4, 0xc0adff, 0.55),
  }
}
export function sky() {
  const rng = seed(720)
  return canvas(1920, 1080, (c, w, h) => {
    c.fillStyle = '#06060c'
    c.fillRect(0, 0, w, h)
    function glow(x, y, r, col, a) {
      let g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, col)
      g.addColorStop(1, col + '00')
      c.globalAlpha = a
      c.fillStyle = g
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    glow(1120, 440, 1070, '#382563', 0.87)
    glow(1420, 410, 660, '#6150a1', 0.84)
    glow(1020, 670, 550, '#7934ca', 0.66)
    for (let j = 0; j < 39; j++) {
      const x = rng() * w,
        y = 130 + rng() * 632,
        b = 40 + rng() * 180
      c.globalAlpha = 0.14 + 0.26 * rng()
      c.fillStyle = '#09091b'
      c.fillRect(x, y, b, h)
      for (let i = 0; i < 32; i++) {
        c.globalAlpha = rng() ** 4 * 0.66
        c.fillStyle = rng() > 0.58 ? '#bfadff' : '#8a6ae9'
        c.fillRect(
          x + (Math.floor(rng() * 4) * b) / 4,
          y + Math.floor(rng() * 16) * 27,
          3 + rng() * 16,
          3 + rng() * 11,
        )
      }
    }
    for (const x of [532, 906, 1591, 1780, 1911]) {
      c.globalAlpha = 0.71
      c.fillStyle = '#09081a'
      c.fillRect(x, 0, 44, h)
      c.globalAlpha = 0.31
      c.fillStyle = '#7d62df'
      c.fillRect(x - 9, 0, 5, h)
    }
    c.filter = 'blur(8px)'
    c.globalAlpha = 1
    c.drawImage(c.canvas, 0, 0)
    c.filter = 'none'
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 140; i++) {
      const x = rng() * w,
        y = 170 + rng() * 690,
        r = 3 + rng() ** 4 * 24
      let f = rng() ** 4 * 0.37
      c.globalAlpha = f
      c.fillStyle = rng() > 0.4 ? '#af96ff' : '#7031ff'
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      c.fill()
      glow(x, y, 4 * r, '#8149ff', f * 0.59)
    }
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
    c.filter = 'blur(5px)'
    c.drawImage(c.canvas, 0, 0)
    c.filter = 'none'
    c.globalCompositeOperation = 'lighter'
    glow(1010, 600, 526, '#8538ff', 0.46)
    glow(1628, 398, 548, '#6469d6', 0.4)
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
    const g = c.createLinearGradient(0, 0, w, 0)
    for (const [x, a] of [
      [0, 0.99],
      [0.26, 0.92],
      [0.43, 0.56],
      [0.61, 0.12],
      [0.78, 0.09],
      [1, 0.54],
    ])
      g.addColorStop(x, 'rgba(6,5,13,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const bar = c.createLinearGradient(0, 0, 0, h)
    bar.addColorStop(0, '#04040bc7')
    bar.addColorStop(0.28, '#06040e05')
    bar.addColorStop(0.69, '#0805140a')
    bar.addColorStop(1, '#030307fa')
    c.fillStyle = bar
    c.fillRect(0, 0, w, h)
  })
}
