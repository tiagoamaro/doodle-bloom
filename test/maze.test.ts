import test from 'node:test'
import assert from 'node:assert/strict'
import { create } from '../src/games/maze/rules.ts'
function random(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
test('maze is a tree with a reachable reward and bidirectional steps', () => {
  for (let l = 1; l <= 5; l++)
    for (let seed = 0; seed < 100; seed++) {
      const { links, n, pet, goal, food, route } = create(l, random(seed * 721))
      assert.equal(n, l + 2)
      assert.equal(food, pet === 'dog' ? 'bone' : 'fish')
      const visited = new Set([0])
      for (const i of visited)
        for (const j of links[i]) {
          assert(links[j].includes(i))
          assert.equal(
            Math.abs((i % n) - (j % n)) + Math.abs(Math.floor(i / n) - Math.floor(j / n)),
            1,
          )
          visited.add(j)
        }
      assert.equal(visited.size, n * n)
      assert.equal(links.flat().length, 2 * (n * n - 1))
      assert.equal(route[0], 0)
      assert.equal(route.at(-1), goal)
      assert(route.slice(1).every((v, i) => links[route[i]].includes(v)))
    }
})
