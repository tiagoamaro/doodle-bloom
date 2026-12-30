import type { Pet } from './game.ts'
import { starIcon } from './stars.ts'
import { pop, celebrate } from './effects.ts'
import { find, help, confetti } from './dom.ts'
export function stickers(name: string) {
  return '<img draggable="false" alt="' + name + '" src="art/' + name + '.webp">'
}
export function petImage(name: Pet) {
  return '<img draggable="false" alt="' + name + '" src="' + name + '.webp">'
}
export function cheer(root: HTMLElement) {
  root.classList.add('complete')
  pop(790)
  celebrate()
}
export function clearRound(root: HTMLElement) {
  root.classList.remove('complete')
  confetti.replaceChildren()
}
export function demoMode(on: boolean) {
  document.body.classList.toggle('demo', on)
  help.setAttribute('aria-label', on ? 'Close tutorial' : 'Show how to play')
}
export function starControls(root: HTMLElement, onChange: () => void) {
  const key = root.id + '-level'
  const bar = find('.stars', root)
  let level = 1
  try {
    const value = Number(localStorage.getItem(key))
    if (Number.isInteger(value) && value >= 1 && value <= 5) level = value
  } catch {}
  function paint() {
    Array.from(bar.children).forEach((button, i) =>
      button.setAttribute('aria-pressed', String(level === i + 1)),
    )
  }
  for (let n = 1; n <= 5; n++) {
    const button = document.createElement('button')
    button.setAttribute('aria-label', 'Level ' + n)
    button.innerHTML = starIcon(n - 1)
    button.onclick = () => {
      if (n === level) return
      level = n
      try {
        localStorage.setItem(key, String(n))
      } catch {}
      paint()
      onChange()
    }
    bar.append(button)
  }
  paint()
  return () => level
}
