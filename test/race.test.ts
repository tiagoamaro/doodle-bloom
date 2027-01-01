import test from 'node:test'
import assert from 'node:assert/strict'
import { rollDie, resolveTurn } from '../src/games/race/rules.ts'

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
    assert.deepEqual(resolveTurn(16, 1, roll), { destination: 18, turn: 1, won: true })
  }
})
