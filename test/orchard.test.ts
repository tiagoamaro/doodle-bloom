import test from 'node:test'
import assert from 'node:assert/strict'
import { needsFrame, nextDrop, fruitX } from '../src/games/orchard/rules.ts'

test('stop after five catches once the basket settles, except during a demo', () => {
  const centered = { score: 5, x: 0.5 }
  assert.equal(needsFrame(centered, false), false)
  assert.equal(needsFrame(centered, true), true)
  assert.equal(needsFrame({ score: 5, x: 0.4 }, false), true)
  assert.equal(needsFrame({ score: 4, x: 0.5 }, false), true)
})

test('drops alternate sides and sway stays within reach', () => {
  const right = nextDrop(0.26, () => 0)
  const left = nextDrop(right, () => 0)
  assert.equal(right, 0.56)
  assert.equal(left, 0.15)
  assert.equal(fruitX({ drop: left, progress: 1, sway: 0.115 }), 0.14)
  assert.equal(fruitX({ drop: 0.84, progress: 1, sway: 0.115 }), 0.86)
})
