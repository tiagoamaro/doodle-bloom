import { mount as mixer } from './games/mixer/index.ts'
import { mount as dress } from './games/dress/index.ts'
import { mount as piano } from './games/piano/index.ts'
import { pop } from './shared/effects.ts'
import { find, help, reset, confetti } from './shared/dom.ts'
import './install.ts'
import './updates.ts'
import { mount as grid } from './games/tic-tac-toe/index.ts'
import { mount as race } from './games/race/index.ts'
import { mount as orchard } from './games/orchard/index.ts'
import { mount as memory } from './games/memory/index.ts'
import { mount as brush } from './games/brush/index.ts'
import { mount as maze } from './games/maze/index.ts'
import { mount as platform } from './games/platform/index.ts'
import { mount as feed } from './games/feed/index.ts'
import { mount as cake } from './games/cake/index.ts'
const body = document.body
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const games = {
  mixer: mixer(find('#mixer')),
  dress: dress(find('#dress')),
  piano: piano(find('#piano')),
  grid: grid(),
  race: race(),
  brush: brush(),
  apples: orchard(),
  memory: memory(),
  maze: maze(find('#maze')),
  platform: platform(find('#platform')),
  cake: cake(find('#cake')),
  feed: feed(find('#feed')),
}
type GameId = keyof typeof games
type View = GameId | 'box'
let current: View = 'box'
function game(view: View) {
  return view === 'box' ? undefined : games[view]
}
const slots = new Map<GameId, HTMLButtonElement>()
for (const view of Object.keys(games) as GameId[]) {
  const slot = find<HTMLButtonElement>('#choose' + view[0].toUpperCase() + view.slice(1))
  slots.set(view, slot)
  slot.onclick = () => show(view)
}
let switching = false
const box = find('#box'),
  chest = find('#chest')
// Play the same lift in reverse to return the board to its own slot.
async function show(view: View) {
  const old = current
  if (switching || old === view) return
  const entering = view !== 'box',
    gameView = entering ? view : old
  if (gameView === 'box') return
  current = view
  const scene = find('#' + gameView)
  game(old)?.stop?.()
  help.disabled = false
  confetti.replaceChildren()
  reset.removeAttribute('style')
  body.dataset.view = gameView
  if (entering) games[view].prepare?.()
  pop(entering ? 470 : 320)
  if (reduced.matches || !find<HTMLImageElement>('img', chest).naturalWidth) {
    body.dataset.view = view
    game(view)?.start?.()
    return
  }
  switching = true
  body.inert = true
  body.classList.add('switching')
  const slot = slots.get(gameView)!
  const art = find('.board-art', slot)
  const toy = art.cloneNode(true) as HTMLElement
  toy.classList.add('lifted-toy')
  const rect = art.getBoundingClientRect()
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
  const animations: Animation[] = []
  const play = (el: Element, frames: Keyframe[]) =>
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
    for (const el of [find('#home'), reset, help]) {
      play(el, [{ opacity: 0 }, { offset: 0.7, opacity: 0 }, { opacity: 1 }])
    }
    await Promise.all(animations.map((a) => a.finished))
  } finally {
    body.dataset.view = view
    game(view)?.start?.()
    animations.forEach((a) => a.cancel())
    toy.remove()
    body.classList.remove('switching')
    body.inert = false
    switching = false
  }
}
find('#home').onclick = () => show('box')
help.onclick = () => game(current)?.demo()
reset.onclick = () => game(current)?.reset()
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (body.classList.contains('demo')) help.click()
  else show('box')
})
