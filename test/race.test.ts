import test from 'node:test'
import assert from 'node:assert/strict'
import { rollDie, resolveTurn, finish, fresh, land } from '../src/games/race/rules.ts'

test('a die rolls from one through six', () => {
  assert.equal(
    rollDie(() => 0),
    1,
  )
  assert.equal(
    rollDie(() => 0.999),
    6,
  )
})

test('the turn passes after an ordinary roll', () => {
  assert.deepEqual(resolveTurn(3, 1, 5), { destination: 8, turn: 0, won: false })
})

test('exact and oversized rolls stop at the finish and keep the winner', () => {
  for (const roll of [2, 6]) {
    assert.deepEqual(resolveTurn(34, 1, roll), { destination: 36, turn: 1, won: true })
  }
})

test('a rocket helps, a banana slips, and landing effects never chain', () => {
  assert.equal(finish, 36)
  assert.deepEqual(land(fresh(), 3).next.places, [7, 0])
  assert.deepEqual(land(fresh(), 6).next.places, [4, 0])
  const frog = land({ ...fresh(), places: [9, 5] }, 2)
  assert.deepEqual(frog.next.places, [14, 5])
  assert.deepEqual(land({ ...fresh(), places: [16, 6] }, 3).next.places, [16, 6])
})

test('no consecutive setbacks for a player', () => {
  const slip = land(fresh(), 6)
  const puppy = land(slip.next, 1)
  assert.deepEqual(land(puppy.next, 2).next.places, [6, 1])
})

test('meeting means a hug and a step together, even near the castle', () => {
  assert.deepEqual(land({ ...fresh(), places: [2, 6] }, 4).next.places, [7, 7])
  const end = land({ ...fresh(), turn: 1, places: [35, 32] }, 3)
  assert.deepEqual(end.next.places, [35, 36])
  assert.equal(end.next.turn, 1)
  assert.equal(end.next.won, true)
})

test('swap only away from the finish and never send a racer back more than three', () => {
  assert.deepEqual(land({ ...fresh(), places: [13, 17] }, 1).next.places, [17, 14])
  for (const other of [0, 1, 10, 30, 35]) {
    const result = land({ ...fresh(), places: [12, other] }, 2)
    assert.equal(result.event, 'heart')
    assert.deepEqual(result.next.places, [15, Math.min(other + 1, 35)])
  }
})

test('bubbles and rainbow rides advance, gifts vary with the supplied draw', () => {
  assert.deepEqual(land({ ...fresh(), places: [5, 1] }, 3).next.places, [10, 1])
  assert.deepEqual(land({ ...fresh(), places: [24, 1] }, 3).next.places, [31, 1])
  const nearGift = { ...fresh(), places: [14, 1] }
  assert.equal(land(nearGift, 2, () => 0).next.places[0], 17)
  assert.equal(land(nearGift, 2, () => 0.99).next.places[0], 19)
})
