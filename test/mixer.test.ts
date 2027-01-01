import test from 'node:test'
import assert from 'node:assert/strict'
import { mix, paints } from '../src/games/mixer/rules.ts'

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
