import type { Game } from '../../shared/game.ts'
import { pop, celebrate } from '../../shared/effects.ts'
import { find, help, confetti } from '../../shared/dom.ts'
import { pickSnacks } from './rules.ts'
// A single swipe can clean several little incisors together.
const groups = ['left canine', 'left incisors', 'right incisors', 'right canine']
const targetsPerPet = groups.length * 2
function toothArt(canine: boolean, puppy: boolean) {
  const fang = puppy
    ? 'M5 4 Q24 -1 43 5 Q46 20 32 39 Q26 45 21 40 Q7 27 5 4Z'
    : 'M7 4 Q24 0 40 5 Q40 25 30 46 Q27 51 23 46 Q9 29 7 4Z'
  const incisors = [0, 1, 2]
    .map(
      (i) =>
        '<path transform="translate(' +
        i * 16 +
        ' 0)" d="M0 4 Q8 1 16 4 L15 20 C14 29 3 29 1 20Z"/>',
    )
    .join('')
  return (
    '<svg viewBox="0 0 48 50" preserveAspectRatio="none" aria-hidden="true">' +
    (canine ? '<path d="' + fang + '"/>' : incisors) +
    '<g class="crumbs" stroke="none"><path fill="#df9030" d="M16 11Q18 6 24 9T32 13Q33 19 27 17T20 21Q13 20 16 11Z"/><circle fill="#ad632b" cx="12" cy="13" r="2.7"/><circle fill="#c57529" cx="34" cy="10" r="2"/></g></svg>'
  )
}

