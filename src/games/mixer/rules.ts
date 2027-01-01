export const paints = ['red', 'yellow', 'blue', 'white', 'black'] as const
export type Paint = (typeof paints)[number]
export const inks = {
  red: '#f43f48',
  yellow: '#ffdb23',
  blue: '#3974ee',
  white: '#ffffff',
  black: '#33304a',
  orange: '#ff8c19',
  green: '#36bb62',
  purple: '#9a4adc',
  pink: '#ff93bc',
  cream: '#fff395',
  sky: '#85d9ff',
  gray: '#9996a2',
  burgundy: '#89213f',
  olive: '#908737',
  navy: '#26357b',
}
export type Ink = keyof typeof inks
const blends: Record<Paint, Record<Paint, Ink>> = {
  red: { red: 'red', yellow: 'orange', blue: 'purple', white: 'pink', black: 'burgundy' },
  yellow: { red: 'orange', yellow: 'yellow', blue: 'green', white: 'cream', black: 'olive' },
  blue: { red: 'purple', yellow: 'green', blue: 'blue', white: 'sky', black: 'navy' },
  white: { red: 'pink', yellow: 'cream', blue: 'sky', white: 'white', black: 'gray' },
  black: { red: 'burgundy', yellow: 'olive', blue: 'navy', white: 'gray', black: 'black' },
}
export function mix(a: Paint, b: Paint) {
  return blends[a][b]
}

export type Recipe = { first?: Paint; second?: Paint; color: Ink }
export function selectPaint(current: Recipe, paint: Paint): Recipe {
  return current.first && !current.second
    ? { first: current.first, second: paint, color: mix(current.first, paint) }
    : { first: paint, color: paint }
}

export function impression(random = Math.random) {
  return {
    angle: (random() - 0.5) * 0.4,
    size: 204 + 18 * random(),
    blur: 1 + 3 * random(),
    opacity: 0.77 + 0.2 * random(),
  }
}
