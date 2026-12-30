import type { Game } from '../../shared/game.ts'
import { pop, celebrate, colors } from '../../shared/effects.ts'
import { find, help, reset, confetti } from '../../shared/dom.ts'
export function mount(): Game {
  const cells = find('#cells'),
    paper = find<HTMLCanvasElement>('#paper'),
    paw = find<SVGSVGElement>('#paw')
  type Board = { moves: (number | null)[]; turn: number; done: false | 'tie' | number[] }
  const players = [...document.querySelectorAll('aside')]
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]
  const blank = (): Board => ({ moves: Array(9).fill(null), turn: 0, done: false })
  let game = blank(),
    saved: Board | null = null,
    timer: number
  const buttons = Array.from({ length: 9 }, (_, i) => {
    const b = document.createElement('button')
    b.onclick = () => {
      if (!saved) play(i)
    }
    cells.append(b)
    return b
  })
  function crayon(
    c: CanvasRenderingContext2D,
    color: string,
    w: number,
    point: (t: number) => [number, number],
  ) {
    c.save()
    c.strokeStyle = color
    c.lineCap = 'round'
    c.lineJoin = 'round'
    for (let j = 0; j < 60; j++) {
      let offset = (Math.random() - 0.5) * w
      c.beginPath()
      c.lineWidth = w * (0.045 + 0.08 * Math.random())
      c.globalAlpha = 0.32
      for (let k = 0; k <= 70; k++) {
        let t = k / 70,
          [x, y] = point(t),
          [a, b] = point(t + 0.001),
          d = Math.hypot(a - x, b - y)
        let f = (offset + (Math.random() - 0.5) * w * 0.13) / d
        c.lineTo(x + f * (b - y), y - f * (a - x))
      }
      c.stroke()
    }
    c.restore()
  }
  function line(
    c: CanvasRenderingContext2D,
    color: string,
    w: number,
    x: number,
    y: number,
    a: number,
    b: number,
  ) {
    crayon(c, color, w, (t) => [
      x + (a - x) * t + w * 0.15 * Math.sin(t * 8),
      y + (b - y) * t + w * 0.14 * Math.sin(t * 7),
    ])
  }
  function mark(c: CanvasRenderingContext2D, p: number, x: number, y: number, r: number) {
    c.save()
    c.translate(x, y)
    c.rotate(Math.random() * 0.16 - 0.08)
    if (p === 0) {
      line(c, colors[p], r * 0.34, -r, -r, r * 0.93, r)
      line(c, colors[p], r * 0.34, r, -r * 0.96, -r * 0.95, r * 0.95)
    } else
      crayon(c, colors[p], r * 0.32, (t) => {
        let a = t * 6.55 - 1
        return [Math.cos(a) * r * 0.97 + Math.sin(3 * a) * r * 0.024, Math.sin(a) * r]
      })
    c.restore()
  }
  players.forEach((el, i) =>
    mark(find<HTMLCanvasElement>('canvas', el).getContext('2d')!, i, 120, 120, 92),
  )
  const c = paper.getContext('2d')!,
    pos = (i: number): [number, number] => [220 + (i % 3) * 330, 220 + Math.floor(i / 3) * 330]
  function grid() {
    c.clearRect(0, 0, 1100, 1100)
    for (let n of [385, 715]) {
      line(c, '#435171', 16, n + 4, 60, n - 3, 1040)
      line(c, '#435171', 16, 60, n - 4, 1040, n + 3)
    }
    game.moves.forEach((p, i) => {
      if (p !== null) mark(c, p, ...pos(i), 99)
    })
    update()
  }
  function update() {
    players.forEach((el, i) =>
      el.classList.toggle('active', game.done === 'tie' || i === game.turn),
    )
    buttons.forEach((b, i) => {
      b.setAttribute(
        'aria-label',
        [
          1 + Math.floor(i / 3),
          1 + (i % 3),
          ['Cross', 'Circle'][game.moves[i] ?? -1] ?? 'Empty',
        ].join(', '),
      )
      b.setAttribute('aria-disabled', String(!!(game.done || saved || game.moves[i] !== null)))
    })
  }
  function finish() {
    if (!game.done) return
    if (game.done !== 'tie') {
      let [a, , b] = game.done,
        [x, y] = pos(a),
        [u, v] = pos(b)
      c.globalCompositeOperation = 'destination-over'
      line(
        c,
        '#ffda51',
        82,
        x - (u - x) * 0.19,
        y - (v - y) * 0.19,
        u + (u - x) * 0.19,
        v + (v - y) * 0.19,
      )
      c.globalCompositeOperation = 'source-over'
    }
    reset.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.19) rotate(-20deg)' },
        { transform: 'scale(1)' },
      ],
      { duration: 700, iterations: 3 },
    )
  }
  function play(i: number) {
    if (game.done || game.moves[i] !== null) return
    let p = game.turn
    game.moves[i] = p
    mark(c, p, ...pos(i), 99)
    game.done =
      lines.find((row) => row.every((n) => game.moves[n] === p)) ||
      (!game.moves.includes(null) && 'tie')
    if (!game.done) game.turn = 1 - p
    else if (game.done !== 'tie') celebrate()
    pop(game.done ? 760 : p ? 360 : 510)
    update()
    finish()
  }
  function stopDemo() {
    paw.style.display = 'none'
    for (const el of [paw, ...players]) {
      el.classList.remove('cheer')
      el.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    }
    clearTimeout(timer)
    buttons.forEach((b) => b.classList.remove('hint'))
    confetti.replaceChildren()
    if (saved) game = saved
    saved = null
    document.body.classList.remove('demo')
    help.setAttribute('aria-label', 'Show how to play')
    grid()
    finish()
  }
  function demo() {
    if (saved) return stopDemo()
    saved = game
    game = blank()
    grid()
    confetti.replaceChildren()
    pop(410)
    document.body.classList.add('demo')
    help.setAttribute('aria-label', 'Close tutorial')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    function hop(img: HTMLImageElement, times = 1) {
      if (!reduced)
        img.animate(
          [
            { transform: 'none' },
            { transform: 'translateY(-10%) rotate(-6deg)' },
            { transform: 'rotate(5deg)' },
            { transform: 'none' },
          ],
          { duration: 560, iterations: times, easing: 'ease-in-out' },
        )
    }
    function step(n: number) {
      const i = [0, 3, 1, 4, 2][n],
        p = game.turn
      const avatar = find<HTMLImageElement>('img', players[p])
      hop(avatar)
      const from = avatar.getBoundingClientRect(),
        to = buttons[i].getBoundingClientRect()
      const dx = from.x + from.width / 2 - to.x - to.width / 2,
        dy = from.y + from.height / 2 - to.y - to.height / 2
      buttons[i].classList.add('hint')
      Object.assign(paw.style, {
        display: 'block',
        fill: p ? '#578bf4' : '#ff7654',
        left: to.x + to.width / 2 + 'px',
        top: to.y + to.height / 2 + 'px',
        transform: 'translate(-50%,-50%)',
      })
      if (!reduced)
        paw.animate(
          [
            {
              transform: 'translate(-50%,-50%) translate(' + dx + 'px,' + dy + 'px) scale(.5)',
              opacity: 0,
            },
            {
              transform:
                'translate(-50%,-50%) translate(' +
                dx * 0.5 +
                'px,' +
                (dy * 0.5 - 36) +
                'px) rotate(' +
                (p ? -18 : 18) +
                'deg)',
              opacity: 1,
              offset: 0.48,
            },
            { transform: 'translate(-50%,-50%) scale(1.15)', offset: 0.8 },
            { transform: 'translate(-50%,-50%) scale(.73)' },
          ],
          { duration: 850, easing: 'ease-in-out', fill: 'forwards' },
        )
      timer = window.setTimeout(() => {
        paw.style.display = 'none'
        paw.getAnimations().forEach((a) => a.cancel())
        buttons[i].classList.remove('hint')
        play(i)
        if (n === 4) {
          players.forEach((el) => {
            el.classList.add('active', 'cheer')
            hop(find<HTMLImageElement>('img', el), 3)
          })
          timer = window.setTimeout(stopDemo, 2800)
        } else timer = window.setTimeout(() => step(n + 1), 740)
      }, 870)
    }
    step(0)
  }
  function restart() {
    saved = null
    game = blank()
    stopDemo()
    pop(310)
  }
  grid()
  return {
    demo,
    reset: restart,
    stop() {
      if (saved) stopDemo()
    },
  }
}
