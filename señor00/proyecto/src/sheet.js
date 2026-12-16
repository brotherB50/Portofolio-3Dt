import * as T from 'three'
import { character } from './character'
import { pose } from './motion'
import { download } from './export'
import { v, pi, canvas } from './geo'
// Una pose con cuatro proyecciones ortográficas a una misma escala.
export async function sheet({ renderer, scene }, en = 0) {
  const studio = new T.Scene(),
    rig = character()
  const old = renderer.getSize(new T.Vector2())
  const c = document.createElement('canvas'),
    W = 2400,
    H = 1350
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#090811')
  bg.addColorStop(0.63, '#211b34')
  bg.addColorStop(1, '#0c0a15')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  studio.environment = scene.environment
  studio.environmentIntensity = 0.61
  for (const l of scene.children) if (l instanceof T.DirectionalLight) studio.add(l.clone())
  const lights = studio.children
  lights[0].intensity = 1.86
  lights[1].intensity = 6.9
  lights[1].color.set(0xae51ff)
  lights[2].intensity = 3.69
  studio.add(rig.root)
  pose(rig, 0, 0)
  const w = 540,
    h = 976
  const cam = new T.OrthographicCamera((-1.033 * w) / h, (1.033 * w) / h, 1.033, -1.033, 0.01, 30)
  const sweep = canvas(w, h, (g, w, h) => {
    const wash = g.createLinearGradient(0, 0, 0, h)
    wash.addColorStop(0, '#0c0a14')
    wash.addColorStop(0.6, '#262136')
    wash.addColorStop(0.93, '#181428')
    wash.addColorStop(1, '#120e20')
    g.fillStyle = wash
    g.fillRect(0, 0, w, h)
    const halo = g.createRadialGradient(w * 0.49, h * 0.46, 0.2, w * 0.49, h * 0.46, w * 0.61)
    halo.addColorStop(0, '#5d4487aa')
    halo.addColorStop(1, '#49307500')
    g.fillStyle = halo
    g.fillRect(0, 0, w, h)
    for (const [y, opacity] of [
      [0.039, 0.26],
      [0.192, 0.12],
      [0.5, 0.19],
      [0.71, 0.12],
      [0.957, 0.27],
    ]) {
      g.fillStyle = 'rgba(183,153,243,' + opacity + ')'
      g.fillRect(0, Math.round(h * y), w, 1)
    }
    g.save()
    g.translate(w * 0.5, h * 0.957)
    g.scale(1, 0.098)
    const shade = g.createRadialGradient(0, 0, 7, 0, 0, 216)
    shade.addColorStop(0, '#05040ced')
    shade.addColorStop(1, '#06031100')
    g.fillStyle = shade
    g.fillRect(-220, -220, 440, 440)
    g.restore()
  })
  studio.background = sweep
  await Promise.all([document.fonts.load('630 68px Sora'), document.fonts.load('25px "IBM Plex Mono"')])
  ctx.fillStyle = '#f9f8ff'
  ctx.font = '630 68px Sora'
  ctx.fillText('SEÑOR', 82, 122)
  ctx.fillStyle = '#af82ff'
  ctx.fillText('00', 82 + ctx.measureText('SEÑOR ').width, 122)
  ctx.font = '25px "IBM Plex Mono"'
  ctx.fillText('BEYOND THE CODE   /   ' + (en ? 'CHARACTER STUDY' : 'ESTUDIO DE PERSONAJE'), 515, 113)
  ctx.fillStyle = '#ddd8ed'
  ctx.textAlign = 'right'
  ctx.fillText('BADIS DADOUSH', 2314, 113)
  ctx.textAlign = 'left'
  ctx.strokeStyle = '#76649385'
  ctx.beginPath()
  ctx.moveTo(84, 166)
  ctx.lineTo(2316, 166)
  ctx.stroke()
  const labels = en
    ? ['Front', 'Three-quarter', 'Profile', 'Back']
    : ['Frente', 'Tres cuartos', 'Perfil', 'Espalda']
  try {
    renderer.setSize(w, h, false)
    for (let i = 0; i < 4; i++) {
      rig.root.rotation.y = [0, -0.726, pi / 2, pi][i]
      cam.position.set(0, 0.944, 5)
      cam.lookAt(v(0, 0.944, 0))
      renderer.render(studio, cam)
      const left = 84 + i * 564
      ctx.drawImage(renderer.domElement, left, 202, w, h)
      ctx.fillStyle = '#b190ff'
      ctx.font = '25px "IBM Plex Mono"'
      ctx.fillText('0' + (i + 1), left, 1259)
      ctx.fillStyle = '#eeeafa'
      ctx.font = '500 33px Sora'
      ctx.fillText(labels[i], left + 62, 1260)
    }
    const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/png'))
    download(blob, 'Senor00-Vistas.png')
  } finally {
    renderer.setSize(old.x, old.y, false)
    sweep.dispose()
    rig.root.traverse((o) => o.geometry?.dispose())
    Object.values(rig.m).forEach((m) => m.dispose())
  }
}
