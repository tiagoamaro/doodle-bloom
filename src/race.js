const raceGame = (() => {
  const byId = (id) => document.getElementById(id)
  const lanes = [...document.querySelectorAll('.lane')]
  const die = byId('die'),
    face = byId('face'),
    body = document.body

  const fresh = () => ({ places: [0, 0], value: 1, turn: 0, won: false })
  let match = fresh(),
    beforeRoll = null,
    backup = null,
    busy = false,
    epoch = 0
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const finish = 18
  function locate(el, i) {
    el.style.setProperty('--x', Math.min(i, finish - i))
    el.style.setProperty('--y', i < 9 ? 0 : i === 9 ? 0.65 : 1.3)
  }
  // Opposite faces sum to seven. Rotate the cube by the inverse of a face pose.
  const poses = [
    [0, 0],
    [0, 90],
    [90, 0],
    [-90, 0],
    [0, -90],
    [0, 180],
  ]
  poses.forEach(([x, y], index) => {
    const side = document.createElement('b')
    side.textContent = index + 1
    side.style.transform =
      'rotateY(' + y + 'deg) rotateX(' + x + 'deg) translateZ(calc(var(--d) / 2))'
    face.append(side)
  })
  function angle(x, y) {
    return 'rotateX(' + x + 'deg) rotateY(' + y + 'deg)'
  }
  function rest(value) {
    const [x, y] = poses[value - 1]
    return angle(-x - 10, -y + 13)
  }
  const rollDuration = 1050
  function tumble(value) {
    const [x, y] = poses[value - 1]
    const from = poses[match.value - 1]
    // Two forward turns and one sideways turn keep the result on the same beat.
    const targetX = 720 - x - 10,
      targetY = 360 - y + 13
    face.style.transform = rest(value)
    if (reduced.matches) return
    face.animate(
      [
        { transform: angle(-from[0] - 10, -from[1] + 13) },
        { transform: angle(targetX - 42, targetY - 30), offset: 0.79 },
        { transform: angle(targetX + 7, targetY + 5), offset: 0.92 },
        { transform: angle(targetX, targetY) },
      ],
      { duration: rollDuration, easing: 'cubic-bezier(.24,.48,.45,1)' },
    )
    face.parentElement.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-48%)', offset: 0.35 },
        { transform: 'translateY(0)', offset: 0.7 },
        { transform: 'translateY(-11%)', offset: 0.82 },
        { transform: 'translateY(0)' },
      ],
      { duration: rollDuration },
    )
  }
  for (const lane of lanes) {
    for (let i = 0; i <= finish; i++) {
      const tile = document.createElement('span')
      tile.className = 'tile'
      locate(tile, i)
      lane.append(tile)
    }
  }
  function paint() {
    lanes.forEach((lane, p) => {
      locate(lane.firstElementChild, match.places[p])
      Array.from(lane.children)
        .slice(1)
        .forEach((t, i) => t.classList.toggle('visited', i < match.places[p]))
      lane.classList.toggle('current', match.turn === p)
      lane.classList.toggle('won', match.won && match.turn === p)
      lane.firstElementChild.alt = (p ? 'Puppy' : 'Cat') + ', ' + match.places[p] + ' of ' + finish
    })
    die.hidden = match.won
    die.disabled = busy || !!backup
    help.disabled = busy && !backup
    die.classList.toggle('dog', !!match.turn)
    die.firstElementChild.src = match.turn ? 'dog.webp' : 'cat.webp'
    die.setAttribute('aria-label', match.turn ? 'Roll for puppy' : 'Roll for cat')
    if (!busy) face.style.transform = rest(match.value)
    reset.style.removeProperty('right')
    reset.style.removeProperty('transform')
    if (match.won) {
      reset.style.right = '50%'
      reset.style.transform = 'translateX(50%)'
    }
  }
  let flipAnimation
  async function handoff(next, token) {
    if (reduced.matches) {
      match.turn = next
      return
    }
    const pose = (angle) => 'perspective(760px) rotate(2deg) rotateY(' + angle + 'deg)'
    die.classList.add('flipping')
    // Swap the animal, turn color and cube together when the panel is edge-on.
    for (const [start, end, easing] of [
      [0, 90, 'ease-in'],
      [-90, 0, 'ease-out'],
    ]) {
      flipAnimation = die.animate([{ transform: pose(start) }, { transform: pose(end) }], {
        duration: 250,
        easing,
        fill: 'forwards',
      })
      await flipAnimation.finished.catch(() => {})
      if (token !== epoch) return
      flipAnimation.cancel()
      if (end === 90) {
        match.turn = next
        paint()
      }
    }
    die.classList.remove('flipping')
    flipAnimation = null
  }
  async function roll(count) {
    if (busy || match.won) return
    const token = epoch,
      p = match.turn
    beforeRoll = { ...match, places: match.places.slice() }
    busy = true
    paint()
    pop(340)
    tumble(count)
    await pause(reduced.matches ? 120 : rollDuration)
    if (token !== epoch) return
    match.value = count
    pop(280)
    await pause(390)
    for (let i = 0; i < count && match.places[p] < finish; i++) {
      if (token !== epoch) return
      match.places[p]++
      paint()
      pop(370 + 95 * i)
      if (!reduced.matches)
        lanes[p].firstElementChild.animate(
          [
            { transform: 'none' },
            { transform: 'translateY(-24%) rotate(8deg)' },
            { transform: 'none' },
          ],
          { duration: 385 },
        )
      await pause(415)
    }
    if (token !== epoch) return
    match.won = match.places[p] === finish
    if (match.won) {
      celebrate()
      pop(830)
    } else await handoff(1 - p, token)
    if (token !== epoch) return
    beforeRoll = null
    busy = false
    paint()
  }
  function clearRace() {
    flipAnimation?.cancel()
    flipAnimation = null
    die.classList.remove('flipping')
    face.parentElement.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    epoch++
    busy = false
    confetti.replaceChildren()
    if (backup || beforeRoll) match = backup || beforeRoll
    beforeRoll = null
    backup = null
    body.classList.remove('demo')
    help.setAttribute('aria-label', 'Show how to play')
    paint()
  }
  async function demonstrate() {
    if (backup) return clearRace()
    if (busy) return
    backup = match
    match = fresh()
    match.places = [9, 10]
    paint()
    confetti.replaceChildren()
    body.classList.add('demo')
    help.setAttribute('aria-label', 'Close tutorial')
    const token = ++epoch
    for (const count of [4, 6, 5]) {
      await pause(850)
      if (epoch !== token) return
      await roll(count)
      if (epoch !== token) return
    }
    await pause(1900)
    if (epoch === token) clearRace()
  }
  die.onclick = () => roll(1 + Math.floor(Math.random() * 6))
  function restart() {
    beforeRoll = null
    backup = null
    match = fresh()
    clearRace()
    pop(320)
  }
  return { demo: demonstrate, reset: restart, stop: clearRace, start: paint }
})()
