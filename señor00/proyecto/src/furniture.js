import * as T from 'three'
import { mat, box, ball, ring, cyl, tube, batch, group, canvas, mesh, pi, cos, sin, loft } from './geo'
const pad = mat('Piel negra', 0x101018, 0.5, 0.18),
  frame = mat('Aro', 0x30303d, 0.32, 0.68),
  seam = mat('Ribete', 0x242130, 0.49),
  dark = mat('Bastidor', 0x08070e, 0.54, 0.27)
export function chair() {
  const c = group(null, 'Sillón')
  box(c, pad, 0.599, 0.109, 0.533, 0, 0.392, 0.082, 0.054, 5)
  const back = group(c, 'Respaldo', 0, 0.39, -0.133)
  back.rotation.x = -0.174
  box(back, dark, 0.651, 0.726, 0.112, 0, 0.362, -0.041, 0.055, 5)
  box(back, pad, 0.638, 0.726, 0.135, 0, 0.36, -0.022, 0.066, 6)
  for (let s of [-1, 1]) {
    tube(
      back,
      seam,
      [
        [s * 0.21, 0.043, 0.045],
        [s * 0.222, 0.46, 0.045],
        [s * 0.213, 0.671, 0.045],
        [s * 0.19, 0.696, 0.016],
      ],
      0.002,
    )
    box(c, frame, 0.046, 0.326, 0.065, 0.31 * s, 0.434, 0.132, 0.022)
    box(c, dark, 0.107, 0.041, 0.404, 0.313 * s, 0.594, 0.134, 0.02, 4)
    box(c, pad, 0.114, 0.05, 0.409, 0.313 * s, 0.618, 0.134, 0.025, 5)
    box(c, seam, 0.113, 0.007, 0.4, 0.313 * s, 0.603, 0.134, 0.003)
  }
  cyl(c, frame, 0.035, 0.32, 0, 0.19, 0.04)
  cyl(c, dark, 0.063, 0.14, 0, 0.24, 0.04)
  for (let i = 0; i < 5; i++) {
    const g = group(c, 'Base' + i, 0, 0, 0.04)
    g.rotation.y = (i * 2 * pi) / 5
    box(g, frame, 0.044, 0.04, 0.32, 0, 0.074, 0.146, 0.016).rotation.x = 0.075
    cyl(g, dark, 0.039, 0.037, 0, 0.04, 0.29).rotation.z = pi / 2
  }
  batch(c)
  return c
}
export function desk() {
  const c = group(null, 'Taller'),
    light = new T.MeshBasicMaterial({ color: 0xb8a5ff })
  box(c, frame, 1.906, 0.04, 0.601, 0, 0.646, 0.599, 0.014)
  box(c, dark, 1.91, 0.013, 0.602, 0, 0.671, 0.599, 0.006)
  box(c, pad, 0.756, 0.014, 0.219, 0, 0.681, 0.502, 0.006)
  box(c, frame, 0.589, 0.016, 0.176, 0, 0.692, 0.501, 0.006)
  for (let i = 0; i < 19; i++)
    for (let j = 0; j < 5; j++) {
      const x = (i - 9) * 0.03,
        z = 0.433 + j * 0.033
      if (j === 0 && i > 5 && i < 12) continue
      box(
        c,
        dark,
        j === 0 && i === 5 ? 0.205 : 0.027,
        0.013,
        0.028,
        j === 0 && i === 5 ? -0.03 : x,
        0.706,
        z,
        0.002,
        1,
      )
      if (j > 0) box(c, light, 0.006, 0.001, 0.004, x, 0.713, z)
    }
  for (let s of [-1, 1]) {
    const mon = group(c, 'Pantalla' + s, 0.753 * s, 0.71, 0.652)
    mon.rotation.y = -s * 0.91
    box(mon, frame, 0.135, 0.034, 0.137)
    box(mon, frame, 0.041, 0.375, 0.031, 0, 0.17, 0)
    box(mon, dark, 0.547, 0.413, 0.041, 0, 0.324, 0, 0.019)
    box(mon, frame, 0.419, 0.257, 0.038, 0, 0.324, 0.022, 0.017)
    box(mon, light, 0.14, 0.003, 0.008, 0, 0.338, 0.043)
  }
  batch(c)
  return c
}
