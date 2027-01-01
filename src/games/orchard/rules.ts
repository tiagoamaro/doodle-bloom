export const goal = 5
export const center = 0.5
export const clamp = (x: number) => Math.min(0.86, Math.max(0.14, x))

export function nextDrop(previous: number, random = Math.random) {
  return (previous < center ? 0.56 : 0.15) + random() * 0.29
}

export function fruitX({ drop, progress, sway }: { drop: number; progress: number; sway: number }) {
  const wave = Math.sin(Math.PI * Math.min(1, progress) * 1.5)
  return clamp(drop + (drop < center ? 1 : -1) * wave * sway)
}

export function needsFrame(state: { score: number; x: number }, demo: boolean) {
  return demo || state.score < goal || state.x !== center
}
