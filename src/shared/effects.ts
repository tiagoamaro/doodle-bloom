import { find, confetti } from './dom.ts'
export const colors = ['#f45847', '#407aec']
export let ctx: AudioContext | undefined,
  enabled = true
export function audioContext() {
  if (!enabled || !window.AudioContext) return
  ctx ??= new AudioContext()
  ctx.resume()
  return ctx
}
export function pop(freq: number) {
  const ctx = audioContext()
  if (!ctx) return
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime
  osc.frequency.value = freq
  osc.frequency.exponentialRampToValueAtTime(freq * 1.65, t + 0.11)
  gain.gain.value = 0.09
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(t + 0.23)
}
export function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  confetti.replaceChildren()
  for (let n = 0; n < 54; n++) {
    let bit = document.createElement('i')
    bit.style.cssText =
      'left:' +
      Math.random() * 100 +
      '%;background:' +
      [...colors, '#ffbf28', '#71ca93', '#ed8cd3'][n % 5] +
      ';animation-delay:' +
      Math.random() * 0.65 +
      's'
    confetti.append(bit)
  }
}
const sound = find<HTMLButtonElement>('#sound')
const waves = find<SVGPathElement>('#waves')
sound.onclick = () => {
  enabled = !enabled
  pop(500)
  sound.setAttribute('aria-pressed', String(enabled))
  waves.setAttribute(
    'd',
    enabled ? 'M27 14Q32 20 27 26 M32 9Q41 20 32 31' : 'M27 15L36 25M36 15L27 25',
  )
}
