export const finish = 18
const sides = 6

export function rollDie(random = Math.random) {
  return 1 + Math.floor(random() * sides)
}

export function resolveTurn(position: number, player: number, roll: number) {
  const destination = Math.min(position + roll, finish)
  const won = destination === finish
  return { destination, turn: won ? player : 1 - player, won }
}
