import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { character } from './character'
import { pose, poses, ease } from './motion'
import { chair, desk } from './furniture'
export function download(data, name) {
  let a = document.createElement('a')
  a.href = URL.createObjectURL(data)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
export async function exportCharacter(props = false) {
  const r = character(),
    nodes = []
  r.root.traverse((o) => {
    if (o.isGroup && o !== r.root) nodes.push(o)
  })
  const clips = props
    ? []
    : poses.map((name, index) => {
        const length = [
          6.7,
          6.7,
          5.4,
          6.7,
          2 / 0.9,
          3 / 1.48,
          3.54,
          3.6,
          6.7,
          5,
          4,
          6.7,
          6.7,
          6.7,
          6.7,
          Math.PI * 2,
          2,
        ][index]
        let N = Math.ceil(length * 30)
        const tracks = [],
          frames = []
        for (let i = 0; i <= N; i++) {
          pose(r, index, (length * i) / N)
          if (index === 16) r.hips.position.y += 0.36 * Math.sin((Math.PI * i) / N)
          frames.push(
            nodes.map((n) => ({ q: n.quaternion.clone(), p: n.position.clone(), s: n.scale.clone() })),
          )
        }
        const time = frames.map((_, i) => (length * i) / N)
        nodes.forEach((node, j) => {
          const xyz = [],
            q = [],
            scale = []
          for (let i = 0; i <= N; i++) {
            const f = frames[i][j],
              a = frames[0][j]
            const w = index === 4 || index === 5 ? (i === N ? 1 : 0) : ease((i / N - 0.86) / 0.14)
            xyz.push(...f.p.lerp(a.p, w).toArray())
            scale.push(...f.s.lerp(a.s, w).toArray())
            const b = f.q.slerp(a.q, w).toArray()
            if (i > 0 && b.reduce((total, x, k) => total + x * q[4 * i - 4 + k], 0) < 0)
              q.push(...b.map((x) => -x))
            else q.push(...b)
          }
          if (node === r.hips) tracks.push(new T.VectorKeyframeTrack(node.uuid + '.position', time, xyz))
          if (node === r.torso) tracks.push(new T.VectorKeyframeTrack(node.uuid + '.scale', time, scale))
          if (!['Casco', 'Visor'].includes(node.name) && !node.name.startsWith('Auricular'))
            tracks.push(new T.QuaternionKeyframeTrack(node.uuid + '.quaternion', time, q))
        })
        return new T.AnimationClip(name, length, tracks).optimize()
      })
  pose(r, 0, 0)
  const bytes = await new GLTFExporter().parseAsync(props ? [chair(), desk()] : r.root, {
    binary: true,
    animations: clips,
    trs: true,
  })
  download(new Blob([bytes], { type: 'model/gltf-binary' }), props ? 'props.glb' : 'Senor00.glb')
  r.root.traverse((n) => {
    if (n.isMesh) n.geometry.dispose()
  })
  Object.values(r.m).forEach((m) => m.dispose())
}
