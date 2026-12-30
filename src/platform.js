// Coordinates use hundredths of the track width and seconds.
export const course = [
  { speed: 18, count: 3, types: ['log'] },
  { speed: 22, count: 4, types: ['log', 'rock'] },
  { speed: 26, count: 5, types: ['step', 'mushroom', 'log'] },
  { speed: 31, count: 6, types: ['step', 'rock', 'mushroom', 'log'] },
  { speed: 37, count: 7, types: ['rock', 'step', 'mushroom', 'log'] },
]
const clearance = { rock: 7, log: 5, mushroom: 9, step: 8 }
const contact = 7,
  cloudContact = 10,
  firstObstacle = 48,
  finishSpace = 32
const gravity = 120,
  launchSpeed = 70,
  accelerationTime = 0.45
export function create(level, random = Math.random) {
  const { speed, count, types } = course[level - 1]
  const items = []
  let x = firstObstacle
  for (let i = 0; i < count; i++) {
    const type = types[i % types.length]
    items.push({ x, type, height: clearance[type] })
    if (i === count - 1) break
    // Leave landing room before a low ceiling and space to jump again after it.
    const overhead = i % 2 === 0
    const gap = speed * (1.25 + random() * 0.5) + (overhead ? 42 : 14)
    if (overhead) items.push({ x: x + gap * 0.55, type: 'cloud', bottom: 19, height: 9 })
    x += gap
  }
  return {
    items,
    speed,
    finish: x + finishSpace,
    x: 0,
    y: 0,
    height: 14,
    vx: 0,
    vy: 0,
    grounded: true,
    blocked: false,
    done: false,
  }
}
export function jump(s) {
  if (s.done || !s.grounded) return false
  s.grounded = false
  s.blocked = false
  // Keep the pet in view even when jumping from a high step.
  s.vy = Math.sqrt(launchSpeed ** 2 - 2 * gravity * s.y)
  return true
}
export function tick(s, dt, direction = 0) {
  if (s.done) return
  if (!direction) s.vx = 0
  else {
    const initial = Math.sign(s.vx) === direction ? Math.abs(s.vx) : s.speed * 0.5
    s.vx = direction * Math.min(s.speed, initial + (s.speed * dt) / accelerationTime)
  }
  const nextX = Math.max(0, Math.min(s.finish, s.x + s.vx * dt))
  s.vy -= gravity * dt
  let nextY = s.y + s.vy * dt
  s.blocked = false
  let floor = 0
  for (const item of s.items) {
    const cloud = item.type === 'cloud'
    const radius = cloud ? cloudContact : contact
    if (Math.abs(nextX - item.x) >= radius) continue
    if (cloud) {
      const ceiling = item.bottom - s.height
      if (s.y > ceiling) {
        // Hold at the edge until the pet descends, without losing progress.
        s.vx = 0
        continue
      }
      if (nextY > ceiling) {
        nextY = ceiling
        s.vy = 0
      }
    } else if (s.y >= item.height || nextY >= item.height) {
      floor = item.height
    } else {
      s.vx = 0
      s.blocked = true
    }
  }
  if (s.vx) s.x = nextX
  if (s.x === 0 && s.vx < 0) s.vx = 0
  s.y = Math.max(floor, nextY)
  s.grounded = s.y === floor && s.vy <= 0
  if (s.grounded) s.vy = 0
  else s.blocked = false
  s.done = s.x === s.finish && s.grounded
}

import { clearRound, cheer, demoMode, petImage, starControls, stickers } from './play-tools.js'
const runnerX = 30,
  maxFrameSeconds = 0.04
