import { studio } from './studio'
import { world, spots } from './world'
import { v, pi, sin, cos } from './geo'
import { mix, clamp, ease } from './motion'
import { sheet } from './sheet'
import { download } from './export'
// Distancia, punto de interés, órbita, altura relativa, desplazamiento lateral y acción.
const shots = [
  [1.948, 1.078, -0.556, -0.099, 0.19, 1],
  [2.68, 0.993, 0.074, 0.25, 0.192, 2],
  [3.04, 1.364, 0.44, 0.049, 0.18, 3],
  [5.18, 0.88, -0.093, -0.14, 0.17, 4],
  [3.21, 1.34, -0.33, 0.08, 0.173, 14],
  [5.53, 1.017, 0.14, 0.12, 0.199, 15],
  [3.51, 1.28, -0.35, 0.067, 0.175, 3],
  [3.57, 1.266, 0.485, 0.057, 0.12, 14],
  [5.41, 1.167, -0.04, 0.15, 0.178, 11],
  [5.31, 0.932, -0.24, -0.097, 0.142, 8],
  [3.06, 1.083, 0.08, 0.144, 0.142, 2],
]
const rims = [
  0xa931ff, 0x5355ff, 0x256bff, 0xff1210, 0x00afff, 0x4493ff, 0x9256ff, 0xa84aff, 0x5b38ff, 0xa64aff,
  0x4524ff,
]
export function engine(canvas, state) {
  const o = studio(canvas),
    worldUpdate = world(o.scene),
    pos = o.rig.root.position,
    keys = new Set()
  let { light } = o,
    px = 0,
    py = 0,
    frame = null,
    forced = true,
    dynamic = 1,
    avg = 0.02,
    n = 0,
    angle = 0,
    vertical = 0,
    velocity = 0,
    dir = pi,
    gesture = 0,
    until = 0
  function fit() {
    const w = innerWidth,
      h = innerHeight,
      ratio = Math.min(
        devicePixelRatio * 1.35,
        Math.sqrt(
          (state.quality
            ? [0, 480000, 1030000, 2060000, 4100000][state.quality]
            : (o.cpu ? 762000 : 2240000) * dynamic) /
            (w * h),
        ),
      )
    o.renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    forced = true
  }
  function reset() {
    pos.set(0, 0, 0)
    keys.clear()
    vertical = velocity = angle = 0
    dir = pi
    forced = true
    until = 0
    state.spot = -1
  }
  function step(dt) {
    const key = (k) => (keys.has(k) ? 1 : 0)
    const dx = key('d') - key('a'),
      dz = key('s') - key('w'),
      run = key('shift'),
      mag = Math.hypot(dx, dz)
    const u = dx * cos(angle) + dz * sin(angle),
      w = dz * cos(angle) - dx * sin(angle)
    const speed = mag ? (run ? 2.84 : 0.91) / mag : 0
    if (mag) {
      let diff = Math.atan2(u, w) - dir
      dir += Math.atan2(sin(diff), cos(diff)) * (1 - Math.exp(-15 * dt))
    }
    pos.x += u * speed * dt
    pos.z += w * speed * dt
    const r = Math.hypot(pos.x, pos.z)
    if (r > 5.17) {
      pos.x *= 5.17 / r
      pos.z *= 5.17 / r
    }
    let near = 1.65
    state.spot = -1
    spots.forEach(([x, z], i) => {
      const a = pos.x - x,
        b = pos.z - z,
        d = Math.hypot(a, b) || 0.001
      if (d < 0.689) {
        pos.x = x + (a * 0.689) / d
        pos.z = z + (b * 0.689) / d
      }
      if (d < near) {
        state.spot = i
        near = d
      }
    })
    velocity -= dt * 9.81
    pos.y = Math.max(0, pos.y + velocity * dt)
    if (!pos.y) velocity = 0
    return pos.y > 0.005 ? 16 : mag ? (run ? 5 : 4) : 0
  }
  function draw(dt, save = false) {
    const { mode, ch, t, elapsed: e, paused, reduced, cam } = state
    const free = mode === 'director',
      walk = mode === 'explore',
      film = mode === 'film',
      still = (reduced && mode === 'story') || paused || save
    const mobile = innerWidth <= innerHeight
    if (!state.quality && !o.cpu && !still && dt > 0 && dt < 0.25) {
      avg = 0.92 * avg + 0.08 * dt
      if (++n % 100 === 0) {
        const value = clamp(dynamic * (avg > 0.033 ? 0.8 : avg < 0.019 ? 1.12 : 1), 0.29, 1.45)
        if (Math.abs(value - dynamic) > 0.03) {
          dynamic = value
          fit()
        }
      }
    }
    let [d, y, a, h, x, st] = shots[ch],
      Y = 0,
      yaw = 0,
      power = 1,
      c = rims[ch],
      b = 1,
      focus = v(),
      work = false,
      noFloor = false
    if (free) {
      st = cam.st
      a = cam.a
      d = cam.d
      h = d * cam.h
      y = cam.y
      x = 0
      Y = save ? 0 : mobile ? -0.08 : -0.046
      b = cam.light
      c = cam.color
      if (st === 16) {
        pos.y = 0.39 * Math.abs(sin(1.8 * t))
        y += 0.19
        d *= 1.09
      } else pos.y = 0
      if (st === 11) y += 0.21
      if (!save && mobile) d *= 1.13
    } else if (walk) {
      st = step(Math.min(dt, 0.16))
      yaw = dir
      focus = pos
      x = 0
      Y = mobile ? -0.062 : 0
      d = mobile ? 5.86 : 5.4
      y = 1.13 + pos.y * 0.37
      h = 2.06 + vertical
      a = angle
      c = 0x875aff
    } else {
      if (mobile) {
        x = ch === 7 ? -0.073 : 0
        Y = -0.193
        d *= ch === 0 ? 1.55 : 1.75
        y = ch === 0 ? 1.13 : y + 0.01
      } else if (innerWidth / innerHeight < 1.42) d *= 1 + 0.43 * (1.42 - innerWidth / innerHeight)
      if (ch === 0) {
        let wake = ease((e - 0.15) / 1.16)
        power = wake
        b = 0.26 + 0.74 * wake
        if (wake < 0.43) st = 12
        d += 0.51 * (1 - ease(e / 2.5))
      }
      if (ch === 1 || ch === 10) {
        let r = e % 12
        st = ch === 10 ? (e > 4.5 ? 13 : 2) : r < 3.12 ? 2 : r < 4.89 ? 1 : r < 9 ? 2 : 13
        work = true
        a += sin(t * 0.43) * 0.19
      }
      if (ch === 3) {
        noFloor = true
        b = 0.78 + sin(t * 5.7) * 0.09
        pos.z = -2.31 * (1 - ease((e - 0.56) / 2.96))
        focus.z = pos.z
        if (e < 0.56 || e > 3.52) st = 0
      }
      if (ch === 5) a += sin(t * 0.57) * 0.395
      if (ch === 9) {
        if (e < 2.4) st = 4
        yaw = pi * (1 - ease((e - 1.6) / 1.54))
        pos.z = 0.97 * (1 - ease(e / 2.3))
        focus.z = pos.z
      } else if (ch !== 3) pos.z = 0
      if (ch === 7 && e % 10 > 8) st = 9
      if (film) {
        a += 0.26 * (e / 5 - 0.5)
        d *= 1.077 - 0.021 * e
      }
      if (t < until && !film && !reduced) {
        st = gesture
        if ([0, 1, 10].includes(ch)) {
          work = false
          d = mobile ? 5.38 : 3.47
          y = 1.32
          a = -0.38
          h = 0.018
          power = 1
          b = 1
        }
      }
      a += sin(t * 0.366) * 0.021 + px * 0.034
      h += py * 0.02
    }
    worldUpdate(free ? -1 : walk ? 11 : ch, t, px, py, e)
    light.rim.color.set(c)
    light.key.intensity = 1.37 * b
    light.edge.intensity = 3.74 * b
    light.rim.intensity = 8.7 * b
    o.scene.environmentIntensity = 0.61 * b
    let target = { d, y, a, h, x, Y },
      snap = forced || still
    if (!frame || snap || walk || free) frame = target
    else for (const k in target) frame[k] = mix(frame[k], target[k], 1 - Math.exp(-dt * 5.2))
    o.draw({
      ...frame,
      st,
      t,
      focus,
      yaw,
      work,
      noFloor,
      px: free || walk ? 0 : px * 0.48,
      py: free || walk ? 0 : py * 0.48,
      dt,
      snap,
      power,
    })
    forced = false
  }
  async function capture(ratio, en) {
    try {
      if (ratio === 'sheet') return await sheet(o, en)
      const [w, h] = [
        [1920, 1080],
        [1080, 1920],
        [1600, 1600],
      ][ratio]
      o.renderer.setSize(w, h, false)
      draw(0, true)
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'))
      if (!blob) throw new Error('PNG')
      download(blob, 'Senor00-' + w + 'x' + h + '.png')
    } finally {
      fit()
      draw(0)
    }
  }
  fit()
  return {
    draw,
    fit,
    reset,
    capture,
    keys,
    cpu: o.cpu,
    react(i, seconds = 1.9) {
      gesture = i
      until = state.t + seconds
    },
    jump() {
      if (pos.y === 0) velocity = 3.6
    },
    pointer(x, y) {
      px = x
      py = y
    },
    rotate(x, y) {
      if (state.mode === 'director') {
        state.cam.a -= x
        state.cam.h = clamp(state.cam.h + y, -0.49, 1.34)
      } else {
        angle -= x
        vertical = clamp(vertical + y * 3, -1.23, 2.4)
      }
    },
  }
}
