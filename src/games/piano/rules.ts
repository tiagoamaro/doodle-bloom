const pitches = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const concertA = 9
export const keys = Array.from({ length: 25 }, (_, i) => {
  const pitch = pitches[i % 12]
  return {
    name: pitch + (4 + Math.floor(i / 12)),
    sharp: pitch.includes('♯'),
    hz: 440 * 2 ** ((i - concertA) / 12),
  }
})

// Durations are in quarter notes. Lowercase g is the G below the tonic.
const pitchIndex: Record<string, number> = { g: 7, C: 12, D: 14, E: 16, F: 17, G: 19, A: 21 }
function theme(score: string) {
  return score
    .split(' ')
    .map((token) => ({ key: pitchIndex[token[0]], beats: Number(token.slice(1) || 1) }))
}
// Mozart, K.265, autograph manuscript (1781), theme, melody only.
const opening = 'C C G G A A G2 F F E E D D C2'
const middle = 'G G F F E E D2'
// Beethoven, Symphony 9, Op.125, Schott full score (1826), finale theme in C.
const joy = 'E E F G G F E D C C D E'
const ending = 'D1.5 C0.5 C2'
export const songs = [
  {
    name: 'Mozart · Ah, vous dirai-je, Maman',
    bpm: 78,
    beats: 48,
    notes: theme([opening, middle, middle, opening].join(' ')),
  },
  {
    name: 'Beethoven · Ode to Joy',
    bpm: 84,
    beats: 64,
    notes: theme(
      [
        joy,
        'E1.5 D0.5 D2',
        joy,
        ending,
        'D D E C D E0.5 F0.5 E C D E0.5 F0.5 E D C D g2',
        joy,
        ending,
      ].join(' '),
    ),
  },
]
