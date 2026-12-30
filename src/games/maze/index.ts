import type { Game } from '../../shared/game.ts'
import { pop } from '../../shared/effects.ts'
import { find } from '../../shared/dom.ts'
import { create, move, type Board } from './rules.ts'
import {
  clearRound,
  cheer,
  starControls,
  demoMode,
  petImage,
  stickers,
} from '../../shared/play-tools.ts'

const pathColors = ['#ffb077', '#87cbed', '#9fde9a', '#c9aff4', '#ff9daa']
const center = (i: number, n: number) => [(i % n) + 0.5, Math.floor(i / n) + 0.5]
export function mount(root: HTMLElement): Game {
  const field = find('.paths', root)
  const level = starControls(root, reset)
  let board: Board,
    backup: Board | null = null,
    timer: number
  function render() {
    const { links, n, pet, food, goal } = board
    const roads: string[] = []
    links.forEach((neighbors, i) => {
      for (const j of neighbors)
        if (i < j) {
          const [x, y] = center(i, n),
            [u, v] = center(j, n)
          roads.push(
            '<path stroke="' +
              pathColors[(i + j) % pathColors.length] +
              '" d="M' +
              x +
              ' ' +
              y +
              ' L' +
              u +
              ' ' +
              v +
              '"/>',
          )
        }
    })
    field.style.setProperty('--cells', String(n))
    field.innerHTML =
      '<svg viewBox="0 0 ' +
      n +
      ' ' +
      n +
      '"><g stroke-width=".39" stroke-linecap="round">' +
      roads.join('') +
      '</g><polyline stroke="#734935" stroke-width=".075" stroke-dasharray=".07 .16"/></svg>'
    links.forEach((_, i) => {
      const b = document.createElement('button')
      b.setAttribute('aria-label', 'Step ' + (i + 1))
      b.onclick = () => step(i)
      b.dataset.cell = String(i)
      if (i === goal) b.innerHTML = stickers(food)
      field.append(b)
    })
    field.insertAdjacentHTML('beforeend', '<div class="walker">' + petImage(pet) + '</div>')
    paint()
  }
  function paint() {
    const { n, trail, goal, links } = board
    const here = trail.at(-1)!,
      [x, y] = center(here, n)
    const walker = find('.walker', field)
    walker.style.left = (x / n) * 100 + '%'
    walker.style.top = (y / n) * 100 + '%'
    find<SVGPolylineElement>('polyline', field).setAttribute(
      'points',
      trail.map((i) => center(i, n).join(',')).join(' '),
    )
    field.querySelectorAll('button').forEach((b, i) => {
      const available = here !== goal && links[here].includes(i)
      b.classList.toggle('near', available)
      b.tabIndex = available ? 0 : -1
      b.setAttribute('aria-disabled', String(!available))
    })
  }
  function step(i: number, automatic = false) {
    if ((backup && !automatic) || !move(board, i)) return
    paint()
    if (i === board.goal) cheer(root)
    else pop(340 + board.trail.length * 15)
  }
  // Use the same legal edges for touch, mouse, keyboard and the demo.
  function steer(e: PointerEvent) {
    const b = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLButtonElement>('[data-cell]')
    if (b && field.contains(b)) step(Number(b.dataset.cell))
  }
  field.onpointerdown = (e) => {
    if (!e.isPrimary) return
    field.setPointerCapture(e.pointerId)
    steer(e)
  }
  field.onpointermove = (e) => {
    if (field.hasPointerCapture(e.pointerId)) steer(e)
  }
  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.view !== 'maze' || !board) return
    const offset = { ArrowUp: -board.n, ArrowDown: board.n, ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (offset) {
      e.preventDefault()
      step(board.trail.at(-1)! + offset)
    }
  })
  function reset() {
    stop()
    clearRound(root)
    board = create(level())
    render()
  }
  function stop() {
    clearTimeout(timer)
    if (!backup) return
    board = backup
    backup = null
    demoMode(false)
    clearRound(root)
    render()
    root.classList.toggle('complete', board.trail.at(-1)! === board.goal)
  }
  function demo() {
    if (backup) return stop()
    backup = board
    demoMode(true)
    clearRound(root)
    board = create(1)
    render()
    const route = board.route.slice(1)
    function advance() {
      step(route.shift()!, true)
      timer = window.setTimeout(route.length ? advance : stop, route.length ? 650 : 1600)
    }
    timer = window.setTimeout(advance, 900)
  }
  return { prepare: reset, reset, stop, demo }
}
