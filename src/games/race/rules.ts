export const finish = 36
const sides = 6

export function rollDie(random = Math.random) {
  return 1 + Math.floor(random() * sides)
}

export function resolveTurn(position: number, player: number, roll: number) {
  const destination = Math.min(position + roll, finish)
  const won = destination === finish
  return { destination, turn: won ? player : 1 - player, won }
}

const moves = {
  rocket: 4,
  banana: -2,
  bubble: 2,
  frog: 3,
  tornado: -3,
  balloon: 3,
  rainbow: 4,
  star: 2,
}
export type Surprise = keyof typeof moves | 'heart' | 'swap' | 'gift'
export const surprises: Partial<Record<number, Surprise>> = {
  3: 'rocket',
  6: 'banana',
  8: 'bubble',
  11: 'frog',
  14: 'swap',
  16: 'gift',
  19: 'tornado',
  22: 'balloon',
  24: 'heart',
  27: 'rainbow',
  30: 'banana',
  33: 'star',
}
export function fresh() {
  return { places: [0, 0], setback: [false, false], turn: 0, value: 1, won: false }
}
export type Match = ReturnType<typeof fresh>

// Resolve only the rolled space. A ride never sets off another ride.
export function land(match: Match, roll: number, random = Math.random) {
  const player = match.turn,
    other = 1 - player
  const { destination } = resolveTurn(match.places[player], player, roll)
  const places = match.places.slice(),
    setback = match.setback.slice()
  places[player] = destination
  const friend = places[other]
  let event = destination === friend ? 'heart' : surprises[destination]
  if (event === 'swap') {
    const behind = destination < friend ? other : player
    const protectedStretch = finish - sides
    if (friend >= protectedStretch || Math.abs(friend - destination) > 3 || setback[behind])
      event = 'heart'
  }
  setback[player] = false
  if (event === 'heart') {
    places[player]++
    places[other] = Math.min(friend + 1, finish - 1)
  } else if (event === 'swap') {
    places[player] = friend
    places[other] = destination
    setback[destination < friend ? other : player] = true
  } else if (event) {
    const move = event === 'gift' ? 1 + Math.floor(random() * 3) : moves[event]
    if (move < 0 && match.setback[player]) event = undefined
    else {
      places[player] += move
      setback[player] = move < 0
    }
  }
  const won = places[player] === finish
  return {
    destination,
    event,
    next: { places, setback, value: roll, won, turn: won ? player : other },
  }
}
