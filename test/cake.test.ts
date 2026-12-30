import assert from 'node:assert/strict'
import { test } from 'node:test'
import { add, flavors, undo, type Cake } from '../src/games/cake/rules.ts'

test('four layers keep their order and allow repeats, then extra choices change the topping', () => {
  const chocolate = { flavor: 'Chocolate', pastry: 'Sponge' } as const
  const banana = { flavor: 'Banana', pastry: 'Waffle' } as const
  const layers = [chocolate, banana, banana, chocolate]
  const cake = layers.reduce<Cake>((cake, layer) => add(cake, layer), { layers: [] })
  assert.deepEqual(cake.layers, layers)
  const berry = add(cake, { flavor: 'Strawberry', pastry: 'Sponge' })
  const mango = add(berry, { flavor: 'Mango', pastry: 'Sponge' })
  assert.deepEqual(mango, { layers, topping: 'Mango' })
  assert.deepEqual(undo(mango), cake)
  assert.deepEqual(undo(cake).layers, layers.slice(0, 3))
})

test('the bakery offers the requested fruit selection', () => {
  const choices = new Set<string>(flavors)
  for (const fruit of ['Mango', 'Lime', 'Pineapple', 'Peach', 'Passion fruit', 'Plum', 'Pear']) {
    assert(choices.has(fruit), fruit)
  }
  for (const retired of ['Marshmallow', 'Honey', 'Orange', 'Lemon']) {
    assert(!choices.has(retired))
  }
})
