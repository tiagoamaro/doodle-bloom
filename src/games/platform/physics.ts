// Coordinates use hundredths of the track width and seconds.
const course = [
  { speed: 18, count: 3, types: ['log'] },
  { speed: 22, count: 4, types: ['log', 'rock'] },
  { speed: 26, count: 5, types: ['step', 'mushroom', 'log'] },
  { speed: 31, count: 6, types: ['step', 'rock', 'mushroom', 'log'] },
  { speed: 37, count: 7, types: ['rock', 'step', 'mushroom', 'log'] },
] as const
const clearance = { rock: 7, log: 5, mushroom: 9, step: 8 }
const contact = 7,
  cloudContact = 10,
  firstObstacle = 48
const finishSpace = 32
export type Direction = -1 | 0 | 1
type Obstacle = { x: number; height: number } & (
  { type: keyof typeof clearance } | { type: 'cloud'; bottom: number }
)
const gravity = 120,
  launchSpeed = 70,
  accelerationTime = 0.45
export function create(level: number, random = Math.random) {
  const { speed, count, types } = course[level - 1]
  const items: Obstacle[] = []
  let x = firstObstacle
  for (let i = 0; i < count; i++) {
    const type = types[i % types.length]
    items.push({ x, type, height: clearance[type] })
    if (i === count - 1) break
    // Leave landing room before a low ceiling and space to jump again after it.
    const overhead = i % 2 === 0
    const gap = speed * (1.25 + random() * 0.5) + (overhead ? 42 : 14)
    if (overhead) items.push({ x: x + gap * 0.55, type: 'cloud', bottom: 19, height: 9 })
    x += gap
  }
  return {
    items,
    speed,
    finish: x + finishSpace,
    x: 0,
    y: 0,
    height: 14,
    vx: 0,
    vy: 0,
    grounded: true,
    blocked: false,
    done: false,
  }
}
export type PlatformState = ReturnType<typeof create>
export function createDemo() {
  const state = create(1)
  state.items = state.items.slice(0, 2)
  state.finish = state.items[1].x + finishSpace
  return state
}
export function jump(s: PlatformState) {
  if (s.done || !s.grounded) return false
  s.grounded = false
  s.blocked = false
  // Keep the pet in view even when jumping from a high step.
  s.vy = Math.sqrt(launchSpeed ** 2 - 2 * gravity * s.y)
  return true
}
export function tick(s: PlatformState, dt: number, direction: Direction = 0) {
  if (s.done) return
  if (!direction) s.vx = 0
  else {
    const initial = Math.sign(s.vx) === direction ? Math.abs(s.vx) : s.speed * 0.5
    s.vx = direction * Math.min(s.speed, initial + (s.speed * dt) / accelerationTime)
  }
  const nextX = Math.max(0, Math.min(s.finish, s.x + s.vx * dt))
  s.vy -= gravity * dt
  let nextY = s.y + s.vy * dt
  s.blocked = false
  let floor = 0
  for (const item of s.items) {
    const cloud = item.type === 'cloud'
    const radius = cloud ? cloudContact : contact
    if (Math.abs(nextX - item.x) >= radius) continue
    if (cloud) {
      const ceiling = item.bottom - s.height
      if (s.y > ceiling) {
        // Hold at the edge until the pet descends, without losing progress.
        s.vx = 0
        continue
      }
      if (nextY > ceiling) {
        nextY = ceiling
        s.vy = 0
      }
    } else if (s.y >= item.height || nextY >= item.height) {
      floor = item.height
    } else {
      s.vx = 0
      s.blocked = true
    }
  }
  if (s.vx) s.x = nextX
  if (s.x === 0 && s.vx < 0) s.vx = 0
  s.y = Math.max(floor, nextY)
  s.grounded = s.y === floor && s.vy <= 0
  if (s.grounded) s.vy = 0
  else s.blocked = false
  s.done = s.x === s.finish && s.grounded
}
