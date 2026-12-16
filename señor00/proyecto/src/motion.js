import * as T from 'three'
import { pi, tau, sin, cos, v } from './geo'
export const poses = [
  'Quietud',
  'Reflexión',
  'Teclado',
  'Análisis',
  'Marcha',
  'Carrera',
  'Saludo',
  'Sorpresa',
  'Orgullo',
  'Celebración',
  'Frustración',
  'Flotar',
  'Reposo',
  'Sentado',
  'Diálogo',
  'Captura',
  'Salto',
]
export const mix = T.MathUtils.lerp,
  clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  ease = (x) => {
    x = clamp(x)
    return x * x * (3 - 2 * x)
  }
const zero = v(0, -1, 0),
  quat = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
// Solución geométrica de dos segmentos. El polo define el plano de flexión.
function reach(a, b, from, target, pole, L, M) {
  const d = target.clone().sub(from),
    len = clamp(d.length(), Math.abs(L - M) + 0.001, L + M - 0.0001)
  d.normalize()
  const along = (L * L + len * len - M * M) / (2 * len)
  const bend = pole
    .addScaledVector(d, -pole.dot(d))
    .normalize()
    .multiplyScalar(Math.sqrt(Math.max(0, L * L - along * along)))
  const upper = d.clone().multiplyScalar(along).add(bend),
    lower = d.multiplyScalar(len).sub(upper)
  a.quaternion.setFromUnitVectors(zero, upper.normalize())
  b.quaternion
    .copy(a.quaternion)
    .invert()
    .multiply(new T.Quaternion().setFromUnitVectors(zero, lower.normalize()))
}
function aim(fwd, up) {
  const Y = fwd.clone().normalize().negate(),
    Z = v().crossVectors(up, Y).normalize(),
    X = v().crossVectors(Y, Z)
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z))
}
export function pose(r, state, t, px = 0, py = 0) {
  const { hips, torso, head } = r,
    walk = state === 4 || state === 5,
    run = state === 5,
    sit = [1, 2, 12, 13, 10].includes(state),
    think = state === 1,
    type = state === 2,
    rest = state === 12
  const breath = sin(t * 1.86),
    shift = sin(t * 0.72),
    cycle = t * tau * (run ? 1.48 : 0.9),
    turn = sin(cycle),
    drift = sin(t * 0.95)
  hips.position.set(0.007 * shift, 0.943, 0)
  hips.rotation.set(0, 0, 0)
  let lean = 0.017 + 0.007 * breath,
    yaw = 0.028 * shift,
    bank = 0.01 * drift,
    hx = 0.015 * breath,
    hy = 0.058 * sin(t * 0.96) + px * 0.32,
    hz = 0.025 * sin(t * 1.18)
  if (walk) {
    lean = run ? 0.235 : 0.057
    yaw = (run ? 0.195 : 0.115) * turn
    hx = -lean * 0.63
    hy = -yaw * 0.74 + px * 0.14
    hz = 0.014 * cos(cycle)
    hips.position.set(
      (run ? 0.019 : 0.028) * cos(cycle),
      0.943 - (run ? 0.036 : 0.021) + (run ? 0.05 : 0.017) * cos(2 * cycle),
      0,
    )
    hips.rotation.y = -turn * 0.06
  }
  if (sit) {
    hips.position.set(0, 0.54, 0)
    lean = type ? 0.13 + 0.015 * breath : think ? -0.125 + 0.01 * breath : rest ? 0.167 : -0.085
    yaw = think ? -0.071 : type ? 0.044 * sin(t * 2) : 0
    hx = type ? 0.19 + 0.068 * sin(t * 1.73) : think ? 0.202 + breath * 0.017 : rest ? 0.52 : 0.045
    hy = type
      ? 0.21 * sin(t * 1.16) + px * 0.16
      : think
        ? -0.132 + 0.024 * sin(t * 0.88) + px * 0.19
        : rest
          ? 0.045
          : hy
    hz = think ? -0.092 + 0.018 * drift : 0.032 * drift
    bank = think ? -0.037 : 0
  }
  switch (state) {
    case 3:
      yaw = -0.14 + 0.09 * shift
      hy = 0.3 * drift
      hx = 0.075 * cos(t * 1.5)
      break
    case 6:
      hz = -0.16
      hy = 0.15 * shift
      bank = 0.05
      break
    case 7:
      lean = -0.08
      hx = -0.12 + 0.05 * sin(3 * t)
      hz = 0.11
      break
    case 8:
      hx = -0.19
      lean = -0.058
      yaw = -0.23
      hy = 0.21
      break
    case 9:
      hips.position.y += 0.047 * Math.max(0, sin(5 * t))
      hx = -0.19 + 0.075 * breath
      bank = 0.095 * sin(t * 3)
      break
    case 10:
      lean = 0.23
      hx = 0.25
      yaw = 0.083 * sin(5 * t)
      break
    case 11:
      hips.position.y += 0.21 + 0.068 * drift
      lean = -0.16
      bank = 0.137 * cos(0.74 * t)
      hy = 0.25 * shift
      hx = 0.05
      break
    case 14:
      hx = 0.07 * sin(t * 3.1)
      hy = 0.22 + 0.15 * drift
      break
    case 15:
      bank = 0.1 * sin(t * 2)
      hx = 0.14 * cos(t * 2)
      hy = 0.31 * sin(t * 2)
      break
    case 16:
      lean = 0.1
      hx = -0.21
      break
  }
  torso.rotation.set(lean, yaw, bank, 'YXZ')
  torso.scale.set(1 + 0.0035 * breath, 1 + 0.0048 * breath, 1 + 0.009 * breath)
  head.rotation.set(hx - py * 0.16, hy, hz, 'YXZ')
  for (const { a, b, hand, digits, s, thigh, knee, foot, tail } of r.sides) {
    tail.rotation.x = sit ? -0.62 : walk ? Math.min(0, -s * turn * 0.55) : 0
    let leg = v(0.153 * s, 0.087 - hips.position.y - 0.002, 0.02 * s),
      toe = 0
    if (sit) {
      leg.set(s * 0.23, -0.453, 0.422 + s * 0.084)
      toe = s === 1 ? -0.06 : 0.08
    }
    if (walk) {
      const f = (((cycle / tau + (s < 0 ? 0.5 : 0) + 0.25) % 1) + 1) % 1,
        stance = run ? 0.364 : 0.593,
        u = clamp((f - stance) / (1 - stance))
      leg.x = s * (run ? 0.082 : 0.096) - hips.position.x
      leg.z = (run ? 0.35 : 0.282) * (f < stance ? 1 - (2 * f) / stance : -1 + 2 * ease(u))
      leg.y =
        0.087 -
        hips.position.y +
        (run ? 0.28 : 0.117) * sin(pi * u) ** 1.5 +
        (run ? 0.063 : 0.019) * Math.max(0, cos(tau * f))
      toe = (run ? 0.96 : 0.44) * sin(pi * u) * sin(pi * (u + 0.3)) - 0.11 * cos(tau * f)
    } else if (state === 11 || state === 16) {
      leg.set(s * 0.221, -0.685 + s * 0.067, -0.079 + s * 0.25)
      toe = 0.49
    }
    reach(thigh, knee, thigh.position, leg, v(s * (sit ? 0.22 : 0.065), 0, 1), 0.436, 0.422)
    foot.quaternion
      .copy(knee.quaternion)
      .invert()
      .multiply(thigh.quaternion.clone().invert())
      .multiply(quat(toe, s * (sit ? 0.19 : 0.05), 0))
    let target = v(s * (0.313 + 0.006 * breath), -0.062, 0.057 + 0.01 * drift),
      direction = v(-s * 0.105, -1, 0.081),
      dorsal = v(s, 0, 0.03),
      curl = 0.115,
      pole = v(0.39 * s, -0.6, -1)
    if (sit) {
      target.set(s * 0.313, 0.088, 0.276)
      direction.set(-s * 0.23, -0.55, 1)
      dorsal.set(s * 0.61, 1, 0.12)
      curl = 0.19
      if (think && s > 0) {
        target.set(0.16, 0.54, 0.167)
        direction.set(-0.89, 0.74, -0.08)
        dorsal.set(0.71, 0.67, 1)
        pole.set(0.52, -1, 0.18)
        curl = 1.29
      }
      if (type) {
        const stroke = sin(t * 12 + s * 2)
        target.set(
          s * (0.138 + 0.017 * sin(t * 3.8 + s)),
          0.29 + 0.004 * stroke,
          0.39 + 0.017 * sin(t * 3 + s),
        )
        direction.set(-0.24 * s, -0.036 + 0.053 * stroke, 1)
        dorsal.set(s * 0.19, 1, 0)
        curl = 0.136
        pole.set(0.48 * s, -1, -0.28)
      }
    }
    if (walk) {
      const b = s * turn,
        angle = (run ? 0.78 : 0.51) * b
      target.set(
        s * (run ? 0.254 : 0.284),
        run ? 0.156 - 0.207 * b : 0.014 - 0.068 * b,
        (run ? 0.177 : 0.052) - 0.46 * sin(angle),
      )
      direction.set(-s * 0.14, run ? -0.23 - 0.89 * b : -1, run ? 1 : 0.18 - 0.57 * b)
      curl = run ? 0.94 : 0.26
    }
    if (state === 3 || state === 14) {
      const high = s > 0
      target.set(
        s * (0.219 + 0.119 * drift),
        high ? 0.399 + 0.119 * cos(1.7 * t) : 0.222 + 0.05 * breath,
        high ? 0.43 : 0.35,
      )
      direction.set(-s * 0.12, high ? 0.7 : 0.09, 1)
      dorsal.set(s * 0.63, high ? 0.2 : -0.9, high ? -1 : 0.05)
      pole.set(s * 0.45, -1, -0.27)
      curl = high ? 0.04 : 0.28
    }
    if (state === 6 && s > 0) {
      target.set(0.395, 0.664, 0.191)
      direction.set(0.38 * sin(7 * t), 1, 0.03)
      dorsal.set(0.3, 0.08, -1)
      pole.set(1, -1, 0.1)
      curl = -0.14
    }
    if (state === 7) {
      target.set(s * 0.382, 0.301, 0.361)
      direction.set(s * 0.5, 0.78, 0.34)
      dorsal.set(s * 0.34, 0.02, -1)
      curl = -0.2
    }
    if (state === 8) {
      target.set(0.181 * s, 0.101, 0.092)
      direction.set(-s * 0.55, -0.92, -0.13)
      dorsal.set(s * 0.75, 0, 1)
      pole.set(s * 1.1, -0.23, -0.4)
    }
    if (state === 9 || state === 15) {
      let wave = state === 9 ? 0.082 * sin(5 * t + s) : s * 0.29 * sin(t * 2)
      target.set(s * (0.43 + 0.036 * drift), 0.741 + wave, 0.16)
      direction.set(s * wave, 1, 0.21)
      dorsal.set(s, 0, -1)
      curl = state === 9 ? 1 : -0.09
      pole.set(s, -0.46, -0.24)
    }
    if (state === 10) {
      target.set(s * 0.19, 0.641, 0.045)
      direction.set(-s * 0.18, 0.95, 0.18)
      dorsal.set(s, 0, 0.21)
      pole.set(0.56 * s, -1, 0.89)
    }
    if (state === 11 || state === 16) {
      target.set(s * 0.665, 0.345 + s * 0.146 * shift, 0.127)
      direction.set(s, -0.11, 0.1)
      dorsal.set(s, 0.88, -0.11)
      curl = -0.08
    }
    reach(a, b, a.position, target, pole, 0.273, 0.247)
    hand.quaternion
      .copy(b.quaternion)
      .invert()
      .multiply(a.quaternion.clone().invert())
      .multiply(aim(direction, dorsal.set(dorsal.x, dorsal.y * s, dorsal.z * s)))
    digits.forEach(({ finger, tip }, i) => {
      let flex = curl + (3 - i) * 0.049
      if (type) flex += 0.31 * Math.max(0, sin(t * (13 - i * 0.53) + s * i + 2 * i)) ** 4
      if ((state === 3 || think) && i === 3) flex = -0.05
      const closed = think && s > 0 && i !== 3
      tip.rotation.z = -s * (closed ? 1.39 : Math.max(0.09, 0.14 + 0.72 * flex))
      finger.rotation.set(0.032 * (1.4 - i), 0, -s * (closed ? 1.03 : flex * 0.84))
    })
  }
}
export function performer(r) {
  let last = -1,
    blend = 1
  const parts = []
  r.root.traverse((n) => {
    if (n.isGroup && n !== r.root) parts.push([n, n.quaternion.clone(), n.position.clone()])
  })
  return (state, t, dt, px = 0, py = 0, snap = false) => {
    if (state !== last) {
      blend = snap || last < 0 ? 1 : 0
      last = state
      for (const [n, q, p] of parts) {
        q.copy(n.quaternion)
        p.copy(n.position)
      }
    }
    blend = snap ? 1 : clamp(blend + dt * 2.35)
    pose(r, state, t, px, py)
    if (blend < 1)
      for (const [n, q, p] of parts) {
        n.quaternion.slerp(q, 1 - ease(blend))
        n.position.lerp(p, 1 - ease(blend))
      }
  }
}