export function mount(root) {
  const level = starControls(root, reset)
  const field = root.querySelector('.course'),
    picker = root.querySelector('.pick-pet')
  const runner = root.querySelector('.runner'),
    world = root.querySelector('.world')
  const progress = root.querySelector('.race-progress')
  const track = root.querySelector('.track')
  const directions = root.querySelectorAll('[data-direction]')
  const jumpButton = root.querySelector('.jump-arrow')
  const held = new Map()
  let state, pet, backup, frame, lastTime, timeout
  function release() {
    held.clear()
    if (state) state.vx = 0
  }
  function direction() {
    if (backup) return 1
    return [...held.values()].at(-1) ?? 0
  }
  function render() {
    picker.hidden = !!pet
    track.hidden = !pet
    if (!pet) return
    runner.innerHTML = petImage(pet)
    runner.classList.remove('backward')
    world.replaceChildren()
    for (const item of [...state.items, { type: 'flag', x: state.finish, height: 17 }]) {
      const obj = document.createElement('span')
      obj.className = 'hurdle ' + item.type
      obj.style.left = runnerX + item.x + '%'
      obj.style.height = item.height + 'cqw'
      if (item.type === 'cloud') {
        obj.style.bottom = 9 + item.bottom + 'cqw'
        obj.innerHTML = '<img draggable="false" alt="Walk underneath" src="art/cloud.svg">'
      } else if (item.type !== 'step') obj.innerHTML = stickers(item.type)
      world.append(obj)
    }
    paint()
  }
  function paint() {
    world.style.transform = 'translateX(' + -state.x + '%)'
    runner.style.bottom = 9 + state.y + 'cqw'
    field.classList.toggle('waiting', state.blocked)
    field.classList.toggle('airborne', !state.grounded)
    field.classList.toggle('walking', !!state.vx && !state.done)
    field.style.setProperty('--scroll', -state.x + 'cqw')
    const input = state.done ? 0 : direction()
    if (input) runner.classList.toggle('backward', input < 0)
    for (const button of directions)
      button.classList.toggle('pressed', Number(button.dataset.direction) === input)
    jumpButton.classList.toggle('pressed', state.vy > 0)
    jumpButton.classList.toggle('hint', state.blocked)
    progress.style.width = Math.min(100, (state.x / state.finish) * 100) + '%'
  }
  function hop() {
    if (!pet || !jump(state)) return
    pop(510)
    paint()
  }
  function loop(time) {
    const dt = Math.max(0, Math.min(maxFrameSeconds, (time - lastTime) / 1000))
    lastTime = time
    if (backup && state.blocked) hop()
    tick(state, dt, direction())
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
    release()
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
  function playing() {
    return document.body.dataset.view === 'platform' && pet && !backup && !state.done
  }
  for (const button of directions) {
    const sign = Number(button.dataset.direction)
    button.onpointerdown = (e) => {
      if (!playing() || e.button !== 0) return
      button.setPointerCapture(e.pointerId)
      held.set(e.pointerId, sign)
    }
    button.onpointerup =
      button.onpointercancel =
      button.onlostpointercapture =
        (e) => held.delete(e.pointerId)
    button.onkeydown = (e) => {
      if (playing() && (e.key === 'Enter' || (e.code === 'Space' && !held.size))) {
        e.preventDefault()
        if (!e.repeat) held.set(e.code, sign)
      }
    }
    button.onblur = () => {
      held.delete('Enter')
      held.delete('Space')
    }
  }
  for (const button of [field, jumpButton]) {
    button.onpointerdown = (e) => {
      if (playing() && e.button === 0) hop()
    }
    button.onclick = (e) => {
      if (playing() && !e.detail) hop()
    }
  }
  document.addEventListener('keydown', (e) => {
    if (!playing() || e.defaultPrevented) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (!e.repeat) held.set(e.code, e.key === 'ArrowLeft' ? -1 : 1)
    } else if (
      e.key === 'ArrowUp' ||
      (e.code === 'Space' && (e.target === document.body || held.size))
    ) {
      e.preventDefault()
      if (!e.repeat) hop()
    }
  })
  document.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', release)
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
    state.items = state.items.slice(0, 2)
    state.finish = state.items.at(-1).x + finishSpace
    render()
    run()
  }
  return { prepare: reset, reset, stop, demo }
}
