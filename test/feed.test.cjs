const test = require('node:test'),
  assert = require('node:assert/strict')
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
test('five meals, one right choice per animal, no penalty on a miss', () => {
  const { create, feed } = require('../src/feed.js')
  for (let i = 0; i < 50; i++) {
    const s = create(random(i))
    assert.equal(new Set(s.meals.map((m) => m.animal)).size, 5)
    for (const m of s.meals) {
      const n = s.index
      assert.equal(new Set(m.choices).size, 3)
      assert(m.choices.includes(m.food))
      assert(
        !feed(
          s,
          m.choices.find((f) => f !== m.food),
        ),
      )
      assert.equal(s.index, n)
      assert(feed(s, m.food))
    }
    assert(s.done)
    assert(!feed(s, 4))
  }
})
