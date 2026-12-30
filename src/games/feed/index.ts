import type { Game } from '../../shared/game.ts'
import { pop } from '../../shared/effects.ts'
import { find } from '../../shared/dom.ts'
import { create, feed, type Round } from './rules.ts'
import { clearRound, cheer, demoMode, stickers } from '../../shared/play-tools.ts'

export function mount(root: HTMLElement): Game {
  const tray = find('.tray', root),
    guest = find('.guest', root)
  const line = find('.queue', root),
    wish = find('.wish', root)
  let state: Round,
    backup: Round | null = null,
    busy = false,
    timer: number,
    drag: { b: HTMLButtonElement; id: number; x: number; y: number } | null = null
  function render() {
    busy = false
    line.innerHTML = state.meals
      .map(
        (m, i) =>
          '<span class="' +
          (i < state.index ? 'fed' : '') +
          '">' +
          stickers(m.portrait) +
          '</span>',
      )
      .join('')
    if (state.done) {
      cheer(root)
      return
    }
    guest.classList.remove('yum')
    const meal = state.meals[state.index]
    guest.innerHTML = stickers(meal.portrait)
    wish.innerHTML = stickers(meal.food)
    tray.innerHTML = meal.choices
      .map((food) => '<button data-food="' + food + '">' + stickers(food) + '</button>')
      .join('')
  }
  function offer(button: HTMLButtonElement) {
    if (busy || state.done) return
    const choice = state.meals[state.index].choices.find((food) => food === button.dataset.food)
    if (!choice || !feed(state, choice)) {
      button.animate(
        [{ transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'none' }],
        { duration: 330 },
      )
      wish.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 450 })
      return
    }
    busy = true
    const a = button.getBoundingClientRect(),
      b = guest.getBoundingClientRect()
    const x = b.x + b.width / 2 - a.x - a.width / 2,
      y = b.y + b.height * 0.58 - a.y - a.height / 2
    button.animate(
      [
        { transform: 'none' },
        { transform: 'translate(' + x + 'px,' + y + 'px) scale(.18)', opacity: 0 },
      ],
      { duration: 440, fill: 'forwards' },
    )
    guest.classList.add('yum')
    pop(640)
    timer = window.setTimeout(backup ? stop : render, 1150)
  }
  tray.onclick = (e) => {
    const b = e.target instanceof Element && e.target.closest('button')
    if (b && !backup && !e.detail) offer(b)
  }
  tray.onpointerdown = (e) => {
    const b = e.target instanceof Element && e.target.closest('button')
    if (!b || busy || backup || !e.isPrimary || e.button !== 0) return
    drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY }
    b.setPointerCapture(e.pointerId)
  }
  tray.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    drag.b.style.translate = e.clientX - drag.x + 'px ' + (e.clientY - drag.y) + 'px'
  }
  // Touch drags can end without a click. Leave click for keyboard activation.
  function clearDrag() {
    if (drag) drag.b.style.translate = ''
    drag = null
  }
  tray.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return
    const { b } = drag
    clearDrag()
    offer(b)
  }
  tray.onlostpointercapture = tray.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) clearDrag()
  }
  function stop() {
    clearDrag()
    clearTimeout(timer)
    if (!backup) return
    state = backup
    backup = null
    demoMode(false)
    clearRound(root)
    render()
  }
  function reset() {
    stop()
    clearRound(root)
    state = create()
    render()
  }
  function demo() {
    if (backup) return stop()
    if (busy && !state.done) return
    clearDrag()
    backup = state
    demoMode(true)
    clearRound(root)
    state = create()
    render()
    const b = find<HTMLButtonElement>('[data-food="' + state.meals[0].food + '"]', tray)
    b.classList.add('hint-food')
    timer = window.setTimeout(() => offer(b), 1450)
  }
  return { prepare: reset, reset, stop, demo }
}
