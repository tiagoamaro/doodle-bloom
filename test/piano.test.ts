import test from 'node:test'
import assert from 'node:assert/strict'
import { keys, songs } from '../src/games/piano/rules.ts'

test('two chromatic octaves include both endpoints and concert A', () => {
  assert.equal(keys.length, 25)
  assert.equal(keys.filter((k) => !k.sharp).length, 15)
  assert.equal(keys[9].hz, 440)
  assert.equal(keys[24].hz, 4 * keys[0].hz)
})
test('each theme fits the keyboard and completes its measures', () => {
  for (const song of songs) {
    assert.equal(
      song.notes.reduce((sum, n) => sum + n.beats, 0),
      song.beats,
    )
    for (const note of song.notes) assert.ok(keys[note.key] && note.beats > 0)
  }
})