export function mount(): Game {
  type Phase = 'snack' | 'oops' | 'clean' | 'yay'
  let snacks: string[] = []
  const stage = find('#brush'),
    tool = find('#scrubber')
  const pals = [...stage.querySelectorAll('.pal')],
    teeth: HTMLButtonElement[] = []
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let phase: Phase = 'snack',
    cleaned = new Set<number>(),
    session = 0,
    preview: { phase: Phase; cleaned: Set<number> } | null = null,
    drag: { id: number; x: number; y: number } | null = null,
    active = false
  const later = (ms: number, fn: () => void) => {
    const id = session
    window.setTimeout(() => {
      if (id === session && active) fn()
    }, ms)
  }
  const animate = (el: Element, frames: Keyframe[], ms: number) => {
    if (!reduced.matches) el.animate(frames, { duration: ms, easing: 'ease-in-out' })
  }
  pals.forEach((pal, p) => {
    pal.insertAdjacentHTML(
      'beforeend',
      `
   <svg class="brows" viewBox="0 0 150 30"><path d="M5 23Q22 24 36 7M114 7Q129 24 145 23"/></svg>
   <svg class="mood" viewBox="0 0 100 60"><path/></svg>
   <img class="snack" alt="">
   <div class="teeth"></div>`,
    )
    for (let i = 0; i < targetsPerPet; i++) {
      const tooth = document.createElement('button')
      const id = teeth.length
      const group = i % groups.length
      const jaw = i < groups.length ? 'upper' : 'lower'
      const canine = group === 0 || group === groups.length - 1
      tooth.className = jaw + (canine ? ' canine' : ' incisors')
      tooth.setAttribute('aria-label', [p ? 'Puppy' : 'Kitten', jaw, groups[group]].join(' '))
      tooth.innerHTML = toothArt(canine, pal.classList.contains('pup'))
      tooth.onclick = (e) => {
        if (!e.detail && !preview && phase === 'clean') polish(id)
      }
      teeth.push(tooth)
      find('.teeth', pal).append(tooth)
    }
  })
  function draw() {
    stage.dataset.phase = phase
    for (const pal of pals) {
      find<SVGPathElement>('.mood path', pal).setAttribute(
        'd',
        phase === 'oops'
          ? 'M14 39 Q49 1 86 39 Q50 18 14 39Z'
          : 'M16 9 Q50 20 84 9 C79 65 21 65 16 9Z',
      )
    }
    teeth.forEach((t, i) => {
      const done = cleaned.has(i)
      t.classList.toggle('shiny', done)
      t.setAttribute('aria-pressed', String(done))
      t.tabIndex = done || preview ? -1 : 0
    })
    pals.forEach((pal, i) => {
      const start = i * targetsPerPet
      pal.classList.toggle(
        'happy',
        teeth.slice(start, start + targetsPerPet).every((_, j) => cleaned.has(start + j)),
      )
    })
  }
  function position(x: number, y: number) {
    tool.style.left = x + 'px'
    tool.style.top = y + 'px'
    tool.classList.toggle('flip', x > innerWidth * 0.62)
  }
  function center(i: number) {
    const r = teeth[i].getBoundingClientRect()
    return [r.left + r.width / 2, r.top + r.height / 2]
  }
  function hint() {
    if (phase !== 'clean' || !active) return
    const n = teeth.findIndex((_, i) => !cleaned.has(i))
    if (n < 0) return
    const [x] = center(n)
    const mouth = teeth[n].parentElement!.getBoundingClientRect()
    position(x, mouth.bottom + mouth.height * 0.18)
    animate(
      tool,
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-24%) rotate(-9deg)' },
        { transform: 'translateY(0)' },
      ],
      670,
    )
  }
  function sparkle(x: number, y: number) {
    if (reduced.matches) return
    for (let n = 0; n < 8; n++) {
      const bubble = document.createElement('span')
      bubble.className = 'foam'
      const size = 7 + Math.random() * 18
      Object.assign(bubble.style, {
        left: x + 'px',
        top: y + 'px',
        width: size + 'px',
        height: size + 'px',
      })
      stage.append(bubble)
      const dx = Math.random() * 110 - 55,
        dy = 30 + Math.random() * 80
      bubble
        .animate(
          [
            { transform: 'scale(.2)' },
            { transform: 'translate(' + dx / 2 + 'px,-' + dy / 2 + 'px)', opacity: 1 },
            { transform: 'translate(' + dx + 'px,-' + dy + 'px) scale(.4)', opacity: 0 },
          ],
          { duration: 580 },
        )
        .finished.then(
          () => bubble.remove(),
          () => bubble.remove(),
        )
    }
  }
  function polish(i: number) {
    if (phase !== 'clean' || cleaned.has(i)) return
    const [x, y] = center(i)
    cleaned.add(i)
    draw()
    sparkle(x, y)
    pop(400 + (i % groups.length) * 75)
    if (!drag) {
      position(x, y)
      animate(
        tool,
        [{ transform: 'translateX(-8%)' }, { transform: 'translateX(6%)' }, { transform: 'none' }],
        250,
      )
    }
    const who = Math.floor(i / targetsPerPet)
    if (pals[who].classList.contains('happy'))
      animate(
        pals[who],
        [
          { transform: 'none' },
          { transform: 'translateY(-4%) rotate(-3deg)' },
          { transform: 'none' },
        ],
        470,
      )
    if (cleaned.size === teeth.length) {
      phase = 'yay'
      drag = null
      draw()
      celebrate()
      later(240, () => pop(660))
      later(480, () => pop(880))
      if (preview) later(1800, restore)
    }
  }
  function begin() {
    if (!active) return
    session++
    drag = null
    phase = 'snack'
    snacks = pickSnacks(snacks)
    cleaned = new Set<number>()
    stage.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    confetti.replaceChildren()
    draw()
    pals.forEach((pal, p) => {
      const food = find<HTMLImageElement>('.snack', pal)
      food.src = snacks[p]
      animate(
        food,
        [
          { transform: 'translateY(83%) rotate(-15deg)' },
          { transform: 'none', offset: 0.32 },
          { transform: 'scale(.67)', offset: 0.54 },
          { transform: 'scale(.36)', offset: 0.77 },
          { transform: 'scale(0)' },
        ],
        1900,
      )
      later(420 + p * 110, () =>
        animate(
          find<SVGSVGElement>('.mood', pal),
          Array.from({ length: 7 }, (_, j) => ({
            transform: 'scaleY(' + (j % 2 ? 0.13 : 1) + ')',
          })),
          1320,
        ),
      )
    })
    for (const ms of [560, 1010, 1460]) later(ms, () => pop(270))
    later(1900, () => {
      phase = 'oops'
      draw()
      pals.forEach((el, p) =>
        animate(
          el,
          [
            { transform: 'none' },
            { transform: 'rotate(' + (p ? 5 : -5) + 'deg) translateY(3%)' },
            { transform: 'none' },
          ],
          1050,
        ),
      )
      pop(175)
    })
    later(3100, () => {
      phase = 'clean'
      draw()
      hint()
      if (preview) teeth.forEach((_, i) => later(550 + 245 * i, () => polish(i)))
    })
  }
  function restore() {
    if (!preview) return
    session++
    cleaned = preview.cleaned
    phase = preview.phase
    preview = null
    document.body.classList.remove('demo')
    help.setAttribute('aria-label', 'Show how to play')
    confetti.replaceChildren()
    stage.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    draw()
    hint()
  }
  function demo() {
    if (preview) return restore()
    preview = { phase: phase === 'yay' ? 'yay' : 'clean', cleaned }
    document.body.classList.add('demo')
    help.setAttribute('aria-label', 'Close tutorial')
    begin()
  }
  function scrub(e: PointerEvent) {
    if (!drag) return
    const x = e.clientX,
      y = e.clientY
    const steps = Math.ceil(Math.hypot(x - drag.x, y - drag.y) / 12) || 1
    teeth.forEach((t, i) => {
      if (!drag || phase !== 'clean') return
      const r = t.getBoundingClientRect()
      for (let n = 1; n <= steps; n++) {
        const px = drag.x + ((x - drag.x) * n) / steps,
          py = drag.y + ((y - drag.y) * n) / steps
        if (px >= r.left - 2 && px <= r.right + 2 && py >= r.top - 8 && py <= r.bottom + 8) {
          polish(i)
          break
        }
      }
    })
    if (phase === 'clean') {
      drag = { id: e.pointerId, x, y }
      position(x, y)
    }
  }
  stage.onpointerdown = (e) => {
    if (!active || !e.isPrimary || preview || phase !== 'clean') return
    stage.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    scrub(e)
  }
  stage.onpointermove = (e) => {
    if (drag?.id === e.pointerId) scrub(e)
  }
  stage.onlostpointercapture = () => {
    drag = null
    later(360, () => {
      if (!drag) hint()
    })
  }
  window.addEventListener('resize', () => {
    if (active && !drag) hint()
  })
  return {
    start() {
      active = true
      if (phase === 'snack' || phase === 'oops') begin()
      else hint()
    },
    stop() {
      active = false
      session++
      drag = null
      restore()
    },
    reset() {
      restore()
      begin()
    },
    demo,
  }
}
