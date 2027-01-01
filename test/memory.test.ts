import test from 'node:test'
import assert from 'node:assert/strict'
import { deal, fresh, reveal, settlePair } from '../src/games/memory/rules.ts'

test('each level deals pairs and changes animals even with repeated randomness', () => {
  const counts = [2, 3, 6, 8, 12]
  const repeat = () => 0.99
  counts.forEach((count, level) => {
    const cards = deal(level, 13, undefined, repeat)
    const animals = new Set(cards)
    assert.equal(animals.size, count)
    for (const animal of animals) {
      assert.equal(cards.filter((card) => card === animal).length, 2)
      assert.ok(animal < (level === 4 ? 13 : 10))
    }
    const next = deal(level, 13, animals, repeat)
    assert.notDeepEqual(new Set(next), animals)
  })
})

test('misses pass the turn and each pair scores only once', () => {
  const round = fresh([0, 1, 1, 0])
  assert.equal(reveal(round, 0), true)
  assert.equal(reveal(round, 0), false)
  reveal(round, 1)
  assert.equal(reveal(round, 2), false)
  assert.equal(settlePair(round), undefined)
  assert.equal(round.turn, 1)
  reveal(round, 1)
  reveal(round, 2)
  assert.equal(settlePair(round), 1)
  assert.equal(reveal(round, 1), false)
  assert.equal(round.done, false)
  reveal(round, 0)
  reveal(round, 3)
  assert.equal(settlePair(round), 0)
  assert.equal(round.done, true)
  assert.deepEqual(round.scores, [1, 1])
})
