const test = require('node:test'),
  assert = require('node:assert/strict')
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
test('running without a jump stops safely, then a single tap clears each obstacle', () => {
  const { create, tick, jump } = require('../src/platform.js')
  for (let l = 1; l <= 5; l++)
    for (let seed = 1; seed <= 25; seed++) {
      const s = create(l, random(seed))
      assert.equal(s.items.length, l + 2)
      let taps = 0
      for (let frame = 0; frame < 6000 && !s.done; frame++) {
        if (s.blocked) {
          jump(s)
          assert.equal(jump(s), false)
          taps++
        }
        tick(s, 1 / 60)
      }
      assert(s.done)
      assert.equal(taps, s.items.length)
    }
})
