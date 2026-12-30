import type { Game, Pet } from '../../shared/game.ts'
import { pop } from '../../shared/effects.ts'
import { find } from '../../shared/dom.ts'
import { create, jump, tick, finishSpace, type PlatformState, type Direction } from './physics.ts'
import {
  clearRound,
  cheer,
  demoMode,
  petImage,
  starControls,
  stickers,
} from '../../shared/play-tools.ts'
const runnerX = 30,
  maxFrameSeconds = 0.04
export function mount(root: HTMLElement): Game {
  const level = starControls(root, reset)
  const field = find<HTMLButtonElement>('.course', root),
    picker = find('.pick-pet', root)
  const runner = find('.runner', root),
    world = find('.world', root)
  const progress = find('.race-progress', root)
  const track = find('.track', root)
  const directions = root.querySelectorAll<HTMLButtonElement>('[data-direction]')
  const jumpButton = find<HTMLButtonElement>('.jump-arrow', root)
  const held = new Map<string | number, Direction>()
  let state: PlatformState = create(1),
    pet: Pet | null = null,
    backup: { pet: Pet | null; state: PlatformState } | null = null,
    frame: number,
    lastTime: number,
    timeout: number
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
    for (const item of [...state.items, { type: 'flag' as const, x: state.finish, height: 17 }]) {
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
  function loop(time: number) {
    const dt = Math.max(0, Math.min(maxFrameSeconds, (time - lastTime) / 1000))
    lastTime = time
    if (backup && state.blocked) hop()
    tick(state, dt, direction())
    paint()
    if (state.done) {
      cheer(root)
      if (backup) timeout = window.setTimeout(finishDemo, 1600)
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
  function choose(name: Pet) {
    pet = name
    state = create(level())
    render()
    run()
  }
  picker.querySelectorAll('button').forEach(
    (b) =>
      (b.onclick = () => {
        const pet = b.dataset.pet
        if (!backup && (pet === 'cat' || pet === 'dog')) choose(pet)
      }),
  )
  function playing() {
    return document.body.dataset.view === 'platform' && pet && !backup && !state.done
  }
  for (const button of directions) {
    const sign = button.dataset.direction === '1' ? 1 : -1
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
    state.finish = state.items[1].x + finishSpace
    render()
    run()
  }
  return { prepare: reset, reset, stop, demo }
}
