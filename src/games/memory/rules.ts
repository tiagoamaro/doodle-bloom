import { shuffled } from '../../shared/shuffle.ts'

export const pairCounts = [2, 3, 6, 8, 12]
const commonAnimals = 10

export function deal(level: number, total: number, previous?: Set<number>, random = Math.random) {
  const count = pairCounts[level]
  // Reserve elephant, zebra and lion for the largest board.
  const length = level === pairCounts.length - 1 ? total : commonAnimals
  const pool = shuffled(
    Array.from({ length }, (_, i) => i),
    random,
  )
  const animals = pool.slice(0, count)
  if (previous && animals.every((id) => previous.has(id))) animals[count - 1] = pool[count]
  return shuffled([...animals, ...animals], random)
}

export function fresh(cards: number[]) {
  return {
    cards,
    owners: cards.map(() => -1),
    turn: 0,
    scores: [0, 0],
    open: [] as number[],
    done: false,
  }
}

type Round = ReturnType<typeof fresh>

export function reveal(s: Round, i: number) {
  if (s.done || s.open.length === 2 || s.open.includes(i) || s.owners[i] !== -1) return false
  s.open.push(i)
  return true
}

export function settlePair(s: Round) {
  if (s.open.length !== 2) return
  const [a, b] = s.open
  const match = s.cards[a] === s.cards[b]
  if (match) {
    s.owners[a] = s.owners[b] = s.turn
    s.scores[s.turn]++
    s.done = s.owners.every((v) => v >= 0)
  }
  s.open = []
  s.turn = 1 - s.turn
  return match ? s.cards[a] : undefined
}
