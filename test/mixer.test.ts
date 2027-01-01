import test from 'node:test'
import assert from 'node:assert/strict'
import { mix, paints, selectPaint } from '../src/games/mixer/rules.ts'

test('paint fills the first slot, then the second, then starts a new pair', () => {
  const first = selectPaint({ color: 'red' }, 'yellow')
  const pair = selectPaint(first, 'blue')
  const restart = selectPaint(pair, 'white')
  assert.deepEqual(first, { first: 'yellow', color: 'yellow' })
  assert.deepEqual(pair, { first: 'yellow', second: 'blue', color: 'green' })
  assert.deepEqual(restart, { first: 'white', color: 'white' })
})

test('paint pairs blend in either order and repeated colors stay pure', () => {
  for (const a of paints) {
    assert.equal(mix(a, a), a)
    for (const b of paints) assert.equal(mix(a, b), mix(b, a))
  }
  assert.equal(mix('red', 'yellow'), 'orange')
  assert.equal(mix('yellow', 'blue'), 'green')
  assert.equal(mix('red', 'blue'), 'purple')
  assert.equal(mix('white', 'red'), 'pink')
  assert.equal(mix('black', 'white'), 'gray')
})
