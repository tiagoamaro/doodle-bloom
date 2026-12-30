import type { Game } from '../../shared/game.ts'
import { starIcon } from '../../shared/stars.ts'
import { pop, celebrate, enabled, ctx } from '../../shared/effects.ts'
import { find, help, confetti } from '../../shared/dom.ts'
export function mount(): Game {
  const deck = find('#deck'),
    points = find('#points'),
    levels = find('#difficulty')
  const names = [
    'Kitten',
    'Puppy',
    'Capybara',
    'Toucan',
    'Jaguar',
    'Tree frog',
    'Macaw',
    'Sloth',
    'Pink river dolphin',
    'Marmoset',
    'Elephant',
    'Zebra',
    'Lion',
    'Butterfly',
  ]
  const pairCounts = [2, 3, 6, 8, 12]
  const previous = new Map<number, Set<number>>()

  // Warm each deck's small clips before the second flip. Use the same audio
  // context as the tap sounds so mobile playback starts with a user gesture.
  const calls = [
    'cat',
    'dog',
    'capybara',
    'toucan',
    'jaguar',
    'frog',
    'macaw',
    'sloth',
    'dolphin',
    'marmoset',
    'elephant',
    'zebra',
    'lion',
  ]
  const clips = new Map<number, Promise<ArrayBuffer | null>>()
  let voice: AudioBufferSourceNode | null = null,
    request = 0
  function loadCall(id: number) {
    if (!clips.has(id)) {
      clips.set(
        id,
        fetch('calls/' + calls[id] + '.mp3')
          .then((r) => {
            if (!r.ok) throw Error('Missing call')
            return r.arrayBuffer()
          })
          .catch(() => {
            clips.delete(id)
            return null
          }),
      )
    }
    return clips.get(id)
  }
  function quiet() {
    request++
    if (voice) {
      voice.stop()
      voice.disconnect()
      voice = null
    }
  }
  find<HTMLButtonElement>('#sound').addEventListener('click', quiet)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) quiet()
  })
  async function callAnimal(id: number) {
    quiet()
    if (!enabled || !ctx || document.hidden) return
    const token = request
    try {
      const data = await loadCall(id)
      if (!data) throw Error('Call unavailable')
      const buffer = await ctx.decodeAudioData(data.slice(0))
      if (token !== request || !enabled) return
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.onended = () => {
        source.disconnect()
        if (voice === source) voice = null
      }
      voice = source
      source.start()
    } catch {
      if (token === request) pop(760)
    }
  }
  let level = 0,
    state: ReturnType<typeof fresh>,
    backup: ReturnType<typeof fresh> | null = null,
    timer: number
  try {
    const i = Number(localStorage.getItem('memory-level'))
    if (Number.isInteger(i) && pairCounts[i]) level = i
  } catch {}
  const choices = pairCounts.map((count, i) => {
    const b = document.createElement('button')
    b.setAttribute('aria-label', 'Level ' + (i + 1) + ', ' + count * 2 + ' cards')
    b.innerHTML = starIcon(i)
    b.onclick = () => {
      if (backup || level === i) return
      level = i
      try {
        localStorage.setItem('memory-level', String(level))
      } catch {}
      reset()
    }
    levels.append(b)
    return b
  })
  const labels = ['cat', 'dog'].map((name) => {
    const panel = document.createElement('div')
    panel.innerHTML = '<img alt="" src="' + name + '.webp"><strong></strong>'
    points.append(panel)
    return panel
  })
  function shuffle(items: number[]) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[items[i], items[j]] = [items[j], items[i]]
    }
    return items
  }
  function deal() {
    const count = pairCounts[level]
    // Reserve elephant, zebra and lion for the largest board.
    const pool = shuffle(Array.from({ length: level === 4 ? calls.length : 10 }, (_, i) => i))
    const animals = pool.slice(0, count)
    const last = previous.get(level)
    if (last && animals.every((id) => last.has(id))) animals[count - 1] = pool[count]
    previous.set(level, new Set(animals))
    return shuffle([...animals, ...animals])
  }
  function fresh(demo = false) {
    const cards = demo ? [0, 1, 1, 0] : deal()
    return {
      cards,
      owners: cards.map(() => -1),
      turn: 0,
      scores: [0, 0],
      open: [] as number[],
      done: false,
    }
  }
  function draw() {
    const n = backup ? 0 : level
    choices.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)))
    levels.hidden = !!backup
    deck.style.setProperty('--cols', String([2, 3, 4, 4, 6][n]))
    deck.style.setProperty('--rows', String([2, 2, 3, 4, 4][n]))
    new Set(state.cards).forEach(loadCall)
    deck.replaceChildren()
    state.cards.forEach((id, i) => {
      const b = document.createElement('button')
      b.innerHTML = '<span><b></b><em></em></span>'
      const face = find('em', b)
      if (id < 2) face.style.backgroundImage = 'url(' + (id ? 'dog' : 'cat') + '.webp)'
      else {
        face.className = 'wild'
        face.style.backgroundPosition =
          (((id - 2) % 4) * 100) / 3 + '% ' + Math.floor((id - 2) / 4) * 50 + '%'
      }
      b.onclick = () => {
        if (!backup) flip(i)
      }
      deck.append(b)
    })
    paint()
  }
  function paint() {
    const { done, scores, turn, open, owners, cards } = state
    points.classList.toggle('finished', done)
    labels.forEach((p, i) => {
      p.classList.toggle('turn', !done && turn === i)
      p.classList.toggle('winner', done && scores[i] >= scores[1 - i])
      p.lastElementChild!.textContent = String(scores[i])
      p.setAttribute(
        'aria-label',
        names[i] +
          ', ' +
          scores[i] +
          (scores[i] === 1 ? ' pair' : ' pairs') +
          (done ? (scores[i] >= scores[1 - i] ? ', winner' : '') : turn === i ? ', your turn' : ''),
      )
    })
    deck.querySelectorAll('button').forEach((b, i) => {
      const up = owners[i] >= 0 || open.includes(i)
      b.classList.toggle('up', up)
      b.dataset.owner = String(owners[i])
      b.disabled = up || !!backup
      b.setAttribute(
        'aria-label',
        (up ? names[cards[i]] : 'Card ' + (i + 1)) +
          (owners[i] >= 0 ? ' matched by ' + names[owners[i]] : ''),
      )
    })
  }
  function flip(i: number) {
    const s = state
    if (s.done || s.open.length === 2 || s.open.includes(i) || s.owners[i] >= 0) return
    s.open.push(i)
    paint()
    pop(s.open.length === 1 ? 410 : 520)
    if (s.open.length < 2) return
    const [a, b] = s.open,
      match = s.cards[a] === s.cards[b]
    timer = window.setTimeout(settle, match ? 620 : 1350)
  }
  function settle(animate = true) {
    const s = state,
      [a, b] = s.open
    if (s.cards[a] === s.cards[b]) {
      s.owners[a] = s.owners[b] = s.turn
      s.scores[s.turn]++
      if (animate) callAnimal(s.cards[a])
      s.done = s.owners.every((v) => v >= 0)
    }
    s.open = []
    s.turn = 1 - s.turn
    paint()
    if (s.done && animate) {
      celebrate()
    }
    if (backup) timer = window.setTimeout(s.done ? stop : step, s.done ? 2000 : 750)
  }
  let sequence: number[]
  function step() {
    const i = sequence.shift()!
    deck.children[i].classList.add('tap')
    timer = window.setTimeout(() => {
      deck.children[i].classList.remove('tap')
      flip(i)
      if (state.open.length === 1) timer = window.setTimeout(step, 850)
    }, 550)
  }
  function stop() {
    quiet()
    if (!backup && state.open.length === 2) {
      clearTimeout(timer)
      settle(false)
    }
    if (!backup) return
    clearTimeout(timer)
    state = backup
    backup = null
    document.body.classList.remove('demo')
    help.setAttribute('aria-label', 'Show how to play')
    confetti.replaceChildren()
    draw()
  }
  function demo() {
    if (backup) return stop()
    if (state.open.length === 2) return
    quiet()
    backup = state
    state = fresh(true)
    document.body.classList.add('demo')
    help.setAttribute('aria-label', 'Close tutorial')
    confetti.replaceChildren()
    draw()
    sequence = [0, 1, 1, 2, 0, 3]
    timer = window.setTimeout(step, 550)
  }
  function reset() {
    clearTimeout(timer)
    stop()
    confetti.replaceChildren()
    state = fresh()
    draw()
    pop(350)
  }
  state = fresh()
  draw()
  return { reset, stop, demo }
}
