const menu = [
  { animal: 'Bunny', portrait: 'bunny', food: 'carrot', name: 'Carrot' },
  { animal: 'Monkey', portrait: 'monkey', food: 'banana', name: 'Banana' },
  { animal: 'Panda', portrait: 'panda', food: 'bamboo', name: 'Bamboo' },
  { animal: 'Chick', portrait: 'chick', food: 'corn', name: 'Corn' },
  { animal: 'Koala', portrait: 'koala', food: 'eucalyptus', name: 'Eucalyptus' },
]
function shuffled(list, random) {
  const copy = list.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function create(random = Math.random) {
  const meals = shuffled(menu, random).map((item) => {
    const other = menu.filter((m) => m !== item).map((m) => m.food)
    const choices = shuffled([item.food, ...shuffled(other, random).slice(0, 2)], random)
    return { ...item, choices }
  })
  return { meals, index: 0, done: false }
}
export function feed(s, food) {
  if (s.done || s.meals[s.index].food !== food) return false
  s.index++
  s.done = s.index === s.meals.length
  return true
}

import { clearRound, cheer, demoMode, stickers } from './play-tools.js'

export function mount(root) {
  const tray = root.querySelector('.tray'),
    guest = root.querySelector('.guest')
  const line = root.querySelector('.queue'),
    wish = root.querySelector('.wish')
  let state, backup, busy, timer, drag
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
  function offer(button) {
    if (busy || state.done) return
    if (!feed(state, button.dataset.food)) {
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
    timer = setTimeout(backup ? stop : render, 1150)
  }
  tray.onclick = (e) => {
    const b = e.target.closest('button')
    if (b && !backup && !e.detail) offer(b)
  }
  tray.onpointerdown = (e) => {
    const b = e.target.closest('button')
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
    const b = tray.querySelector('[data-food="' + state.meals[0].food + '"]')
    b.classList.add('hint-food')
    timer = setTimeout(() => offer(b), 1450)
  }
  return { prepare: reset, reset, stop, demo }
}
