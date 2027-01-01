import { find } from '../../shared/dom.ts'
import { pop } from '../../shared/effects.ts'
import type { Game } from '../../shared/game.ts'
import { inks, mix, paints, type Paint, type Ink } from './rules.ts'

type Point = { x: number; y: number }
type Recipe = { first?: Paint; second?: Paint; color: Ink }
const fresh: Recipe = { color: 'red' }
export function mount(root: HTMLElement): Game {
  const canvas = find<HTMLCanvasElement>('canvas', root)
  const pen = canvas.getContext('2d')!
  const { width, height } = canvas
  const recipe = find('.recipe', root)
  const artists = root.querySelectorAll<HTMLButtonElement>('.artist')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const fingers = new Map<number, Point>()
  let current = fresh,
    stamps = 0,
    timer = 0
  let saved: { picture: ImageData; recipe: Recipe; spots: string[] } | undefined
  const pots = paints.map((paint, i) => {
    const pot = document.createElement('button')
    pot.setAttribute('aria-label', paint + ' paint')
    pot.style.setProperty('--paint', inks[paint])
    pot.onclick = () => {
      stop()
      choose(i)
    }
    find('.paints', root).append(pot)
    return pot
  })
  function show(next: Recipe) {
    current = next
    const { first, second, color } = next
    recipe.setAttribute('aria-label', second ? first + ' and ' + second + ' make ' + color : color)
    recipe.querySelectorAll('i').forEach((dot, i) => {
      const shade = [first, second, color][i]
      dot.style.backgroundColor = shade ? inks[shade] : 'transparent'
      dot.classList.toggle('empty', !shade)
    })
    pots.forEach((p, i) =>
      p.setAttribute('aria-pressed', String(first === paints[i] || second === paints[i])),
    )
  }
  function giggle(index: number, color: Ink) {
    const pet = artists[index]
    const spot = find('i', pet)
    spot.style.backgroundColor = inks[color]
    if (reduced.matches) return
    pet.getAnimations().forEach((a) => a.cancel())
    pet.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.1,.86)' },
        { transform: 'translateY(-15%) rotate(' + (index ? 12 : -12) + 'deg)' },
        { transform: 'rotate(' + (index ? -8 : 8) + 'deg)' },
        { transform: 'none' },
      ],
      { duration: 620 },
    )
    spot.animate(
      [{ transform: 'scale(0)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }],
      { duration: 400 },
    )
  }
  function choose(i: number) {
    const paint = paints[i]
    if (!reduced.matches) {
      const from = pots[i].getBoundingClientRect()
      const to = find('.recipe i:last-child', root).getBoundingClientRect()
      const drop = document.createElement('span')
      drop.className = 'flying-paint'
      drop.style.background = inks[paint]
      root.append(drop)
      const x = from.left + from.width / 2,
        y = from.top
      const end = to.left + to.width / 2
      drop.animate(
        [
          { left: x + 'px', top: y + 'px', scale: '0.3' },
          {
            left: (x + end) / 2 + (i % 2 ? 55 : -55) + 'px',
            top: (y + to.top) * 0.45 + 'px',
            scale: '1.4',
          },
          { left: end + 'px', top: to.top + to.height / 2 + 'px', scale: '0.4' },
        ],
        { duration: 410, easing: 'ease-out' },
      ).onfinish = () => drop.remove()
    }
    if (current.first && !current.second) {
      const color = mix(current.first, paint)
      show({ first: current.first, second: paint, color })
      giggle(1, color)
      if (!reduced.matches)
        find('.recipe i:last-child', root).animate(
          [
            { transform: 'scale(.1) rotate(-120deg)' },
            { transform: 'scale(1.45)' },
            { transform: 'none' },
          ],
          { duration: 540 },
        )
      pop(710)
    } else {
      show({ first: paint, color: paint })
      giggle(0, paint)
      pop(320 + i * 60)
    }
  }
  const brushRadius = 27
  function stroke(a: Point | undefined, b: Point) {
    pen.beginPath()
    if (!a) {
      pen.fillStyle = inks[current.color]
      pen.arc(b.x, b.y, brushRadius, 0, 2 * Math.PI)
      pen.fill()
      return
    }
    pen.lineWidth = brushRadius * 2
    pen.lineCap = 'round'
    pen.strokeStyle = inks[current.color]
    pen.moveTo(a.x, a.y)
    pen.lineTo(b.x, b.y)
    pen.stroke()
  }
  function draw(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    const point = {
      x: ((e.clientX - r.left) * width) / r.width,
      y: ((e.clientY - r.top) * height) / r.height,
    }
    stroke(fingers.get(e.pointerId), point)
    fingers.set(e.pointerId, point)
  }
  canvas.onpointerdown = (e) => {
    if (saved) stop()
    canvas.setPointerCapture(e.pointerId)
    draw(e)
  }
  canvas.onpointermove = (e) => {
    if (fingers.has(e.pointerId)) draw(e)
  }
  canvas.onlostpointercapture = (e) => fingers.delete(e.pointerId)
  function paw(x: number, y: number, index: number) {
    pen.save()
    pen.translate(x, y)
    pen.rotate(index ? 0.32 : -0.32)
    pen.fillStyle = inks[current.color]
    for (const [dx, dy, r] of [
      [0, 32, 66],
      [-95, -26, 26],
      [-38, -78, 30],
      [38, -78, 30],
      [95, -26, 26],
    ]) {
      pen.beginPath()
      pen.arc(dx, dy, r, 0, 2 * Math.PI)
      pen.fill()
    }
    pen.restore()
    giggle(index, current.color)
    pop(index ? 490 : 390)
  }
  artists.forEach(
    (pet, i) =>
      (pet.onclick = () => {
        stop()
        const columns = 4,
          rows = 3
        paw(
          (((stamps % columns) + 0.5) * width) / columns,
          (((Math.floor(stamps / columns) % rows) + 0.5) * height) / rows,
          i,
        )
        stamps++
      }),
  )
  function stop() {
    fingers.clear()
    root.querySelectorAll('.flying-paint').forEach((drop) => drop.remove())
    if (!saved) return
    clearTimeout(timer)
    pen.putImageData(saved.picture, 0, 0)
    show(saved.recipe)
    artists.forEach((pet, i) => (find('i', pet).style.backgroundColor = saved!.spots[i]))
    saved = undefined
    document.body.classList.remove('demo')
  }
  function demo() {
    if (saved) return stop()
    saved = {
      picture: pen.getImageData(0, 0, width, height),
      recipe: current,
      spots: Array.from(artists, (pet) => find('i', pet).style.backgroundColor),
    }
    document.body.classList.add('demo')
    pen.clearRect(0, 0, width, height)
    show(fresh)
    const actions = [
      () => choose(1),
      () => choose(2),
      () => paw(600, 420, 1),
      () => choose(0),
      () => choose(2),
      () => paw(270, 300, 0),
      stop,
    ]
    let step = 0
    function next() {
      actions[step++]()
      if (step < actions.length) timer = window.setTimeout(next, 800)
    }
    next()
  }
  function reset() {
    stop()
    stamps = 0
    show(fresh)
    pen.clearRect(0, 0, width, height)
    artists.forEach((p) => find('i', p).style.removeProperty('background-color'))
  }
  reset()
  return { demo, reset, stop }
}
