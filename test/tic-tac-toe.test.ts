import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, play } from '../src/games/tic-tac-toe/rules.ts'

test('occupied squares and finished games reject moves without changing turns', () => {
  const game = blank()
  assert.equal(play(game, 0), true)
  assert.equal(play(game, 0), false)
  assert.equal(game.turn, 1)
  for (const cell of [1, 4, 2, 8]) play(game, cell)
  assert.deepEqual(game.done, [0, 4, 8])
  assert.equal(play(game, 3), false)
  assert.equal(game.moves[3], null)
  assert.equal(game.turn, 0)
})

test('a full board without a line is a tie', () => {
  const game = blank()
  for (const cell of [0, 1, 2, 4, 3, 5, 7, 6, 8]) play(game, cell)
  assert.equal(game.done, 'tie')
})
