import { fresh, land, rollDie, type Match } from './rules.ts'
import { animate, buildBoard } from './board.ts'
import { demoMode } from '../../shared/play-tools.ts'
import type { Game } from '../../shared/game.ts'
import { pop, celebrate } from '../../shared/effects.ts'
import { find, help, confetti } from '../../shared/dom.ts'

export function mount(): Game {
  const board = buildBoard(find('#race'))
  const { die, reduced } = board
  let match = fresh(),
    backup: Match | null = null,
    busy = false
  let controller = new AbortController()
  function paint() {
    board.place(match.places, match.turn)
    board.showDie(match.value)
    for (const p of [0, 1]) board.pose(p, !match.won ? 'run' : p === match.turn ? 'crown' : 'leap')
    die.disabled = busy || !!backup
    help.disabled = busy && !backup
    die.classList.toggle('dog', !!match.turn)
    die.setAttribute(
      'aria-label',
      match.won ? 'Play again' : match.turn ? 'Roll for puppy' : 'Roll for cat',
    )
  }
  function clear() {
    controller.abort()
    controller = new AbortController()
    board.clear()
    confetti.replaceChildren()
    if (backup) match = backup
    backup = null
    busy = false
    demoMode(false)
    paint()
  }
  function restart() {
    backup = null
    match = fresh()
    clear()
    pop(320)
  }
  // Only commit a turn once every interaction finishes. Leaving mid-roll restores the last handoff.
  async function roll(count: number, wait: (ms: number) => Promise<void>) {
    const p = match.turn
    const { destination, event, next } = land(match, count)
    const places = match.places.slice()
    const hop = reduced.matches ? 125 : 310
    const reveal = reduced.matches ? 180 : 900
    const ride = reduced.matches ? 200 : 1100
    const tumble = reduced.matches ? 180 : 840
    animate(
      board.face,
      [
        { transform: 'none' },
        { transform: 'translate(-7cqw,-8cqw) rotate(370deg) scale(2.2)' },
        { transform: 'rotate(720deg)' },
      ],
      tumble,
    )
    pop(340)
    const frames = reduced.matches ? 1 : 7
    for (let i = 0; i < frames; i++) {
      board.showDie(((match.value + i) % 6) + 1)
      await wait(tumble / frames)
    }
    board.showDie(count)
    pop(280)
    await wait(reduced.matches ? 230 : 350)
    for (let i = 0; places[p] < destination; i++) {
      const step = places.slice()
      step[p]++
      board.move(places, step, p, hop)
      places[p]++
      pop(370 + 95 * i)
      await wait(hop)
    }
    if (event) {
      const backwards = next.places[p] < destination
      board.pose(p, backwards ? 'dizzy' : 'leap')
      board.spotlight(event, destination, reveal)
      pop(backwards ? 195 : 680)
      await wait(reveal)
      if (event === 'bubble') {
        const group = board.bubbles(() => pop(840))
        // Let either player pop them, then gently finish any missed bubbles.
        const autoAfter = backup ? 0 : 2400
        for (let elapsed = 0; group.some((b) => b.isConnected); elapsed += 150) {
          if (elapsed >= autoAfter && (elapsed - autoAfter) % 450 === 0)
            group.find((b) => b.isConnected)?.click()
          await wait(150)
        }
      }
      board.move(places, next.places, p, ride, event)
      await wait(ride)
      board.burst(next.places[p])
      await wait(reduced.matches ? 110 : 370)
    }
    match = next
    paint()
    if (match.won) {
      celebrate()
      pop(830)
      board.burst(match.places[p])
    } else animate(die, [{ transform: 'rotateY(90deg)' }, { transform: 'none' }], 270)
  }
  async function play(demo: boolean) {
    if (busy) return
    busy = true
    const signal = controller.signal
    const wait = async (ms: number) => {
      await new Promise((resolve) => window.setTimeout(resolve, ms))
      signal.throwIfAborted()
    }
    if (demo) {
      backup = match
      match = fresh()
      board.clear()
      confetti.replaceChildren()
      demoMode(true)
    }
    paint()
    try {
      if (demo) {
        for (const value of [3, 6, 1]) {
          await wait(650)
          await roll(value, wait)
        }
        await wait(950)
        clear()
      } else await roll(rollDie(), wait)
    } catch (error) {
      if (!signal.aborted) throw error
    } finally {
      if (!signal.aborted) {
        busy = false
        paint()
      }
    }
  }
  die.onclick = () => (match.won ? restart() : play(false))
  return { demo: () => (backup ? clear() : play(true)), reset: restart, stop: clear, start: paint }
}
