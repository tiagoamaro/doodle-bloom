import type { Game } from '../../shared/game.ts'
import { pop, celebrate } from '../../shared/effects.ts'
import { find, help, confetti } from '../../shared/dom.ts'
export function mount(): Game {
  const field = find('#orchard'),
    fruit = find<HTMLImageElement>('#fruit'),
    carrier = find('#carrier'),
    basket = find<HTMLImageElement>('#basket')
  const harvest = find('#harvest'),
    guide = find<HTMLImageElement>('#guide')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const fresh = () => ({
    x: 0.5,
    target: 0.5,
    drop: 0.26,
    progress: 0,
    who: 0,
    catches: [] as number[],
    sway: 0,
    score: 0,
    delay: 350,
    hit: false,
  })
  let state = fresh(),
    savedState: ReturnType<typeof fresh> | null = null,
    running = false,
    last = 0,
    frame: number,
    arrow = 0
  const levels = [
    { duration: 4050, basketWidth: 100, sway: 0 },
    { duration: 2700, basketWidth: 88, sway: 0 },
    { duration: 2100, basketWidth: 76, sway: 0.065 },
    { duration: 1480, basketWidth: 64, sway: 0.115 },
  ]
  let level = 0
  try {
    const chosen = Number(localStorage.getItem('apple-speed'))
    if (Number.isInteger(chosen) && levels[chosen]) level = chosen
  } catch {}
  const controls = document.createElement('div')
  controls.id = 'speeds'
  controls.setAttribute('role', 'group')
  controls.setAttribute('aria-label', 'Apple difficulty')
  field.parentElement!.append(controls)
  const choices = levels.map((_, i) => {
    const button = document.createElement('button')
    button.setAttribute(
      'aria-label',
      ['Easy', 'Faster', 'Swaying', 'Fast and swaying'][i] + ', level ' + (i + 1),
    )
    button.innerHTML =
      '<span>' +
      '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2Q20 2 23 12L34 14Q35 15 26 23L28 33Q27 35 18 29L8 34Q6 34 9 23L1 15Q0 13 13 12Z"/></svg>'.repeat(
        i + 1,
      ) +
      '</span>'
    button.onclick = () => {
      if (savedState) return
      level = i
      try {
        localStorage.setItem('apple-speed', String(level))
      } catch {}
      highlight()
      sizeBasket()
      pop(350 + i * 140)
    }
    controls.append(button)
    return button
  })
  function highlight() {
    choices.forEach((b, i) => b.setAttribute('aria-pressed', String(level === i)))
  }
  highlight()
  const names = ['Kitten', 'Puppy']
  const art = ['cat.webp', 'dog.webp']
  const slots = Array.from({ length: 5 }, () => {
    const slot = document.createElement('span')
    slot.innerHTML = '<img src="apple.webp" alt=""><img class="catcher" alt="" hidden>'
    harvest.append(slot)
    return slot
  })
  function sizeBasket() {
    const width = savedState ? 100 : levels[level].basketWidth
    carrier.style.setProperty('--basket-width', width + '%')
  }
  function display() {
    sizeBasket()
    slots.forEach((el, i) => {
      const who = state.catches[i],
        icon = find<HTMLImageElement>('.catcher', el)
      el.firstElementChild!.classList.toggle('picked', who !== undefined)
      icon.hidden = who === undefined
      if (!icon.hidden) {
        icon.src = art[who]
        icon.alt = names[who]
      }
    })
    harvest.setAttribute(
      'aria-label',
      state.score +
        ' of 5 apples, ' +
        names[state.who] +
        (state.score === 5 ? ' caught the last one' : ' catching'),
    )
    field.classList.toggle('complete', state.score === 5)
    guide.src = art[state.who]
    guide.alt = names[state.who]
    controls.hidden = !!savedState
  }
  function dropX() {
    const wave = Math.sin(Math.PI * Math.min(1, state.progress) * 1.5)
    return clamp(state.drop + (state.drop < 0.5 ? 1 : -1) * wave * state.sway)
  }
  const clamp = (x: number) => Math.min(0.86, Math.max(0.14, x))
  function render() {
    if (!field.clientHeight) return
    const end = (carrier.offsetTop / field.clientHeight) * 100
    carrier.style.left = state.x * 100 + '%'
    fruit.style.left = dropX() * 100 + '%'
    fruit.style.top = 14 + (end - 17) * state.progress + '%'
    const room = (carrier.offsetWidth / field.clientWidth) * 1.12
    if (state.x < room) carrier.classList.remove('left-pal')
    if (state.x > 1 - room) carrier.classList.add('left-pal')
    fruit.hidden = state.hit || state.score === 5
  }
  function next() {
    if (savedState && state.score === 5) {
      restore()
      return
    }
    state.hit = false
    state.progress = 0
    state.drop = savedState ? 0.74 : (state.drop < 0.5 ? 0.56 : 0.15) + Math.random() * 0.29
    state.delay = savedState ? 300 : 320 - level * 60
    state.who = 1 - state.who
    state.sway = savedState ? 0 : levels[level].sway
    display()
    if (!reduced.matches)
      guide.animate(
        [
          { transform: 'scale(.55) translateY(20%)', opacity: 0 },
          { transform: 'scale(1.08)' },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 320 },
      )
  }
  function catchFruit() {
    state.catches.push(state.who)
    state.hit = true
    state.score++
    state.delay = 680
    display()
    pop(390 + state.score * 80)
    if (!reduced.matches) {
      guide.animate(
        [
          { transform: 'none' },
          { transform: 'translateY(-32%) rotate(10deg)' },
          { transform: 'none' },
        ],
        { duration: 450 },
      )
      basket.animate(
        [{ transform: 'none' }, { transform: 'scale(1.13,.9)' }, { transform: 'none' }],
        { duration: 360 },
      )
      slots[state.score - 1].animate(
        [{ transform: 'scale(.45)' }, { transform: 'scale(1.35)' }, { transform: 'none' }],
        { duration: 440 },
      )
    }
    if (state.score === 5) {
      state.target = 0.5
      state.delay = 1650
      celebrate()
    }
  }
  function advance(dt: number) {
    if (!savedState && arrow && state.score < 5)
      state.target = clamp(state.target + arrow * dt * 0.00085)
    if (savedState && state.progress > 0.32 && !state.hit) state.target = state.drop
    const speed = savedState ? 0.00054 : 0.0017
    state.x +=
      Math.sign(state.target - state.x) * Math.min(Math.abs(state.target - state.x), speed * dt)
    if (state.delay > 0) state.delay -= dt
    else if (state.hit) {
      if (state.score < 5 || savedState) next()
    } else {
      if (state.progress === 0) state.sway = savedState ? 0 : levels[level].sway
      state.progress += dt / (savedState ? 2600 : levels[level].duration)
      if (
        state.progress >= 0.96 &&
        state.progress <= 1.09 &&
        Math.abs(state.x - dropX()) < (basket.offsetWidth / field.clientWidth) * 0.53
      )
        catchFruit()
      else if (state.progress > 1.52) next()
    }
  }
  document.addEventListener('visibilitychange', () => {
    last = performance.now()
  })
  function tick(time: number) {
    if (!running) return
    let elapsed = Math.min(1500, time - last)
    last = time
    while (elapsed > 0) {
      const dt = Math.min(25, elapsed)
      advance(dt)
      elapsed -= dt
    }
    render()
    frame = requestAnimationFrame(tick)
  }
  function steer(e: PointerEvent) {
    if (!running || savedState || state.score === 5) return
    const r = field.getBoundingClientRect()
    state.target = clamp((e.clientX - r.left) / r.width)
  }
  field.onpointerdown = (e) => {
    if (!e.isPrimary) return
    field.setPointerCapture(e.pointerId)
    steer(e)
  }
  field.onpointermove = (e) => {
    if (field.hasPointerCapture(e.pointerId)) steer(e)
  }
  window.addEventListener('keydown', (e) => {
    if (running && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      arrow = e.key === 'ArrowLeft' ? -1 : 1
    }
  })
  window.addEventListener('keyup', (e) => {
    if (e.key.startsWith('Arrow')) arrow = 0
  })
  window.addEventListener('blur', () => (arrow = 0))
  function restore() {
    if (!savedState) return
    state = savedState
    savedState = null
    document.body.classList.remove('demo')
    help.setAttribute('aria-label', 'Show how to play')
    confetti.replaceChildren()
    display()
    render()
  }
  function demo() {
    if (savedState) return restore()
    savedState = state
    state = fresh()
    state.score = 3
    state.catches = [1, 0, 1]
    document.body.classList.add('demo')
    help.setAttribute('aria-label', 'Close tutorial')
    display()
    render()
  }
  function start() {
    running = true
    last = performance.now()
    display()
    render()
    frame = requestAnimationFrame(tick)
  }
  function stop() {
    running = false
    arrow = 0
    cancelAnimationFrame(frame)
    restore()
  }
  function resetGame() {
    restore()
    state = fresh()
    confetti.replaceChildren()
    display()
    render()
    pop(340)
  }
  display()
  return { start, stop, demo, reset: resetGame }
}
