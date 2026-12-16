import './style.css'
import fallback from './fallback.jpg'
import { engine } from './engine'
import { poses, clamp } from './motion'
import { person, tools, bio, projects, titles, targets, captions, actions, motionEN } from './content'
import { play } from './play'
import { audio, ambience, tone } from './audio'
const $ = (s) => document.querySelector(s),
  dom = document.body,
  canvas = $('#screen'),
  dialog = $('dialog'),
  main = $('main'),
  nav = $('nav'),
  footer = $('footer'),
  panel = $('#tools')
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem('00-' + k)) ?? d
  } catch {
    return d
  }
}
const write = (k, x) => {
  try {
    localStorage.setItem('00-' + k, JSON.stringify(x))
  } catch {}
}
let en = read('language', 0),
  enabled = false,
  quality = read('quality', 0)
const L = (a, b) => (en ? b : a),
  num = (i) => String(i).padStart(2, '0')
const s = {
  ch: 0,
  t: 0.96,
  elapsed: 0,
  mode: 'story',
  paused: false,
  quality,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  cam: { st: 0, d: 5.24, y: 0.955, a: 0, h: 0.07, light: 1, color: '#a931ff' },
  spot: -1,
}
let scene,
  ready = false,
  busy = false,
  dirty = true,
  last = 0,
  prev = 0,
  cleanup,
  auto = 0,
  drag = null,
  film = 0,
  filmClock = 0,
  show = 0,
  timer,
  keylog = '',
  marks = new Set(read('marks', []))
const northEast =
  '<svg viewBox="0 0 24 24" style="width:1em" aria-hidden="true"><path d="M5 19L19 5M6 5H19V18" fill="none" stroke="currentColor" stroke-width="1.75"/></svg>'
const btn = (a, t, c = '', alt = '') =>
  `<button data-act="${a}" class="${c}" ${alt ? `aria-label="${alt}" title="${alt}"` : ''}>${String(t).replaceAll('↗', northEast)}</button>`
