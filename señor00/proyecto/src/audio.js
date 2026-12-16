// Síntesis local. El contexto nace con un gesto explícito del visitante.
let ac,
  master,
  on = false
export function tone(f, d = 0.24, g = 0.07, end = f * 1.04, delay = 0) {
  if (!ac || !on) return
  const o = ac.createOscillator(),
    gain = ac.createGain(),
    t = ac.currentTime + delay
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(end, t + d)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(g, t + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(gain)
  gain.connect(master)
  o.start(t)
  o.stop(t + d + 0.03)
}
export function audio() {
  if (!ac) {
    ac = new AudioContext()
    master = ac.createGain()
    master.gain.value = 0
    master.connect(ac.destination)
    for (const f of [55, 82.4, 110.13, 164.7]) {
      const osc = ac.createOscillator(),
        v = ac.createGain()
      v.gain.value = 0.032
      osc.frequency.value = f
      osc.connect(v)
      v.connect(master)
      osc.start()
    }
  }
  ac.resume()
  on = !on
  master.gain.setTargetAtTime(on ? 0.55 : 0, ac.currentTime, 0.11)
  tone(220, 0.76, 0.14, 440)
  tone(660, 0.81, 0.06, 661, 0.21)
  return on
}
export function ambience(t, st, last) {
  if (!on || document.hidden) return
  if (Math.floor(t / 2.5) > Math.floor(last / 2.5))
    tone([220, 329.63, 493.88, 293.66][Math.floor(t / 2.5) % 4], 2.42, 0.041)
  if (st === 2 && Math.floor(t * 8) > Math.floor(last * 8)) tone(1190 + Math.random() * 605, 0.044, 0.04, 164)
  if (
    (st === 4 || st === 5) &&
    Math.floor(t * (st === 4 ? 1.8 : 2.96)) > Math.floor(last * (st === 4 ? 1.8 : 2.96))
  )
    tone(109, 0.207, 0.189, 43)
}
