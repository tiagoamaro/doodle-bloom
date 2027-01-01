import test from 'node:test'
import assert from 'node:assert/strict'
import { mix, paints, selectPaint, impression } from '../src/games/mixer/rules.ts'

test('paint fills the first slot, then the second, then starts a new pair', () => {
  const first = selectPaint({ color: 'red' }, 'yellow')
  const pair = selectPaint(first, 'blue')
  const restart = selectPaint(pair, 'white')
  assert.deepEqual(first, { first: 'yellow', color: 'yellow' })
  assert.deepEqual(pair, { first: 'yellow', second: 'blue', color: 'green' })
  assert.deepEqual(restart, { first: 'white', color: 'white' })
})

test('prints vary in softness and angle but stay within a stamp cell', () => {
  const light = impression(() => 0)
  const heavy = impression(() => 0.999)
  assert.notEqual(light.blur, heavy.blur)
  assert.notEqual(light.angle, heavy.angle)
  for (const mark of [light, heavy]) {
    const extent = mark.size * (Math.abs(Math.cos(mark.angle)) + Math.abs(Math.sin(mark.angle)))
    assert.ok(mark.blur > 0 && extent + 4 * mark.blur <= 280)
  }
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
