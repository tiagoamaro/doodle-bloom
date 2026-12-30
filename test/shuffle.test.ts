import test from 'node:test'
import assert from 'node:assert/strict'
import { shuffled } from '../src/shared/shuffle.ts'

test('shuffle uses the supplied randomness and leaves the original list intact', () => {
  const list = Object.freeze(['a', 'b', 'c'])
  assert.deepEqual(
    shuffled(list, () => 0),
    ['b', 'c', 'a'],
  )
  assert.deepEqual(
    shuffled(list, () => 0.99),
    list,
  )
})