const path = (d, w = 24) =>
  `<svg viewBox="0 0 ${w} 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const arrow = path('M3 12H21M14 5L21 12L14 19'),
  back = path('M21 12H3M10 5L3 12L10 19'),
  playIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z" fill="currentColor"/></svg>'
const pad = (attr) =>
  `<div class="pad touch">${['↑', '←', '↓', '→'].map((a, i) => `<button ${attr}="${'wasd'[i]}">${a}</button>`).join('')}</div>`
const pick = (id, label, arr, i) =>
  `<select aria-label="${label}" id="${id}">${arr.map((t, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${t}</option>`).join('')}</select>`
const chName = (i) => titles[en][i],
  modeTitle = () => L('Modo director', 'Director mode')
function notify(msg) {
  $('#notice').textContent = msg
  clearTimeout(timer)
  timer = setTimeout(() => ($('#notice').textContent = ''), 2900)
}
function invalidate() {
  dirty = true
}
function close() {
  cleanup?.()
  cleanup = null
  dialog.close()
  invalidate()
}
function open(title, html, kicker = 'Beyond the Code') {
  cleanup?.()
  cleanup = null
  scene?.keys.clear()
  drag = null
  dialog.innerHTML = `<div class="mono">${kicker}</div><h2 id="modalName">${title}</h2>${btn('close', '×', 'close circle', L('Cerrar', 'Close'))}${html}`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  dialog.querySelector('input[type=text]')?.focus()
  invalidate()
}
dialog.oncancel = (e) => {
  e.preventDefault()
  close()
}
dialog.onclick = (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
  }
}
function mark(k) {
  if (!k || marks.has(k)) return
  marks.add(k)
  write('marks', [...marks])
  notify(
    marks.size >= 6
      ? L('Logro desbloqueado · Más allá del código', 'Unlocked · Beyond the code')
      : `${L('Secreto', 'Secret')} ${marks.size}/6   ·   ${k}`,
  )
}
function win(k) {
  scene?.react(9, 3.8)
  tone(330, 0.5)
  tone(494, 0.7, 0.07, 496, 0.18)
  mark(k)
  invalidate()
}
function header() {
  const home = s.mode === 'story'
  nav.innerHTML =
    btn(
      'audio',
      `<span class="eq ${enabled ? 'on' : ''}">${'<i></i>'.repeat(5)}</span>${enabled ? 'ON' : 'OFF'}`,
      '',
      L('Sonido', 'Sound'),
    ) +
    btn('lang', L('ES', 'EN') + path('M5 8L12 15L19 8'), ' ', L('Cambiar a inglés', 'Switch to Spanish')) +
    '<i></i>' +
    btn(
      home ? 'menu' : 'exit',
      home ? L('Menú', 'Menu') + path('M2 8H30M9 16H30', 32) : L('Salir', 'Exit') + '　×',
    )
  $('#brand').ariaLabel = L('Inicio', 'Start')
}
function render(animated = true) {
  const { mode, ch, cam } = s,
    story = mode === 'story',
    movie = mode === 'film',
    title = chName(ch)
  document.documentElement.lang = L('es', 'en')
  dom.className = mode + ((ch > 0 || movie) && (story || movie) ? ' later' : '') + (scene ? '' : ' fallback')
  header()
  footer.hidden = !story
  $('#skip').hidden = !(story && !ch && s.elapsed < 1.6 && !s.reduced && scene)
  main.hidden = !story && !movie
  panel.hidden = story
  const section = ch === 10 ? L('Poscréditos', 'Post-credits') : L('Capítulo ', 'Chapter ') + num(ch + 1)
  const name = ch === 0 ? 'SEÑOR <b>00</b>' : ch === 10 ? 'PROJECT_<b>00</b>' : title
  if (movie || story) {
    main.innerHTML = `<div class="${animated ? 'appear' : ''}">${ch ? ' <div class="eyebrow">' + section + '</div>' : ''}<h1>${name}</h1>${ch === 0 ? '<div class="sub">BEYOND THE CODE</div>' : ''}<p>${captions[ch][en]}</p>${ch === 9 ? '<small>' + person.name + L(' · Estudiante de 2.º DAM', ' · 2nd year DAM') + '</small>' : ch === 4 ? '<small>' + L('Proyecto en planificación', 'Project in planning') + '</small>' : ''}
 ${movie ? '' : `<div class="row">${btn(targets[ch], actions[en][ch] + arrow, 'primary')}${!ch ? btn('film', `<span class="circle">${playIcon}</span>${L('Ver tráiler', 'Watch trailer')}`, 'trailer') : ch === 9 ? btn('next', L('Poscréditos', 'Credits') + ' ↗') : ''}</div>`}</div>`
  }
  if (story) {
    footer.innerHTML = `<div class="pair">${btn('chapters', (ch === 10 ? '00' : num(ch + 1)) + ' <span>/</span> <span>10</span>', 'count', L('Capítulos', 'Chapters'))}
 <div class="segments">${titles[en]
   .slice(0, 10)
   .map((t, i) => btn('to' + i, '', i === ch ? 'active' : i < ch ? 'past' : '', t))
   .join('')}</div>
 ${btn('chapters', title)}</div>${btn('next', path('M5 8a7 7 0 0 1 14 0v8a7 7 0 0 1-14 0zM12 6v4') + L('DESPLÁZATE', 'SCROLL'), 'scroll')}<div class="flex">${btn('prev', back, 'circle', L('Anterior', 'Previous'))}${btn('next', arrow, 'circle', L('Siguiente', 'Next'))}${document.fullscreenEnabled ? btn('full', path('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'), 'full', L('Pantalla completa', 'Fullscreen')) : ''}</div>`
    panel.innerHTML = ''
  } else if (movie) {
    panel.innerHTML = `<div class="dock">${btn('restart', path('M6 6a9 9 0 1 1-1 11M5 2v6h6'), ' ', L('Reiniciar', 'Replay'))}${btn('pause', s.paused ? playIcon : '❚❚', '', s.paused ? L('Reanudar', 'Resume') : L('Pausa', 'Pause'))}<input type="range" min="0" max="55" step=".1" value="${film}" aria-label="Tiempo" id="seek"><span class="mono" id="time">${num(Math.floor(film))} / 55 s</span></div>`
  } else if (mode === 'director') {
    panel.innerHTML = `<div class="dock">${pick('pose', L('Acción', 'Action'), en ? motionEN : poses, cam.st)}
 ${btn('pause', s.paused ? L('Reanudar', 'Resume') : L('Pausa', 'Pause'))}
 ${btn('view', L('Cámara', 'Camera') + ' ⌄')}
 <label>Zoom <input id="zoom" type="range" min="-8" max="-1.12" step=".01" value="${-cam.d}"></label>
 <label>${L('Luz', 'Light')} <input id="light" type="range" min=".25" max="2.4" step=".01" value="${cam.light}"></label>
 <input aria-label="RGB" style="width:29px;height:29px;background:none;border:none" id="rim" type="color" value="${cam.color}">
 ${btn('save', L('Captura', 'Capture') + ' ↓', 'chip')}</div>`
  } else if (mode === 'explore') {
    panel.innerHTML =
      pad('data-walk') +
      `<div class="dock"><span class="desktop">WASD · Shift · ${L('Espacio', 'Space')} · ${L('Arrastra para girar', 'Drag to orbit')}</span><button class="touch" data-walk="shift">${L('Correr', 'Run')}</button>${btn('jump', L('Saltar', 'Jump'), 'touch')}${btn('use', L('Examinar', 'Examine') + ' E', 'chip')}</div>`
    panel.querySelectorAll('[data-walk]').forEach((b) => {
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId)
        scene.keys.add(b.dataset.walk)
      }
      b.onlostpointercapture = () => scene.keys.delete(b.dataset.walk)
    })
  }
  invalidate()
}
function go(i, mode = 'story') {
  close()
  const change = mode !== s.mode,
    from = s.ch
  spot = -1
  if (!scene && ['explore', 'director'].includes(mode)) {
    notify(L('Esta vista requiere WebGL 2', 'This view requires WebGL 2'))
    return
  }
  if (change || s.mode !== 'story') scene?.reset()
  if (mode === 'film' && s.mode !== 'film') {
    show = s.ch
    film = 0
    filmClock = performance.now()
    i = 0
  }
  if (mode === 'director' || mode === 'explore') show = s.ch
  s.ch = (i + 11) % 11
  s.mode = mode
  s.paused = false
  s.elapsed = s.reduced && mode === 'story' ? (s.ch === 1 ? 6.1 : 4.8) : 0
  if (s.ch === 0 && (from > 0 || change) && mode === 'story') s.elapsed = 4.8
  if (s.ch === 10 && mode === 'story') mark('PROJECT_00')
  if (mode === 'story' && !change && s.ch === 0 && from !== 0 && !s.reduced) scene?.react(6, 1.66)
  tone(s.ch === 9 ? 88 : 196, 0.45, 0.12, 392)
  render()
}
function menu(chapters = false) {
  const links = [
    ['projects', L('Proyectos y demos', 'Projects & demos')],
    ['director', modeTitle()],
    ['explore', L('Explorar el museo', 'Explore the museum')],
    ['dev', L('Modo desarrollador', 'Developer mode')],
    ['film', L('Tráiler', 'Trailer') + ' · 55 s'],
    ['chat', L('Hablar con 00', 'Talk to 00')],
    ['terminal', L('Terminal', 'Terminal')],
    ['settings', L('Ajustes', 'Settings')],
    ['about', person.name],
  ]
  const list = titles[en]
    .slice(0, 10)
    .map((title, i) => btn('to' + i, '<span>' + num(i + 1) + '</span>' + title, 'list'))
    .join('')
  open(
    chapters ? L('Capítulos', 'Chapters') : L('Menú', 'Menu'),
    chapters
      ? list
      : `<div class="cols"><div>${list}</div><div>${links
          .filter(([a]) => scene || !['explore', 'director'].includes(a))
          .map(([a, b]) => btn(a, '<span>↗</span>' + b, 'list'))
          .join('')}</div></div>`,
  )
}
function tech() {
  open(
    L('Lenguajes y herramientas', 'Languages and tools'),
    `<p>${tools}</p><br><span class="mono">${L('En uso en los proyectos', 'Used in projects')}</span><p>Godot · GDScript · Git · GitHub · Android Studio · Kotlin · XML</p><span class="mono">${L('En aprendizaje', 'Learning')}</span><p>Flutter · Dart</p><span class="mono">${L('En exploración o propuestos', 'Exploring or proposed')}</span><p>OpenCV · MediaPipe · FastAPI · PostgreSQL</p>${btn('dev', L('Ver proyectos', 'View projects') + ' ↗', 'chip')}`,
  )
}
const link = (url, txt) =>
  /^(https:\/\/|mailto:)/.test(url)
    ? `<a href="${encodeURI(url)}" target="_blank" rel="noopener noreferrer" class="chip">${txt} ↗</a>`
    : ''
