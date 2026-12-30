import { find } from '../../shared/dom.ts'
import { pop } from '../../shared/effects.ts'
import type { Game } from '../../shared/game.ts'
import { cheer, clearRound, demoMode } from '../../shared/play-tools.ts'
import {
  add,
  flavors,
  layerCount,
  pastries,
  undo,
  type Cake,
  type Flavor,
  type Pastry,
} from './rules.ts'
import { ingredient, picture, sample } from './art.ts'
import './style.css'

const example: Flavor[] = ['Chocolate', 'Banana', 'Grape', 'Strawberry', 'Marshmallow']
const demoStepMs = 1050
export function mount(root: HTMLElement): Game {
  find('.cake-art').innerHTML = picture({
    layers: example.slice(0, layerCount).map((flavor) => ({ flavor, pastry: 'Sponge' })),
  })
  const stack = find('.cake-stack', root)
  const styles = find('.pastries', root)
  const pantry = find('.ingredients', root)
  const bakers = root.querySelectorAll('.baker')
  let cake: Cake = { layers: [] }
  let pastry: Pastry = 'Sponge'
  let saved: Cake | undefined
  let timer: number
  function choice(parent: HTMLElement, name: string, art: string, action: () => void) {
    const button = document.createElement('button')
    button.setAttribute('aria-label', name)
    button.innerHTML = art
    button.onclick = () => {
      if (!saved) action()
    }
    parent.append(button)
    return button
  }
  const buttons = pastries.map((kind) =>
    choice(styles, kind, sample(kind), () => {
      pastry = kind
      pop(390)
      render()
    }),
  )
  const back = choice(
    styles,
    'Undo',
    '<svg viewBox="0 0 40 40"><path d="M15 6L5 16L15 26M6 16H24Q38 16 34 28Q32 34 20 34"/></svg>',
    () => {
      cake = undo(cake)
      clearRound(root)
      pop(300)
      render()
    },
  )
  const foods = new Map(
    flavors.map((flavor) => [
      flavor,
      choice(pantry, flavor, ingredient(flavor), () => bake(flavor)),
    ]),
  )
  function render() {
    const full = cake.layers.length === layerCount
    root.classList.toggle('complete', full)
    buttons.forEach((button, i) => {
      button.disabled = full
      button.setAttribute('aria-pressed', String(pastries[i] === pastry && !full))
    })
    back.disabled = !cake.layers.length
    stack.innerHTML = picture(cake)
    const names = cake.layers.map((layer) => layer.flavor + ' ' + layer.pastry)
    if (cake.topping) names.push(cake.topping + ' topping')
    stack.setAttribute('aria-label', names.join(', ') || 'Empty cake stand')
  }
  function bake(flavor: Flavor) {
    const next = cake.layers.length
    cake = add(cake, { flavor, pastry })
    render()
    if (!cake.topping && cake.layers.length === layerCount) cheer(root)
    else pop(420 + next * 72)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const baker = bakers[next % 2]
    baker.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-14%) rotate(8deg)' },
        { transform: 'none' },
      ],
      { duration: 490 },
    )
    const target = stack.getBoundingClientRect()
    const source = foods.get(flavor)!.getBoundingClientRect()
    const dx = source.left + source.width / 2 - target.left - target.width / 2
    const dy = source.top + source.height / 2 - target.top - target.height * (0.7 - 0.15 * next)
    const added = cake.topping
      ? stack.querySelectorAll(':scope > svg > svg')
      : stack.querySelectorAll(':scope > svg > g:nth-of-type(' + cake.layers.length + ')')
    for (const part of added) {
      part.animate(
        [
          { translate: dx + 'px ' + dy + 'px', scale: '.25' },
          { translate: '0 0', scale: '1' },
        ],
        { duration: 380, easing: 'ease-out' },
      )
    }
  }
  function stop() {
    clearTimeout(timer)
    pantry.querySelector('.hint')?.classList.remove('hint')
    if (!saved) return
    cake = saved
    saved = undefined
    demoMode(false)
    clearRound(root)
    render()
  }
  function reset() {
    stop()
    clearRound(root)
    cake = { layers: [] }
    pastry = 'Sponge'
    render()
  }
  function demo() {
    if (saved) return stop()
    saved = cake
    demoMode(true)
    clearRound(root)
    cake = { layers: [] }
    render()
    function show(i: number) {
      const flavor = example[i]
      const button = foods.get(flavor)!
      button.classList.add('hint')
      timer = window.setTimeout(() => {
        button.classList.remove('hint')
        bake(flavor)
        if (i + 1 < example.length) show(i + 1)
        else timer = window.setTimeout(stop, demoStepMs * 2)
      }, demoStepMs)
    }
    show(0)
  }
  return { prepare: reset, reset, stop, demo }
}
