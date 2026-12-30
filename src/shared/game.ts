export interface Game {
  prepare?(): void
  start?(): void
  stop?(): void
  reset(): void
  demo(): void
}

export type Pet = 'cat' | 'dog'