function profile() {
  open(
    person.name,
    `<p>${bio[en]}</p><div class="flex">${Object.entries(person.links)
      .map(([k, v]) => link(v, k))
      .join(
        '',
      )}${btn('projects', L('Proyectos', 'Projects'), 'chip')}${btn('tech', L('Tecnologías', 'Tools'), 'chip')}${btn('chat', L('Hablar con 00', 'Talk to 00'), 'chip')}</div>`,
    'DAM  /  02',
  )
}
function catalog(a) {
  open(
    a === 'dev'
      ? L('Modo desarrollador', 'Developer mode')
      : a === 'apps'
        ? L('Aplicaciones', 'Apps')
        : L('Proyectos', 'Projects'),
    projects
      .map((p, i) =>
        a === 'apps' && p.ch !== 6
          ? ''
          : btn('detail' + i, '<span>' + num(i + 1) + '</span>' + p.name[en], 'list'),
      )
      .join('') +
      '<p>' +
      L(
        'Selecciona una ficha para ver su estado, tecnologías y demostración disponible.',
        'Select a project to see its status, tools and available demo.',
      ) +
      '</p>',
  )
}
function project(i) {
  const p = projects[i]
  scene?.react(3)
  open(
    p.name[en],
    `<p>${p.goal[en]}</p><code>${p.flow[en]}</code><div class="mono">${L('Tecnologías', 'Technology')}</div><p>${p.tech}</p>${p.code ? `<div class="mono">${L('Ejemplo local', 'Local example')}</div><code>${p.code}</code>` : ''}<div class="flex">${p.act ? btn(p.act, p.act === 'capture' ? L('Ver animación', 'View animation') : L('Probar demo', 'Try demo'), 'primary') : ''}${btn('to' + p.ch, L('Capítulo ', 'Chapter ') + num(p.ch + 1), 'chip')}${link(p.url, L('Repositorio', 'Repository'))}${btn('projects', L('Proyectos', 'Projects'), 'chip')}</div>`,
    p.status[en],
  )
}
function terminal(chat) {
  open(
    chat ? L('Hablar con 00', 'Talk to 00') : 'Terminal',
    `<div id="conversation" role="log"></div><form><input type="text" autocomplete="off" maxlength="160" placeholder="${chat ? L('Pregunta por Badis…', 'Ask about Badis…') : 'help'}" aria-label="${chat ? 'Chat' : 'Terminal'}"><button class="primary" aria-label="${L('Enviar', 'Send')}">${arrow}</button></form><div class="flex">${(chat ? ['Badis', L('Proyectos', 'Projects'), L('Contacto', 'Contact')] : ['help', 'projects', '00', 'matrix']).map((v) => `<button class="chip" data-query="${v}">${v}</button>`).join('')}</div>`,
    chat ? L('Respuestas locales predefinidas', 'Local preset replies') : '00 / console',
  )
  const box = $('#conversation'),
    input = $('form input'),
    commands =
      'help  about  projects  skills  github  linkedin  contact  erebo  simcon  clear  whoami  00  matrix  trailer  secret'
  const say = (t) => {
    box.textContent += t + '\n'
    box.scrollTop = box.scrollHeight
  }
  say(
    chat
      ? L(
          'Soy el Señor 00. Pregúntame por Badis, sus proyectos, lo que estudia o sus objetivos.',
          'I am Señor 00. Ask me about Badis, his projects, studies or goals.',
        )
      : commands,
  )
  function submit(q) {
    const k = q
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
    input.value = ''
    if (!k) return
    say('› ' + q)
    tone(380, 0.14)
    scene?.react(14)
    invalidate()
    const contact =
      Object.values(person.links).filter(Boolean).join(' · ') ||
      L('Badis aún no ha incluido sus enlaces de contacto.', 'Badis has not supplied contact links yet.')
    if (chat) {
      if (/contact|github|linkedin|mail|correo/.test(k)) return say(contact)
      if (/tecn|skill|tool|lenguaj|techno/.test(k)) return say(tools)
      if (/meta|goal|futur|objetiv/.test(k))
        return say(
          L(
            'Badis quiere explorar la captura de movimiento en vídeo y crear una red de afinidades.',
            'Badis aims to explore motion capture from video and a network of shared interests.',
          ),
        )
      const p = projects.find((p) => k.includes(p.name[en].toLowerCase().split(' ')[0]))
      if (p) return say(p.goal[en] + ' · ' + p.status[en])
      if (/proy|proj|demo/.test(k))
        return say(
          projects
            .slice(1)
            .map((p) => p.name[en] + ' · ' + p.status[en])
            .join('\n'),
        )
      if (/badis|dadoush|about|estud|stud|dam|academ/.test(k)) return say('Badis Dadoush — ' + bio[en])
      return say(
        L(
          'Puedo responder sobre Badis, proyectos, tecnologías, objetivos y contacto.',
          'Ask about Badis, projects, tools, goals or contact.',
        ),
      )
    }
    switch (k) {
      case 'clear':
        box.textContent = ''
        break
      case 'help':
        say(commands)
        break
      case 'whoami':
        say('SEÑOR <00>')
        break
      case 'about':
        profile()
        break
      case 'skills':
        tech()
        break
      case 'github':
      case 'linkedin':
      case 'contact':
        if (Object.values(person.links).some(Boolean)) profile()
        else say(contact)
        break
      case 'projects':
      case 'erebo':
        action(k)
        break
      case 'simcon':
        action('match')
        break
      case '00':
        go(10)
        break
      case 'trailer':
        go(0, 'film')
        break
      case 'matrix':
        matrix()
        break
      case 'secret':
        pixel()
        break
      default:
        say(L('Comando desconocido. Escribe help.', 'Unknown command. Type help.'))
        scene?.react(7)
    }
  }
  $('form').onsubmit = (e) => {
    e.preventDefault()
    submit(input.value)
  }
  dialog.querySelectorAll('[data-query]').forEach((b) => (b.onclick = () => submit(b.dataset.query)))
}
function matrix() {
  close()
  mark('Matrix')
  const el = $('#matrix')
  el.innerHTML = Array.from(
    { length: 44 },
    (_, i) =>
      `<span style="animation-delay:-${(i * 1.173) % 3}s">${'01 0010  1101   00  0 0  0100 '.repeat(2)}</span>`,
  ).join('')
  el.hidden = false
  clearTimeout(auto)
  auto = setTimeout(() => (el.hidden = true), 7200)
}
function pixel() {
  mark('Pixel')
  open(
    '00 / 8-bit',
    '<canvas id="pixel" width="17" height="22" style="display:block;width:45%;margin:auto;image-rendering:pixelated"></canvas>',
    'Secret',
  )
  const c = $('#pixel').getContext('2d')
  ;[
    '     vvvvvvv',
    '   vv       vv',
    '   vcccccccccv',
    '  vckkkkkkkkkcv',
    '  vkwkwwkwwkwkv',
    '  vkwkwwkwwkwkv',
    '  vckkkkkkkkkcv',
    '   ccccccccccc',
    '      ckkkc',
    '    cccwwwccc',
    '   cckcwvwckcc',
    '   cckccvcckcc',
    '   cckkcvckkcc',
    '   cckkkvkkkcc',
    '   cckkkckkkcc',
    '    ccccccccc',
    '     kcc cck',
    '     ccc ccc',
    '     cck kcc',
    '     cck kcc',
    '    cccc cccc',
    '   ccccc ccccc',
  ].forEach((row, i) =>
    Array.from(row, (p, j) => {
      if (p === ' ') return
      c.fillStyle = { v: '#9863ff', c: '#494167', k: '#060510', w: '#fff' }[p]
      c.fillRect(j, i, 1, 1)
    }),
  )
}

