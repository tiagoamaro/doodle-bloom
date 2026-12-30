import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pickSnacks } from '../src/games/brush/rules.ts'
test('each pet gets a different fruit and a fresh choice on reset', () => {
  const seen = new Set()
  let last: string[] = []
  for (let i = 0; i < 100; i++) {
    const snacks = pickSnacks(last, () => i / 100)
    assert.equal(snacks.length, 2)
    assert.notEqual(snacks[0], snacks[1])
    snacks.forEach((fruit, index) => {
      assert.notEqual(fruit, last[index])
      assert.ok(existsSync(join(import.meta.dirname, '../src/public', fruit)))
      seen.add(fruit)
    })
    last = snacks
  }
  assert.ok(seen.size >= 5)
})
