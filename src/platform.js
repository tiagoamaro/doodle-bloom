// Coordinates use hundredths of the track width and seconds.
export const course = [
  { speed: 18, count: 3, types: ['log'] },
  { speed: 22, count: 4, types: ['log', 'rock'] },
  { speed: 26, count: 5, types: ['step', 'mushroom', 'log'] },
  { speed: 31, count: 6, types: ['step', 'rock', 'mushroom', 'log'] },
  { speed: 37, count: 7, types: ['rock', 'step', 'mushroom', 'log'] },
]
const clearance = { rock: 7, log: 5, mushroom: 9, step: 8 }
const jumpTime = 1.2,
  peak = 21,
  contact = 6,
  firstObstacle = 55,
  finishSpace = 32
export function create(level, random = Math.random) {
  const { speed, count, types } = course[level - 1]
  let x = firstObstacle
  const items = Array.from({ length: count }, (_, i) => {
    const type = types[i % types.length]
    const item = { x, type, height: clearance[type] }
    x += speed * (jumpTime + 0.3 + random() * 0.7) + 12
    return item
  })
  return {
    items,
    speed,
    finish: items.at(-1).x + finishSpace,
    x: 0,
    y: 0,
    air: 0,
    blocked: false,
    done: false,
  }
}
export function jump(s) {
  if (s.done || s.air > 0) return false
  s.blocked = false
  s.air = jumpTime
  return true
}
export function tick(s, dt) {
  if (s.done || s.blocked) return
  s.x += dt * s.speed
  s.air = Math.max(0, s.air - dt)
  const t = s.air / jumpTime
  s.y = 4 * peak * t * (1 - t)
  const hit = s.items.find((o) => Math.abs(o.x - s.x) < contact && s.y < o.height)
  if (hit) {
    // Give a child a safe place to try the same jump again.
    s.x = hit.x - (s.speed * jumpTime) / 2
    s.air = s.y = 0
    s.blocked = true
  }
  s.done = s.x >= s.finish
}

import { clearRound, cheer, demoMode, petImage, starControls, stickers } from './play-tools.js'
const runnerX = 17,
  maxFrameSeconds = 0.04
export function mount(root) {
  const level = starControls(root, reset)
  const field = root.querySelector('.course'),
    picker = root.querySelector('.pick-pet')
  const runner = root.querySelector('.runner'),
    world = root.querySelector('.world')
  const progress = root.querySelector('.race-progress')
  let state, pet, backup, frame, lastTime, timeout
  function render() {
    picker.hidden = !!pet
    field.hidden = !pet
    if (!pet) return
    runner.innerHTML = petImage(pet)
    world.replaceChildren()
    for (const item of [...state.items, { type: 'flag', x: state.finish, height: 17 }]) {
      const obj = document.createElement('span')
      obj.className = 'hurdle ' + item.type
      obj.style.left = runnerX + item.x + '%'
      obj.style.height = item.height + 'cqw'
      if (item.type !== 'step') obj.innerHTML = stickers(item.type)
      world.append(obj)
    }
    paint()
  }
  function paint() {
    world.style.transform = 'translateX(' + -state.x + '%)'
    runner.style.bottom = 9 + state.y + 'cqw'
    field.classList.toggle('waiting', state.blocked)
    field.classList.toggle('airborne', state.air > 0)
    progress.style.width = Math.min(100, (state.x / state.finish) * 100) + '%'
  }
  function hop() {
    if (!pet || !jump(state)) return
    pop(510)
    paint()
  }
  function loop(time) {
    const dt = Math.min(maxFrameSeconds, (time - lastTime) / 1000)
    lastTime = time
    if (backup && state.blocked) hop()
    tick(state, dt)
    paint()
    if (state.done) {
      cheer(root)
      if (backup) timeout = setTimeout(finishDemo, 1600)
    } else frame = requestAnimationFrame(loop)
  }
  function run() {
    if (!pet || state.done) return
    lastTime = performance.now()
    frame = requestAnimationFrame(loop)
  }
  function pause() {
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
  }
  function choose(name) {
    pet = name
    state = create(level())
    render()
    run()
  }
  picker.querySelectorAll('button').forEach(
    (b) =>
      (b.onclick = () => {
        if (!backup) choose(b.dataset.pet)
      }),
  )
  field.onpointerdown = (e) => {
    if (e.isPrimary && !backup) hop()
  }
  field.onclick = (e) => {
    if (!e.detail && !backup) hop()
  }
  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.view !== 'platform' || !pet || backup || e.repeat) return
    if (e.key === 'ArrowUp' || (e.code === 'Space' && e.target === document.body)) {
      e.preventDefault()
      hop()
    }
  })
  function reset() {
    pause()
    backup = null
    demoMode(false)
    clearRound(root)
    pet = null
    state = null
    render()
  }
  function stop() {
    pause()
    if (backup) {
      ;({ pet, state } = backup)
      backup = null
      demoMode(false)
      clearRound(root)
      render()
      root.classList.toggle('complete', !!state?.done)
    }
  }
  function finishDemo() {
    stop()
    run()
  }
  function demo() {
    if (backup) return finishDemo()
    pause()
    backup = { pet, state }
    clearRound(root)
    demoMode(true)
    pet = pet || 'dog'
    state = create(1)
    state.items = state.items.slice(0, 1)
    state.finish = state.items[0].x + finishSpace
    render()
    run()
  }
  return { prepare: reset, reset, stop, demo }
}
