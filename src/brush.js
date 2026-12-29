const brushGame = (() => {
  const stage = document.getElementById('brush'),
    tool = document.getElementById('scrubber')
  const pals = [...stage.querySelectorAll('.pal')],
    teeth = []
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let phase = 'snack',
    cleaned = 0,
    session = 0,
    preview = null,
    drag = null,
    active = false
  const later = (ms, fn) => {
    const id = session
    setTimeout(() => {
      if (id === session && active) fn()
    }, ms)
  }
  const animate = (el, frames, ms) => {
    if (!reduced.matches) el.animate(frames, { duration: ms, easing: 'ease-in-out' })
  }
  pals.forEach((pal, p) => {
    pal.insertAdjacentHTML(
      'beforeend',
      `
   <svg class="brows" viewBox="0 0 150 30"><path d="M5 23Q22 24 36 7M114 7Q129 24 145 23"/></svg>
   <svg class="mood" viewBox="0 0 100 60"><path/></svg>
   <img class="snack" src="apple.webp" alt="">
   <div class="teeth"></div>`,
    )
    for (let i = 0; i < 4; i++) {
      const tooth = document.createElement('button'),
        id = teeth.length
      tooth.setAttribute('aria-label', (p ? 'Puppy' : 'Kitten') + ' tooth ' + (i + 1))
      tooth.innerHTML =
        '<svg viewBox="0 0 60 60"><path fill="#eaa43c" d="M8 19Q6 5 21 8T33 16Q47 14 42 28T22 33Q10 42 8 19Z"/><circle fill="#ae6735" cx="38" cy="45" r="7"/><circle fill="#b1703c" cx="16" cy="22" r="5"/><circle fill="#ce8737" cx="48" cy="10" r="4"/></svg>'
      tooth.onclick = (e) => {
        if (!e.detail && !preview && phase === 'clean') polish(id)
      }
      teeth.push(tooth)
      pal.querySelector('.teeth').append(tooth)
    }
  })
  function draw() {
    stage.dataset.phase = phase
    for (const pal of pals) {
      pal
        .querySelector('.mood path')
        .setAttribute(
          'd',
          phase === 'oops'
            ? 'M14 39 Q49 1 86 39 Q50 18 14 39Z'
            : 'M16 9 Q50 20 84 9 C79 65 21 65 16 9Z',
        )
    }
    teeth.forEach((t, i) => {
      const done = !!(cleaned & (1 << i))
      t.classList.toggle('shiny', done)
      t.setAttribute('aria-pressed', done)
      t.tabIndex = done || preview ? -1 : 0
    })
    pals.forEach((pal, i) => {
      const mask = i ? 240 : 15
      pal.classList.toggle('happy', (cleaned & mask) === mask)
    })
  }
  function position(x, y) {
    tool.style.left = x + 'px'
    tool.style.top = y + 'px'
    tool.classList.toggle('flip', x > innerWidth * 0.62)
  }
  function center(i) {
    const r = teeth[i].getBoundingClientRect()
    return [r.left + r.width / 2, r.top + r.height / 2]
  }
  function hint() {
    if (phase !== 'clean' || !active) return
    const n = teeth.findIndex((_, i) => !(cleaned & (1 << i)))
    if (n < 0) return
    const [x, y] = center(n)
    position(x, y + teeth[n].offsetHeight * 0.88)
    animate(
      tool,
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-24%) rotate(-9deg)' },
        { transform: 'translateY(0)' },
      ],
      670,
    )
  }
  function sparkle(x, y) {
    if (reduced.matches) return
    for (let n = 0; n < 8; n++) {
      const bubble = document.createElement('span')
      bubble.className = 'foam'
      const size = 7 + Math.random() * 18
      Object.assign(bubble.style, {
        left: x + 'px',
        top: y + 'px',
        width: size + 'px',
        height: size + 'px',
      })
      stage.append(bubble)
      const dx = Math.random() * 110 - 55,
        dy = 30 + Math.random() * 80
      bubble
        .animate(
          [
            { transform: 'scale(.2)' },
            { transform: 'translate(' + dx / 2 + 'px,-' + dy / 2 + 'px)', opacity: 1 },
            { transform: 'translate(' + dx + 'px,-' + dy + 'px) scale(.4)', opacity: 0 },
          ],
          { duration: 580 },
        )
        .finished.then(
          () => bubble.remove(),
          () => bubble.remove(),
        )
    }
  }
  function polish(i) {
    if (phase !== 'clean' || cleaned & (1 << i)) return
    const [x, y] = center(i)
    cleaned |= 1 << i
    draw()
    sparkle(x, y)
    pop(400 + (i % 4) * 75)
    if (!drag) {
      position(x, y)
      animate(
        tool,
        [{ transform: 'translateX(-8%)' }, { transform: 'translateX(6%)' }, { transform: 'none' }],
        250,
      )
    }
    const who = i < 4 ? 0 : 1
    if (pals[who].classList.contains('happy'))
      animate(
        pals[who],
        [
          { transform: 'none' },
          { transform: 'translateY(-4%) rotate(-3deg)' },
          { transform: 'none' },
        ],
        470,
      )
    if (cleaned === 255) {
      phase = 'yay'
      drag = null
      draw()
      celebrate()
      later(240, () => pop(660))
      later(480, () => pop(880))
      if (preview) later(1800, restore)
    }
  }
  function begin() {
    if (!active) return
    session++
    drag = null
    phase = 'snack'
    cleaned = 0
    stage.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    confetti.replaceChildren()
    draw()
    pals.forEach((pal, p) => {
      const food = pal.querySelector('.snack')
      animate(
        food,
        [
          { transform: 'translateY(83%) rotate(-15deg)' },
          { transform: 'none', offset: 0.32 },
          { transform: 'scale(.67)', offset: 0.54 },
          { transform: 'scale(.36)', offset: 0.77 },
          { transform: 'scale(0)' },
        ],
        1900,
      )
      later(420 + p * 110, () =>
        animate(
          pal.querySelector('.mood'),
          Array.from({ length: 7 }, (_, j) => ({
            transform: 'scaleY(' + (j % 2 ? 0.13 : 1) + ')',
          })),
          1320,
        ),
      )
    })
    for (const ms of [560, 1010, 1460]) later(ms, () => pop(270))
    later(1900, () => {
      phase = 'oops'
      draw()
      pals.forEach((el, p) =>
        animate(
          el,
          [
            { transform: 'none' },
            { transform: 'rotate(' + (p ? 5 : -5) + 'deg) translateY(3%)' },
            { transform: 'none' },
          ],
          1050,
        ),
      )
      pop(175)
    })
    later(3100, () => {
      phase = 'clean'
      draw()
      hint()
      if (preview) teeth.forEach((_, i) => later(550 + 470 * i, () => polish(i)))
    })
  }
  function restore() {
    if (!preview) return
    session++
    cleaned = preview.cleaned
    phase = preview.phase
    preview = null
    document.body.classList.remove('demo')
    help.setAttribute('aria-label', 'Show how to play')
    confetti.replaceChildren()
    stage.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    draw()
    hint()
  }
  function demo() {
    if (preview) return restore()
    preview = { phase: phase === 'yay' ? 'yay' : 'clean', cleaned }
    document.body.classList.add('demo')
    help.setAttribute('aria-label', 'Close tutorial')
    begin()
  }
  function scrub(e) {
    const x = e.clientX,
      y = e.clientY
    const steps = Math.ceil(Math.hypot(x - drag.x, y - drag.y) / 12) || 1
    teeth.forEach((t, i) => {
      if (!drag || phase !== 'clean') return
      const r = t.getBoundingClientRect()
      for (let n = 1; n <= steps; n++) {
        const px = drag.x + ((x - drag.x) * n) / steps,
          py = drag.y + ((y - drag.y) * n) / steps
        if (px >= r.left - 2 && px <= r.right + 2 && py >= r.top - 8 && py <= r.bottom + 8) {
          polish(i)
          break
        }
      }
    })
    if (phase === 'clean') {
      drag = { id: e.pointerId, x, y }
      position(x, y)
    }
  }
  stage.onpointerdown = (e) => {
    if (!active || !e.isPrimary || preview || phase !== 'clean') return
    stage.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    scrub(e)
  }
  stage.onpointermove = (e) => {
    if (drag?.id === e.pointerId) scrub(e)
  }
  stage.onlostpointercapture = () => {
    drag = null
    later(360, () => {
      if (!drag) hint()
    })
  }
  window.addEventListener('resize', () => {
    if (active && !drag) hint()
  })
  return {
    start() {
      active = true
      if (phase === 'snack' || phase === 'oops') begin()
      else hint()
    },
    stop() {
      active = false
      session++
      drag = null
      restore()
    },
    reset() {
      restore()
      begin()
    },
    demo,
  }
})()
