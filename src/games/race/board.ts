import { find } from '../../shared/dom.ts'
import { finish, surprises, type Surprise } from './rules.ts'

// Percentages align the path with the forest, beach, snow and castle artwork.
const path = [
  [15, 89],
  [23, 88],
  [31, 86],
  [39, 84],
  [46, 79],
  [53, 74],
  [61, 74],
  [69, 75],
  [76, 71],
  [78, 60],
  [71, 55],
  [63, 55],
  [55, 58],
  [47, 62],
  [39, 64],
  [31, 63],
  [23, 59],
  [16, 54],
  [13, 43],
  [20, 38],
  [28, 40],
  [36, 44],
  [44, 46],
  [52, 44],
  [60, 40],
  [68, 39],
  [76, 42],
  [84, 44],
  [90, 37],
  [83, 30],
  [75, 27],
  [67, 23],
  [59, 20],
  [51, 21],
  [43, 25],
  [35, 27],
  [27, 25],
]
const icons: Record<Surprise | 'flag', number> = {
  rocket: 0,
  banana: 1,
  frog: 2,
  heart: 3,
  gift: 4,
  rainbow: 5,
  tornado: 6,
  star: 7,
  bubble: 8,
  balloon: 9,
  swap: 10,
  flag: 11,
}
const colors = ['#a4ec8e', '#ffcf7c', '#85ded6', '#b7caff', '#efb3ec', '#ffac99']
const edges = ['#4e9466', '#be7738', '#418f90', '#577abc', '#a34c93', '#b85451']
const pips = ['', '4', '08', '048', '0268', '02468', '023568']
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export function animate(el: HTMLElement, frames: Keyframe[], duration: number) {
  if (!reduced.matches) el.animate(frames, { duration, easing: 'ease-in-out' })
}
function at(el: HTMLElement, x: number, y: number) {
  el.style.left = x + '%'
  el.style.top = y + '%'
}
function sprite(el: HTMLElement, icon: keyof typeof icons) {
  const n = icons[icon]
  el.style.setProperty('--icon', ((n % 4) * 100) / 3 + '% ' + Math.floor(n / 4) * 50 + '%')
}
export function buildBoard(root: HTMLElement, random = Math.random) {
  const die = find<HTMLButtonElement>('#die', root)
  const face = find('.pips', die)
  const dots = Array.from({ length: 9 }, () => face.appendChild(document.createElement('b')))
  function showDie(value: number) {
    dots.forEach((dot, i) => (dot.style.opacity = pips[value].includes(String(i)) ? '1' : '0'))
  }
  function add(name: string, parent = root) {
    const el = document.createElement('span')
    el.className = name
    parent.append(el)
    return el
  }
  const points = path.map(([x, y]) => [1.5 * x, y].join(',')).join(' ')
  root.querySelectorAll('polyline').forEach((line) => line.setAttribute('points', points))
  const tiles = path.map(([x, y], i) => {
    const el = add('tile')
    at(el, x, y)
    el.style.setProperty('--angle', ((i * 17) % 11) - 5 + 'deg')
    const zone = Math.floor(i / 6) % colors.length
    el.style.setProperty('--c', colors[zone])
    el.style.setProperty('--edge', edges[zone])
    const icon = i === finish ? 'flag' : surprises[i]
    if (icon) {
      el.classList.add('special')
      sprite(add('picture', el), icon)
    }
    return el
  })
  const racers = [add('racer'), add('racer')]
  racers[1].style.setProperty('--row', '100%')
  racers.forEach((el) => el.setAttribute('role', 'img'))
  function pose(p: number, frame: 'run' | 'leap' | 'dizzy' | 'crown') {
    const n = { run: 0, leap: 1, dizzy: 2, crown: 3 }[frame]
    racers[p].style.setProperty('--pose', (n * 100) / 3 + '%')
    racers[p].classList.toggle('winner', frame === 'crown')
  }
  function place(positions: number[], turn: number) {
    racers.forEach((actor, p) => {
      const i = positions[p],
        [x, y] = path[i],
        together = positions[0] === positions[1]
      at(actor, x + (together ? (p ? 3.5 : -3.5) : 0), y - 3 - (together && !p ? 1.2 : 0))
      actor.style.zIndex = p === turn ? '4' : '3'
      actor.style.scale = path[Math.min(finish, i + 1)][0] < x ? '-1 1' : '1'
      actor.setAttribute('aria-label', (p ? 'Puppy' : 'Cat') + ', ' + i + ' of ' + finish)
    })
  }
  function burst(i: number) {
    if (reduced.matches) return
    const [x, y] = path[i],
      count = 24
    for (let j = 0; j < count; j++) {
      const bit = add('spark')
      at(bit, x, y)
      bit.style.background = colors[j % colors.length]
      const angle = (Math.PI * 2 * j) / count,
        r = 4 + random() * 9
      bit.animate(
        [
          { transform: 'scale(1.4)' },
          {
            transform:
              'translate(' +
              r * Math.cos(angle) +
              'cqw,' +
              (r * Math.sin(angle) + 3) +
              'cqw) rotate(390deg)',
            opacity: 0,
          },
        ],
        550 + random() * 500,
      ).onfinish = () => bit.remove()
    }
  }
  function spotlight(event: Surprise, i: number, duration: number) {
    if (reduced.matches) return
    const icon = add('surprise'),
      [x, y] = path[i]
    sprite(icon, event)
    at(icon, x, y - 4)
    burst(i)
    icon.animate(
      [
        { transform: 'scale(0)' },
        { transform: 'scale(1.4) rotate(-10deg)', translate: '-50% -70%' },
        { transform: 'scale(1.1) rotate(8deg)', translate: '-50% -70%' },
        { transform: 'scale(0)', translate: '-50% -70%' },
      ],
      duration,
    ).onfinish = () => icon.remove()
  }
  function move(
    places: number[],
    next: number[],
    turn: number,
    duration: number,
    event?: Surprise,
  ) {
    const old = racers.map((a) => a.getBoundingClientRect())
    place(next, turn)
    racers.forEach((a, p) => {
      if (places[p] === next[p]) return
      const end = a.getBoundingClientRect(),
        dx = old[p].x - end.x,
        dy = old[p].y - end.y
      const spin = next[p] < places[p] && event !== 'swap'
      pose(p, spin ? 'dizzy' : event ? 'leap' : 'run')
      // Every frame keeps the stylesheet's -50% centering, which an animated translate replaces.
      const offset = (x: number, y: number, lift = 0) =>
        `calc(-50% + ${x}px) calc(-50% + ${y}px - ${lift}cqw)`
      const frames = [
        { translate: offset(dx, dy) },
        {
          translate: offset(dx / 2, dy / 2, event ? 9 : 3),
          rotate: spin ? '360deg' : '-10deg',
          transform: event ? 'scale(1.45)' : 'scale(1.06)',
        },
        { translate: offset(0, 0), rotate: spin ? '720deg' : '0deg' },
      ]
      animate(a, frames, duration)
      if (event && !reduced.matches) {
        const ride = add('surprise'),
          [x, y] = path[next[p]]
        sprite(ride, event)
        at(ride, x, y + 1)
        ride.style.width = '10%'
        ride.style.zIndex = event === 'bubble' ? '5' : '2'
        ride.animate(frames, { duration, easing: 'ease-in-out' }).onfinish = () => ride.remove()
      }
      animate(
        tiles[next[p]],
        [{ transform: 'scale(.85)' }, { transform: 'scale(1.12)' }, { transform: 'none' }],
        duration,
      )
    })
  }
  function bubbles(onPop: () => void) {
    return [0, 1, 2].map((i) => {
      const b = document.createElement('button')
      b.className = 'bubble'
      b.setAttribute('aria-label', 'Pop bubble')
      sprite(b, 'bubble')
      at(b, 32 + 18 * i, i === 1 ? 39 : 56)
      b.onclick = () => {
        b.remove()
        onPop()
      }
      root.append(b)
      return b
    })
  }
  function clear() {
    root.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    root.querySelectorAll('.spark,.surprise,.bubble').forEach((el) => el.remove())
  }
  return { die, face, showDie, pose, place, move, spotlight, burst, bubbles, clear, reduced }
}