function cameraDialog() {
  open(
    L('Cámara', 'Camera'),
    `<p>${L('Arrastra sobre el personaje para girar. Usa la rueda o el control de zoom para acercarte.', 'Drag over the character to orbit. Zoom in with the wheel or zoom slider.')}</p><div class="flex">${(en ? ['Front', 'Profile', 'Back', 'Three-quarter', 'Visor', 'Hands', 'Seated'] : ['Frente', 'Perfil', 'Espalda', 'Tres cuartos', 'Visor', 'Manos', 'Sentado']).map((v, i) => btn('cam' + i, v, 'chip')).join('')}</div>`,
  )
}
function timeTo(t) {
  film = clamp(t, 0, 55)
  const ch = Math.min(10, Math.floor(film / 5))
  s.elapsed = film - 5 * ch
  s.t = film + 0.96
  if (s.ch !== ch) {
    s.ch = ch
    render()
  }
  $('#seek').value = film
  $('#time').textContent = num(Math.floor(film)) + ' / 55 s'
  if (film >= 55 && !s.paused) {
    s.paused = true
    render(false)
  }
  invalidate()
}
function zoom(delta) {
  s.cam.d = clamp(s.cam.d + delta, 1.12, 8)
  $('#zoom').value = -s.cam.d
  invalidate()
}
function use() {
  let a = ['erebo', 'match', 'project5', 'apps', 'secret'][s.spot]
  if (a) action(a)
  else notify(L('Acércate a uno de los cinco expositores.', 'Move closer to a display.'))
}
async function action(a) {
  if (busy || !ready) return
  tone(601, 0.119, 0.039, 495)
  invalidate()
  if (/^to\d+$/.test(a)) return go(+a.slice(2))
  if (a.startsWith('detail')) return project(+a.slice(6))
  if (/^project\d/.test(a)) return project(projects.findIndex((p) => p.ch === +a.slice(7)))
  if (/^cam\d/.test(a)) {
    const id = +a.slice(3),
      sit = [1, 2, 10, 12, 13].includes(s.cam.st)
    const [d, y, angle, h] = [
      [5.24, 0.955, 0, 0.07],
      [5.24, 0.955, 1.571, 0.07],
      [5.24, 0.955, Math.PI, 0.07],
      [5.24, 0.955, -0.64, 0.07],
      [1.235, sit ? 1.237 : 1.666, -0.218, 0.041],
      [1.69, sit ? 0.878 : 0.922, 0.45, 0.16],
      [3.42, 0.825, -0.51, 0.045],
    ][id]
    Object.assign(s.cam, { d, y, a: angle, h })
    if (id === 6) s.cam.st = 1
    close()
    render(false)
    return
  }
  if (a.startsWith('shot')) {
    close()
    busy = true
    notify(L('Preparando PNG…', 'Preparing PNG…'))
    try {
      await scene.capture(a.slice(4), en)
      notify(L('PNG listo', 'PNG ready'))
    } catch (err) {
      console.error(err)
      notify(L('No se pudo crear el PNG', 'PNG unavailable'))
    } finally {
      busy = false
      last = performance.now()
    }
    return
  }
  switch (a) {
    case 'close':
      return close()
    case 'home':
      return go(0)
    case 'exit':
      return go(show)
    case 'skip':
      s.elapsed = 4.8
      $('#skip').hidden = true
      return
    case 'next':
    case 'prev':
      return go(s.ch + (a === 'next' ? 1 : -1))
    case 'menu':
    case 'chapters':
      return menu(a === 'chapters')
    case 'lang':
      en = 1 - en
      write('language', en)
      render(false)
      return
    case 'audio':
      try {
        enabled = audio()
        header()
      } catch {
        notify(L('Sonido no disponible', 'Audio unavailable'))
      }
      return
    case 'full':
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await dom.requestFullscreen()
      } catch {
        notify(L('Pantalla completa no disponible', 'Fullscreen unavailable'))
      }
      return
    case 'about':
      return profile()
    case 'dev':
    case 'projects':
    case 'apps':
      return catalog(a)
    case 'tech':
      return tech()
    case 'secret':
      return pixel()
    case 'terminal':
    case 'chat':
      return terminal(a === 'chat')
    case 'director':
    case 'explore':
    case 'film':
      return go(s.ch, a)
    case 'capture':
      s.cam.st = 15
      return scene ? go(5, 'director') : go(5)
    case 'view':
      return cameraDialog()
    case 'pause':
      filmClock = performance.now()
      if (s.mode === 'film' && film >= 55) timeTo(0)
      s.paused = !s.paused
      render(false)
      return
    case 'restart':
      filmClock = performance.now()
      s.paused = false
      timeTo(0)
      render(false)
      return
    case 'jump':
      return scene.jump()
    case 'use':
      return use()
    case 'save':
      return open(
        L('Captura', 'Capture'),
        `<p>${L('PNG sin interfaz. La lámina utiliza una pose neutra en las cuatro vistas.', 'Clean PNG export. The sheet uses a neutral pose for all views.')}</p><div class="flex">${['16∶9', '9∶16', '1∶1'].map((l, i) => btn('shot' + i, l, 'chip')).join('')}${btn('shotsheet', L('Cuatro vistas', 'Four views'), 'primary')}</div>`,
      )
    case 'settings':
      return open(
        L('Ajustes', 'Settings'),
        `<div class="flex"><label for="quality">${L('Resolución', 'Resolution')}</label>${pick('quality', L('Resolución', 'Resolution'), en ? ['Auto', 'Low', 'Medium', 'High', 'Ultra'] : ['Automática', 'Baja', 'Media', 'Alta', 'Ultra'], s.quality)}</div><p><label><input id="reduced" type="checkbox" ${s.reduced ? 'checked' : ''}> ${L('Reducir movimiento en los capítulos', 'Reduce chapter motion')}</label></p><p class="mono">${L('Secretos', 'Secrets')}  /  ${marks.size} · 6</p><p>${[...marks].join(' · ') || L('Prueba la terminal.', 'Try the terminal.')}</p>${marks.size >= 6 ? '<p>✦ ' + L('Más allá del código', 'Beyond the code') + '</p>' : ''}<p>${L('La figura plateada simboliza a ChatGPT. Es una interpretación artística independiente.', 'The silver figure symbolises ChatGPT. This is an independent artistic interpretation.')}</p>`,
      )
    default:
      cleanup = play(a, { open, btn, L, en, win }) || null
  }
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]')
  if (el) action(el.dataset.act)
})
document.addEventListener('input', (e) => {
  const val = +e.target.value
  invalidate()
  switch (e.target.id) {
    case 'quality':
      s.quality = val
      write('quality', val)
      scene?.fit()
      break
    case 'reduced':
      s.reduced = e.target.checked
      if (s.reduced) {
        s.elapsed = 4.8
        $('#skip').hidden = true
      }
      break
    case 'seek':
      filmClock = performance.now()
      timeTo(val)
      break
    case 'pose':
      s.cam.st = val
      break
    case 'zoom':
      s.cam.d = -val
      break
    case 'light':
      s.cam.light = val
      break
    case 'rim':
      s.cam.color = e.target.value
      break
  }
})
document.addEventListener('keydown', (e) => {
  if (!ready || dialog.open || busy) return
  const k = e.key.toLowerCase(),
    tag = e.target.tagName
  if (k === 'escape') {
    action(s.mode === 'story' ? 'menu' : 'exit')
    return
  }
  if (tag === 'INPUT' || tag === 'SELECT') return
  if ((k === ' ' || k === 'enter') && tag === 'BUTTON') return
  if (s.mode === 'story') {
    keylog = (keylog + k.replace('arrow', '')).slice(-42)
    if (keylog.endsWith('upupdowndownleftrightleftrightba')) {
      mark('Konami')
      s.cam.st = 9
      go(0, 'director')
      return
    }
    if (e.repeat) return
    if (['arrowright', 'arrowdown', 'pagedown', ' '].includes(k)) {
      e.preventDefault()
      action('next')
    }
    if (['arrowleft', 'arrowup', 'pageup'].includes(k)) {
      e.preventDefault()
      action('prev')
    }
    if (k === 'home') go(0)
    if (k === 'end') go(9)
    if (k === 'm') menu()
    if (k === 't') terminal(false)
  } else if (s.mode === 'explore') {
    if (k === ' ') {
      e.preventDefault()
      scene.jump()
    }
    if (k === 'e') use()
    scene.keys.add(k)
  } else if (s.mode === 'director') {
    if (k === 'arrowleft' || k === 'arrowright') scene.rotate(k === 'arrowleft' ? 0.16 : -0.16, 0)
    if (k === 'arrowup' || k === 'arrowdown') zoom(k === 'arrowup' ? -0.22 : 0.22)
    if (k === ' ') action('pause')
    invalidate()
  } else if (k === ' ') action('pause')
})
addEventListener('keyup', (e) => scene?.keys.delete(e.key.toLowerCase()))
addEventListener('blur', () => scene?.keys.clear())
let wheel = 0
addEventListener(
  'wheel',
  (e) => {
    if (!ready || dialog.open || busy || e.ctrlKey) return
    if (s.mode === 'director') return zoom(e.deltaY * 0.003)
    if (s.mode !== 'story') return
    const now = performance.now()
    if (now - prev < 715) return
    wheel += e.deltaY * (e.deltaMode === 1 ? 19 : 1)
    if (Math.abs(wheel) > 30) {
      prev = now
      action(wheel > 0 ? 'next' : 'prev')
      wheel = 0
    }
  },
  { passive: true },
)
canvas.onpointerdown = (e) => {
  drag = { x: e.clientX, y: e.clientY }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (!scene || busy) return
  if (drag && ['director', 'explore'].includes(s.mode)) {
    scene.rotate((e.clientX - drag.x) * 0.009, (e.clientY - drag.y) * 0.0024)
    drag = { x: e.clientX, y: e.clientY }
    invalidate()
  } else if (!s.reduced && e.pointerType !== 'touch')
    scene.pointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
}
canvas.onpointerup = (e) => {
  if (drag && s.mode === 'story') {
    let y = e.clientY - drag.y,
      x = e.clientX - drag.x
    if (Math.abs(y) > 43 || Math.abs(x) > 62)
      action((Math.abs(y) > Math.abs(x) ? y : x) < 0 ? 'next' : 'prev')
    else if (s.ch === 7 && e.clientX > innerWidth * 0.53) {
      scene?.react(9)
      mark('IA')
      tone(490, 0.6)
      invalidate()
    }
  }
  drag = null
}
canvas.onpointercancel = () => (drag = null)
addEventListener('resize', () => {
  if (!busy) scene?.fit()
  invalidate()
})
let spot = -1
document.addEventListener('visibilitychange', () => {
  last = filmClock = performance.now()
})
function tick(now) {
  requestAnimationFrame(tick)
  const dt = clamp((now - last) / 1000, 0, 0.65)
  last = now
  if (!ready || busy || document.hidden) return
  const frozen =
    (!scene && s.mode === 'story') || s.paused || (s.reduced && s.mode === 'story') || dialog.open
  if (frozen && !dirty) return
  const past = s.t
  if (!frozen) {
    // El reloj del montaje avanza en tiempo real aunque el renderizado tarde más que un fotograma.
    if (s.mode === 'film') {
      const current = performance.now()
      timeTo(film + (current - filmClock) / 1000)
      filmClock = current
    } else {
      s.t += Math.min(0.24, dt)
      s.elapsed += dt
    }
    if (s.elapsed > 1.55) $('#skip').hidden = true
    if (enabled) ambience(s.t, s.mode === 'director' ? s.cam.st : s.ch === 1 ? 2 : s.ch === 3 ? 4 : 0, past)
  }
  dirty = false
  scene?.draw(frozen ? 0 : Math.min(dt, 0.36))
  if (s.mode === 'explore' && spot !== s.spot) {
    spot = s.spot
    $('[data-act=use]').textContent =
      (spot === -1 ? L('Examinar', 'Examine') : ['EREBO', chName(4), chName(5), chName(6), '00'][spot]) +
      ' · E'
  }
}
const stage = (percent) =>
  new Promise((r) => {
    $('output').value = percent + '%'
    requestAnimationFrame(() => requestAnimationFrame(r))
  })
async function init() {
  await Promise.all([
    document.fonts.load('630 68px Sora'),
    document.fonts.load('25px "IBM Plex Mono"'),
    document.fonts.load('500 16px Space'),
  ])
  await stage(25)
  if (s.reduced) s.elapsed = 4.8
  try {
    if (
      !canvas.getContext('webgl2', {
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      })
    )
      throw new Error('WebGL 2')
    scene = engine(canvas, s)
    await stage(75)
    scene.draw(0)
  } catch (e) {
    console.warn('Vista accesible', e)
    scene = null
    canvas.hidden = true
    const poster = document.createElement('img')
    poster.id = 'poster'
    poster.src = fallback
    poster.alt = 'Señor 00 · ' + L('Retrato fijo', 'Still portrait')
    canvas.after(poster)
    notify(L('Vista estática · WebGL 2 no disponible', 'Still mode · WebGL 2 unavailable'))
  }
  render()
  await stage(100)
  ready = true
  $('#load').hidden = true
  last = performance.now()
  requestAnimationFrame(tick)
}
init()
