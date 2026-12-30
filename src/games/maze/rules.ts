import type { Pet } from '../../shared/game.ts'
const sizes = [3, 4, 5, 6, 7]
const reward = { cat: 'fish', dog: 'bone' } as const satisfies Record<Pet, string>

// Randomized Prim tree. Each new tile has one parent, so no island or shortcut is possible.
export function create(level: number, random = Math.random) {
  const n = sizes[level - 1]
  const pet: Pet = random() < 0.5 ? 'cat' : 'dog'
  const links = Array.from({ length: n * n }, (): number[] => [])
  const parent = new Map<number, number | null>([[0, null]])
  const frontier: [number, number][] = []
  function expand(i: number) {
    const x = i % n
    const neighbors = [i - n, i + n]
    if (x > 0) neighbors.push(i - 1)
    if (x < n - 1) neighbors.push(i + 1)
    for (const j of neighbors) if (links[j] && !parent.has(j)) frontier.push([i, j])
  }
  expand(0)
  while (frontier.length) {
    const [[a, b]] = frontier.splice(Math.floor(random() * frontier.length), 1)
    if (parent.has(b)) continue
    links[a].push(b)
    links[b].push(a)
    parent.set(b, a)
    expand(b)
  }
  const goal = n * n - 1,
    route = []
  for (let i: number | null = goal; i !== null; i = parent.get(i) ?? null) route.unshift(i)
  return { n, links, pet, food: reward[pet], goal, route, trail: [0] }
}

export type Board = ReturnType<typeof create>
export function move(board: Board, next: number) {
  const { links, goal, trail } = board
  const current = trail.at(-1)!
  if (current === goal || !links[current].includes(next)) return false
  if (next === trail.at(-2)) trail.pop()
  else trail.push(next)
  return true
}
