import test from 'node:test'
import assert from 'node:assert/strict'
import {
  create,
  tick,
  jump,
  type Direction,
  type PlatformState,
} from '../src/games/platform/physics.ts'
function random(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
function advance(s: PlatformState, frames: number, direction: Direction = 0) {
  for (let i = 0; i < frames; i++) tick(s, 1 / 60, direction)
}
test('start still, accelerate, stop, reverse and stay inside the course', () => {
  const s = create(1)
  advance(s, 60)
  assert.equal(s.x, 0)
  advance(s, 6, 1)
  const first = s.x
  advance(s, 6, 1)
  assert(s.x > 2 * first)
  const x = s.x
  advance(s, 60)
  assert.equal(s.x, x)
  advance(s, 1, -1)
  assert(s.x < x)
  advance(s, 120, -1)
  assert.equal(s.x, 0)
  assert(jump(s))
  advance(s, 90)
  assert.equal(s.x, 0)
  assert.equal(s.y, 0)
})
test('a floating block stops a jump but walking underneath works in both directions', () => {
  const s = create(1)
  const block = s.items.find((item) => item.type === 'cloud')
  assert(block)
  s.x = block.x
  jump(s)
  advance(s, 25)
  assert(s.y <= block.bottom - s.height)
  advance(s, 60)
  assert.equal(s.y, 0)
  advance(s, 45, 1)
  assert(s.x > block.x + 9)
  advance(s, 90, -1)
  assert(s.x < block.x - 9)
})
test('land on a log, walk off and jump back over it', () => {
  const s = create(1)
  const log = s.items[0]
  advance(s, 300, 1)
  assert(s.blocked)
  jump(s)
  advance(s, 30, 1)
  advance(s, 60)
  assert.equal(s.y, log.height)
  advance(s, 65, 1)
  assert.equal(s.y, 0)
  advance(s, 60, -1)
  assert(s.blocked)
  jump(s)
  advance(s, 80, -1)
  assert(s.x < log.x - 7)
})
test('all five levels are finishable by walking and jumping at each obstruction', () => {
  for (let l = 1; l <= 5; l++)
    for (let seed = 1; seed <= 25; seed++) {
      const s = create(l, random(seed))
      assert.equal(s.items.filter((item) => item.type !== 'cloud').length, l + 2)
      assert(s.items.some((item) => item.type === 'cloud'))
      let jumps = 0
      for (let frame = 0; frame < 5000 && !s.done; frame++) {
        if (s.blocked) {
          assert(jump(s))
          assert.equal(jump(s), false)
          jumps++
        }
        tick(s, 1 / 60, 1)
      }
      assert(s.done)
      assert.equal(s.x, s.finish)
      assert.equal(jumps, l + 2)
      advance(s, 30, -1)
      assert.equal(s.x, s.finish)
    }
})

test('jumping at the finish flag lands before the celebration', () => {
  const s = create(1)
  s.x = s.finish - 1
  jump(s)
  advance(s, 15, 1)
  assert.equal(s.x, s.finish)
  assert(!s.done)
  advance(s, 80)
  assert.equal(s.y, 0)
  assert(s.done)
})
