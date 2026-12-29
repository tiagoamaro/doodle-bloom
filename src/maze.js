const sizes = [3, 4, 5, 6, 7]
const reward = { cat: 'fish', dog: 'bone' }

// Randomized Prim tree. Each new tile has one parent, so no island or shortcut is possible.
export function create(level, random = Math.random) {
  const n = sizes[level - 1]
  const pet = random() < 0.5 ? 'cat' : 'dog'
  const links = Array.from({ length: n * n }, () => [])
  const parent = new Map([[0, null]])
  const frontier = []
  function expand(i) {
    const x = i % n
    const neighbors = [i - n, i + n]
    if (x > 0) neighbors.push(i - 1)
    if (x < n - 1) neighbors.push(i + 1)
    for (const j of neighbors) if (links[j] && !parent.has(j)) frontier.push([i, j])
  }
  expand(0)
  while (frontier.length) {
    const [[a, b]] = frontier.splice(Math.floor(random() * frontier.length), 1)
    if (parent.has(b)) continue
    links[a].push(b)
    links[b].push(a)
    parent.set(b, a)
    expand(b)
  }
  const goal = n * n - 1,
    route = []
  for (let i = goal; i !== null; i = parent.get(i)) route.unshift(i)
  return { n, links, pet, food: reward[pet], goal, route, trail: [0] }
}

export function move(board, next) {
  const { links, goal, trail } = board
  const current = trail.at(-1)
  if (current === goal || !links[current].includes(next)) return false
  if (next === trail.at(-2)) trail.pop()
  else trail.push(next)
  return true
}

import { clearRound, cheer, starControls, demoMode, petImage, stickers } from './play-tools.js'

const pathColors = ['#ffb077', '#87cbed', '#9fde9a', '#c9aff4', '#ff9daa']
const center = (i, n) => [(i % n) + 0.5, Math.floor(i / n) + 0.5]
export function mount(root) {
  const field = root.querySelector('.paths')
  const level = starControls(root, reset)
  let board, backup, timer
  function render() {
    const { links, n, pet, food, goal } = board
    const roads = []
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
    field.style.setProperty('--cells', n)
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
      b.dataset.cell = i
      if (i === goal) b.innerHTML = stickers(food)
      field.append(b)
    })
    field.insertAdjacentHTML('beforeend', '<div class="walker">' + petImage(pet) + '</div>')
    paint()
  }
  function paint() {
    const { n, trail, goal, links } = board
    const here = trail.at(-1),
      [x, y] = center(here, n)
    const walker = field.querySelector('.walker')
    walker.style.left = (x / n) * 100 + '%'
    walker.style.top = (y / n) * 100 + '%'
    field
      .querySelector('polyline')
      .setAttribute('points', trail.map((i) => center(i, n).join(',')).join(' '))
    field.querySelectorAll('button').forEach((b, i) => {
      const available = here !== goal && links[here].includes(i)
      b.classList.toggle('near', available)
      b.tabIndex = available ? 0 : -1
      b.setAttribute('aria-disabled', !available)
    })
  }
  function step(i, automatic = false) {
    if ((backup && !automatic) || !move(board, i)) return
    paint()
    if (i === board.goal) cheer(root)
    else pop(340 + board.trail.length * 15)
  }
  // Use the same legal edges for touch, mouse, keyboard and the demo.
  function steer(e) {
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]')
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
      step(board.trail.at(-1) + offset)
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
    root.classList.toggle('complete', board.trail.at(-1) === board.goal)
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
      step(route.shift(), true)
      timer = setTimeout(route.length ? advance : stop, route.length ? 650 : 1600)
    }
    timer = setTimeout(advance, 900)
  }
  return { prepare: reset, reset, stop, demo }
}
