import assert from 'node:assert/strict'
import { test } from 'node:test'
import { add, undo, type Cake } from '../src/games/cake/rules.ts'

test('four layers keep their order and allow repeats, then extra choices change the topping', () => {
  const chocolate = { flavor: 'Chocolate', pastry: 'Sponge' } as const
  const banana = { flavor: 'Banana', pastry: 'Waffle' } as const
  const layers = [chocolate, banana, banana, chocolate]
  const cake = layers.reduce<Cake>((cake, layer) => add(cake, layer), { layers: [] })
  assert.deepEqual(cake.layers, layers)
  const berry = add(cake, { flavor: 'Strawberry', pastry: 'Sponge' })
  const sweet = add(berry, { flavor: 'Marshmallow', pastry: 'Sponge' })
  assert.deepEqual(sweet, { layers, topping: 'Marshmallow' })
  assert.deepEqual(undo(sweet), cake)
  assert.deepEqual(undo(cake).layers, layers.slice(0, 3))
})
