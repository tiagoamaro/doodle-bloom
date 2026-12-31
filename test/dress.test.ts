import test from 'node:test'
import assert from 'node:assert/strict'
import { wear, items, themes } from '../src/games/dress/rules.ts'

test('mix outfits, swap alternatives and tap again to remove', () => {
  const hat = wear({}, 'hat', 0)
  const mixed = wear(wear(hat, 'pants', 1), 'skirt', 2)
  assert.deepEqual(mixed, { hat: 0, skirt: 2 })
  const shaded = wear(wear(mixed, 'glasses', 3), 'sunglasses', 4)
  assert.deepEqual(shaded, { ...mixed, sunglasses: 4 })
  assert.deepEqual(wear(shaded, 'hat', 0), { skirt: 2, sunglasses: 4 })
  assert.deepEqual(wear(hat, 'hat', 7), { hat: 7 })
})
test('each wardrobe offers all nine choices', () => {
  assert.equal(themes.length, 8)
  for (const index of themes.keys())
    for (const item of items) assert.equal(wear({}, item, index)[item], index)
  assert.equal(items.length, 9)
})
