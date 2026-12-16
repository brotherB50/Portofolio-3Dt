import { tone } from './audio'
// Las cinco demos funcionan sin conexión y no acceden a datos personales.
export function play(act, { open, btn, L, en, win }) {
  const $ = (s) => document.querySelector(s),
    t = btn
  let timer
  const demo = L('Demo web independiente', 'Standalone web demo')
  if (act === 'erebo') {
    open(
      'EREBO',
      `<p>${L('Recoge los dos rombos y llega a la salida sin tocar la sombra roja. Usa las flechas o WASD.', 'Collect both diamonds and reach the exit without touching the red shadow. Use the arrows or WASD.')}</p><div id="map"></div><div class="mono" id="msg" role="status"></div><div class="pad">${['↑', '←', '↓', '→'].map((a, i) => `<button data-dir="${'wasd'[i]}">${a}</button>`).join('')}</div><div class="flex">${t('erebo', L('Reiniciar', 'Restart'), 'chip')}</div>`,
      demo,
    )
    let maze = [
        '###########',
        '#...#.....#',
        '#.#.#.###.#',
        '#.#.......#',
        '#...###.#.#',
        '###.....#.#',
        '#...#.....#',
        '###########',
      ],
      x = 1,
      y = 1,
      k = 0,
      enemy = 3,
      sign = 1,
      end = false,
      diamonds = new Set([20, 67])
    function draw() {
      const pos = x + 11 * y
      if (diamonds.delete(pos)) {
        k++
        tone(660)
      }
      if (y === 3 && x === enemy) {
        $('#msg').textContent = L('La sombra te encontró.', 'The shadow caught you.')
        end = true
      } else if (pos === 75 && k === 2) {
        $('#msg').textContent = L('Salida abierta. Has escapado.', 'Exit unlocked. You escaped.')
        end = true
        win('EREBO')
      } else $('#msg').textContent = `◈  ${k} / 2   ·   ${L('Salida', 'Exit')} ${k === 2 ? '◆' : '□'}`
      $('#map').innerHTML = Array.from(
        maze.join(''),
        (m, i) =>
          `<i class="${m === '#' ? 'wall' : i === enemy + 33 ? 'enemy' : i === pos ? 'player' : ''}">${i === pos ? '00' : diamonds.has(i) ? '◈' : i === 75 ? (k === 2 ? '◆' : '□') : ''}</i>`,
      ).join('')
    }
    function move(key) {
      if (end) return
      let a = x + (key === 'd') - (key === 'a'),
        b = y + (key === 's') - (key === 'w')
      if (maze[b]?.[a] === '.') {
        x = a
        y = b
        draw()
      }
    }
    function keyboard(e) {
      const dir =
        { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key] || e.key.toLowerCase()
      if (['w', 'a', 's', 'd'].includes(dir)) {
        e.preventDefault()
        move(dir)
      }
    }
    document.addEventListener('keydown', keyboard)
    document.querySelectorAll('[data-dir]').forEach((b) => (b.onclick = () => move(b.dataset.dir)))
    timer = setInterval(() => {
      if (end) return
      enemy += sign
      if (enemy === 9 || enemy === 3) sign *= -1
      draw()
    }, 470)
    draw()
    return () => {
      clearInterval(timer)
      document.removeEventListener('keydown', keyboard)
    }
  } else if (act === 'match') {
    const words = en
      ? ['Music', 'Games', 'Art', 'Science', 'Cinema', 'Code']
      : ['Música', 'Juegos', 'Arte', 'Ciencia', 'Cine', 'Código']
    open(
      L('Conexiones humanas', 'Human connections'),
      `<p>${L('Perfiles ficticios. Elige intereses y compara la proporción de intereses comunes sobre el total de intereses distintos.', 'Fictional profiles. Pick interests and compare shared interests as a percentage of all unique interests.')}</p><div class="flex" id="pick">${words.map((v, i) => `<button class="chip" data-tag="${i}">${v}</button>`).join('')}</div><div id="scores"></div>`,
      L('En planificación', 'Planning'),
    )
    const picks = new Set([1, 5])
    function update() {
      document.querySelectorAll('[data-tag]').forEach((el, i) => {
        el.classList.toggle('selected', picks.has(i))
        el.setAttribute('aria-pressed', picks.has(i))
        el.onclick = () => {
          picks.has(i) ? picks.delete(i) : picks.add(i)
          update()
        }
      })
      $('#scores').innerHTML = [
        [1, 4, 5],
        [0, 2, 4],
        [1, 3, 5],
        [0, 1, 5],
      ]
        .map((set, i) => {
          const union = new Set([...set, ...picks]),
            intersection = new Set(set.filter((n) => picks.has(n)))
          const score = intersection.size / union.size
          return `<p>${['Vega', 'Orion', 'Nova', 'Atlas'][i]} · ${Math.round(100 * score)}% <br><progress max="1" value="${score}"></progress> <small>${set.map((j) => words[j]).join(' · ')}</small></p>`
        })
        .join('')
    }
    update()
  } else if (act === 'fast') {
    open(
      'Click Fast!',
      `<p>${L('Toca el círculo tantas veces como puedas en diez segundos.', 'Hit the circle as often as you can in ten seconds.')}</p><div id="score" class="mono">10.0 s</div><div id="arena"><button class="primary" id="go">${L('Empezar', 'Start')}</button></div>`,
      demo,
    )
    $('#go').onclick = () => {
      let n = 0,
        now = performance.now()
      $('#arena').innerHTML = '<button class="circle">00</button>'
      const target = $('#arena button')
      target.focus()
      target.onclick = () => {
        n++
        tone(390 + 15 * n)
        target.style.left = Math.random() * 74 + 4 + '%'
        target.style.top = Math.random() * 65 + 3 + '%'
      }
      timer = setInterval(() => {
        let time = Math.max(0, 10 - (performance.now() - now) / 1000)
        $('#score').textContent = `${time.toFixed(1)} s   /   ${n} ${L('toques', 'hits')}`
        if (!time) {
          clearInterval(timer)
          $('#arena').innerHTML = t('fast', L('Jugar otra vez', 'Play again'), 'primary')
          if (n > 0) win('Fast')
        }
      }, 55)
    }
  } else if (act === 'car') {
    open(
      'TunningGarage',
      `<svg style="width:100%" viewBox="0 0 400 170"><defs><linearGradient id="glass" x2="0" y2="1"><stop stop-color="#bbc7ee"/><stop offset="1" stop-color="#141223"/></linearGradient></defs><ellipse cx="204" cy="139" rx="181" ry="10" fill="#060510"/><path id="paint" fill="#9651ff" d="M22 124L29 78Q42 69 85 61L143 30Q164 22 230 29L301 70Q352 75 372 89L381 121L359 129H46Z"/><path fill="url(#glass)" d="M104 62L149 36L180 34L179 64ZM187 34L225 36L282 69L188 64Z"/><path fill="#ffffff38" d="M37 78L279 74L358 87L169 81L83 101Z"/><path fill="#171421" d="M121 119L248 106L258 119Z"/><path fill="#d0fcff" d="M331 89H371L376 99L348 97Z"/>${[86, 302].map((n) => `<circle cx="${n}" cy="117" r="31" fill="#090912"/><circle cx="${n}" cy="117" r="18" stroke="#847f9d" stroke-width="5" fill="#2c293e"/><circle cx="${n}" cy="117" r="6" fill="#c1bed6"/>`).join('')}</svg><p><label>${L('Color de la carrocería', 'Body colour')} <input type="color" value="#9651ff"></label></p>`,
      demo,
    )
    $('dialog input').oninput = (e) => $('#paint').setAttribute('fill', e.target.value)
  } else if (act === 'plant') {
    open(
      L('Línea de reciclaje', 'Recycling line'),
      `<p id="stage">${L('Carga lista. Confirma el inicio del ciclo.', 'Load ready. Confirm the start of the cycle.')}</p><progress value="0" max="90"></progress><p><button id="run" class="primary">${L('Confirmar', 'Confirm')}</button></p>`,
      L('Simulación', 'Simulation'),
    )
    $('#run').onclick = () => {
      let n = 0
      $('#run').hidden = true
      timer = setInterval(() => {
        n++
        $('dialog progress').value = n
        $('#stage').textContent =
          [
            L('Selección', 'Sorting'),
            L('Triturado', 'Crushing'),
            L('Compactado', 'Compacting'),
            L('Completado', 'Complete'),
          ][Math.floor(n / 30)] +
          ' · ' +
          ((90 - n) / 10).toFixed(1) +
          ' s'
        if (n === 90) {
          clearInterval(timer)
          $('#run').hidden = false
          win()
        }
      }, 100)
    }
  } else return false
  return () => clearInterval(timer)
}
