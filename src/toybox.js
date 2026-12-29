import { mount as brush } from './brush.js'
import { mount as maze } from './maze.js'
import { mount as platform } from './platform.js'
import { mount as feed } from './feed.js'
const byId = (id) => document.getElementById(id)
const body = document.body
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const games = {
  grid: gridGame,
  race: raceGame,
  brush: brush(),
  apples: appleGame,
  memory: memoryGame,
  maze: maze(byId('maze')),
  platform: platform(byId('platform')),
  feed: feed(byId('feed')),
}
const slots = {}
for (const view of Object.keys(games)) {
  const slot = byId('choose' + view[0].toUpperCase() + view.slice(1))
  slots[view] = slot
  slot.onclick = () => show(view)
}
let switching = false
const box = byId('box'),
  chest = byId('chest')
// Play the same lift in reverse to return the board to its own slot.
async function show(view) {
  const old = body.dataset.view
  if (switching || old === view) return
  const entering = view !== 'box',
    gameView = entering ? view : old
  const scene = gameView === 'grid' ? document.querySelector('main') : byId(gameView)
  games[old]?.stop?.()
  help.disabled = false
  confetti.replaceChildren()
  reset.removeAttribute('style')
  body.dataset.view = gameView
  if (entering) games[view].prepare?.()
  pop(entering ? 470 : 320)
  if (reduced.matches || !chest.querySelector('img').naturalWidth) {
    body.dataset.view = view
    games[view]?.start?.()
    return
  }
  switching = true
  body.inert = true
  body.classList.add('switching')
  const slot = slots[gameView]
  const toy = slot.firstElementChild.cloneNode(true)
  toy.classList.add('lifted-toy')
  const rect = slot.firstElementChild.getBoundingClientRect()
  const { width: w, height: h, left } = rect
  Object.assign(toy.style, {
    left: left + 'px',
    top: rect.top + 'px',
    width: w + 'px',
    height: h + 'px',
  })
  body.append(toy)
  const dx = innerWidth / 2 - left - w / 2,
    dy = innerHeight / 2 - rect.top - h / 2
  const lift = Math.min(rect.top * 0.65, h * 0.35)
  const zoom = Math.min((innerHeight * 0.86) / h, (innerWidth * 0.94) / w)
  const animations = []
  const play = (el, frames) =>
    animations.push(
      el.animate(frames, {
        duration: entering ? 820 : 710,
        direction: entering ? 'normal' : 'reverse',
        fill: 'both',
        easing: 'ease-in-out',
      }),
    )
  try {
    play(slot, [{ opacity: 0 }, { opacity: 0 }])
    play(toy, [
      { transform: 'none', opacity: 1 },
      {
        offset: 0.28,
        transform:
          'translate(' +
          dx * 0.16 +
          'px,' +
          -lift +
          'px) rotate(' +
          (dx > 0 ? 6 : -6) +
          'deg) scale(1.06)',
        opacity: 1,
      },
      {
        offset: 0.56,
        transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + zoom * 0.83 + ')',
        opacity: 1,
      },
      {
        offset: 0.82,
        transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + zoom * 1.2 + ')',
        opacity: 0,
      },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + zoom * 1.2 + ')', opacity: 0 },
    ])
    play(box, [
      { opacity: 1, transform: 'none' },
      { offset: 0.18, opacity: 1, transform: 'none' },
      { offset: 0.58, opacity: 0, transform: 'translateY(20%) scale(.81)' },
      { opacity: 0 },
    ])
    play(scene, [
      { opacity: 0, transform: 'scale(.5)' },
      { offset: 0.54, opacity: 0, transform: 'scale(.62)' },
      { offset: 0.87, opacity: 1, transform: 'scale(1.02)' },
      { opacity: 1, transform: 'none' },
    ])
    for (const el of [byId('home'), reset, help]) {
      play(el, [{ opacity: 0 }, { offset: 0.7, opacity: 0 }, { opacity: 1 }])
    }
    await Promise.all(animations.map((a) => a.finished))
  } finally {
    body.dataset.view = view
    games[view]?.start?.()
    animations.forEach((a) => a.cancel())
    toy.remove()
    body.classList.remove('switching')
    body.inert = false
    switching = false
  }
}
byId('home').onclick = () => show('box')
help.onclick = () => games[body.dataset.view]?.demo()
reset.onclick = () => games[body.dataset.view]?.reset()
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (body.classList.contains('demo')) help.click()
  else show('box')
})
