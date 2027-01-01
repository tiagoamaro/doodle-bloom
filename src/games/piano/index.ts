import { demoMode } from '../../shared/play-tools.ts'
import { find } from '../../shared/dom.ts'
import { audioContext, celebrate } from '../../shared/effects.ts'
import type { Game } from '../../shared/game.ts'
import { keys, songs } from './rules.ts'

export function mount(root: HTMLElement): Game {
  const keyboard = find('.keyboard', root)
  const pianist = find<HTMLImageElement>('.pianist', root)
  const pets = root.querySelectorAll<HTMLButtonElement>('.pets button')
  const choices = root.querySelectorAll<HTMLButtonElement>('.songs button')
  const fingers = new Map<number, number>()
  const voices = new Set<OscillatorNode>()
  const lights = new Map<number, number>()
  const colors = ['#ff9e98', '#ffc184', '#ffe783', '#aaea99', '#83e2da', '#a7caff', '#d4aff5']
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let timer = 0,
    active = -1
  let white = 0
  const buttons = keys.map(({ name, sharp }, i) => {
    const key = document.createElement('button')
    key.setAttribute('aria-label', name)
    key.dataset.note = String(i)
    if (sharp) {
      key.className = 'sharp'
      key.style.setProperty('--edge', String(white % 7))
    } else {
      key.style.backgroundColor = colors[white % 7]
      white++
    }
    key.onclick = (e) => {
      if (e.detail === 0) play(i)
    }
    keyboard.children[i < 12 ? 0 : 1].append(key)
    return key
  })
  pets.forEach(
    (pet) =>
      (pet.onclick = () => {
        pets.forEach((other) => other.setAttribute('aria-pressed', String(other === pet)))
        pianist.src = find<HTMLImageElement>('img', pet).src
      }),
  )
  function play(i: number, duration = 0.9) {
    const button = buttons[i]
    clearTimeout(lights.get(i))
    button.classList.add('lit')
    lights.set(
      i,
      window.setTimeout(
        () => {
          button.classList.remove('lit')
          lights.delete(i)
        },
        Math.min(420, duration * 750),
      ),
    )
    if (!reduced.matches) {
      pianist.getAnimations().forEach((a) => a.cancel())
      pianist.animate(
        [
          { transform: 'translateY(8%) rotate(' + (i % 2 ? 5 : -5) + 'deg)' },
          { transform: 'none' },
        ],
        { duration: 300, easing: 'ease-out' },
      )
    }
    const ctx = audioContext()
    if (!ctx) return
    const now = ctx.currentTime
    // Let the upper harmonics fade first for a soft hammer attack.
    for (const [multiple, level] of [
      [1, 0.105],
      [2, 0.032],
      [3, 0.013],
    ]) {
      const osc = ctx.createOscillator(),
        env = ctx.createGain()
      osc.frequency.value = keys[i].hz * multiple
      env.gain.setValueAtTime(0, now)
      env.gain.linearRampToValueAtTime(level, now + 0.012)
      const end = now + (duration + 0.45) / Math.sqrt(multiple)
      env.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(env).connect(ctx.destination)
      voices.add(osc)
      osc.onended = () => voices.delete(osc)
      osc.start()
      osc.stop(end)
    }
  }
  function silence() {
    for (const voice of voices) voice.stop()
    voices.clear()
  }
  find('#sound').addEventListener('click', silence)
  function strike(e: PointerEvent) {
    const key = document.elementFromPoint(e.clientX, e.clientY)?.closest('button')
    if (!key?.dataset.note) {
      fingers.set(e.pointerId, -1)
      return
    }
    const i = Number(key.dataset.note)
    if (fingers.get(e.pointerId) !== i) play(i)
    fingers.set(e.pointerId, i)
  }
  keyboard.onpointerdown = (e) => {
    keyboard.setPointerCapture(e.pointerId)
    strike(e)
  }
  keyboard.onpointermove = (e) => {
    if (fingers.has(e.pointerId)) strike(e)
  }
  keyboard.onlostpointercapture = (e) => fingers.delete(e.pointerId)
  function stop() {
    clearTimeout(timer)
    active = -1
    demoMode(false)
    choices.forEach((b) => b.setAttribute('aria-pressed', 'false'))
    fingers.clear()
    silence()
    lights.forEach((timeout, i) => {
      clearTimeout(timeout)
      buttons[i].classList.remove('lit')
    })
    lights.clear()
  }
  function perform(index: number, demo = false) {
    stop()
    active = index
    demoMode(demo)
    choices[index].setAttribute('aria-pressed', 'true')
    const song = songs[index]
    let cursor = 0
    function next() {
      if (cursor === (demo ? 7 : song.notes.length)) {
        stop()
        if (!demo) celebrate()
        return
      }
      const note = song.notes[cursor++]
      const seconds = (60 * note.beats) / song.bpm
      play(note.key, seconds)
      timer = window.setTimeout(next, seconds * 1000)
    }
    next()
  }
  choices.forEach((button, i) => {
    button.setAttribute('aria-label', songs[i].name)
    button.setAttribute('aria-pressed', 'false')
    button.onclick = () => (active === i ? stop() : perform(i))
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && document.body.dataset.view === 'piano') stop()
  })
  return {
    stop,
    reset: stop,
    demo: () => (document.body.classList.contains('demo') ? stop() : perform(0, true)),
  }
}
