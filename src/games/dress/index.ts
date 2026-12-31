import { find } from '../../shared/dom.ts'
import { pop, celebrate } from '../../shared/effects.ts'
import type { Game } from '../../shared/game.ts'
import { themes, items, wear, type Outfit } from './rules.ts'
import { art, footwear } from './art.ts'
export function mount(root: HTMLElement): Game {
  const fashion = themes.indexOf('Fashion')
  find('.dress-art svg').innerHTML =
    art('shirt', fashion) + art('hat', fashion) + art('glasses', fashion)
  const clothes = find<SVGElement>('.clothes', root)
  const pet = find<HTMLImageElement>('.model img', root)
  const pets = root.querySelectorAll<HTMLButtonElement>('.dress-pets button')
  const layers = [
    'shirt',
    'pants',
    'skirt',
    'boots',
    'gloves',
    'necklace',
    'hat',
    'glasses',
    'sunglasses',
  ] as const
  let outfit: Outfit = {},
    theme = 0,
    timer = 0
  function button(place: string, action: () => void) {
    const b = document.createElement('button')
    b.onclick = action
    find(place, root).append(b)
    return b
  }
  const tabs = themes.map((name, i) => {
    const b = button('.themes', () => {
      stop()
      theme = i
      render()
      pop(400)
    })
    b.setAttribute('aria-label', name)
    b.innerHTML = art('hat', i, true)
    return b
  })
  const options = items.map((item) =>
    button('.pieces', () => {
      stop()
      const before = Object.keys(outfit).length
      outfit = wear(outfit, item, theme)
      render()
      pop(550)
      const complete = items.length - 2
      if (before < complete && Object.keys(outfit).length === complete) celebrate()
    }),
  )
  function render(current = outfit) {
    clothes.innerHTML = layers
      .map((item) => {
        const index = current[item]
        return index === undefined ? '' : art(item, index)
      })
      .join('')
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === theme)))
    options.forEach((b, i) => {
      const item = items[i]
      b.setAttribute(
        'aria-label',
        themes[theme] + ' ' + (item === 'boots' ? footwear(theme) : item),
      )
      b.setAttribute('aria-pressed', String(current[item] === theme))
      b.innerHTML = art(item, theme, true)
    })
  }
  pets.forEach(
    (b) =>
      (b.onclick = () => {
        stop()
        pets.forEach((other) => other.setAttribute('aria-pressed', String(b === other)))
        pet.src = find<HTMLImageElement>('img', b).src
        pop(460)
      }),
  )
  function stop() {
    clearTimeout(timer)
    document.body.classList.remove('demo')
    render()
  }
  function demo() {
    if (timer && document.body.classList.contains('demo')) return stop()
    document.body.classList.add('demo')
    let sample: Outfit = {}
    let step = 0
    function next() {
      if (step === items.length) return stop()
      sample = wear(sample, items[step++], theme)
      render(sample)
      pop(480)
      timer = window.setTimeout(next, 800)
    }
    next()
  }
  render()
  return {
    demo,
    stop,
    reset() {
      outfit = {}
      stop()
    },
  }
}
