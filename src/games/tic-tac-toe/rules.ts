export type Board = { moves: (number | null)[]; turn: number; done: false | 'tie' | number[] }

const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]
export const blank = (): Board => ({ moves: Array(9).fill(null), turn: 0, done: false })

export function play(game: Board, i: number) {
  if (game.done || game.moves[i] !== null) return false
  const p = game.turn
  game.moves[i] = p
  game.done =
    lines.find((row) => row.every((n) => game.moves[n] === p)) ||
    (!game.moves.includes(null) && 'tie')
  if (!game.done) game.turn = 1 - p
  return true
}
