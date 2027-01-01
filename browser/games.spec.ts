import { test, expect, type Locator, type Page } from '@playwright/test'

async function center(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Missing bounding box for ' + locator)
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}
async function touchInput(page: Page) {
  const session = await page.context().newCDPSession(page)
  return (
    type: 'touchStart' | 'touchMove' | 'touchEnd',
    touchPoints: { x: number; y: number; id?: number }[],
  ) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
}

test.beforeEach(async ({ page, context }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto('/')
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('#chooseGrid')).toBeVisible()
})

test('all twelve games open offline, demonstrate, reset and return home', async ({ page }) => {
  const menu = page.locator('#chest button')
  await expect(menu).toHaveCount(12)
  for (const button of await menu.all()) {
    const game = (await button.getAttribute('id'))!.slice('choose'.length).toLowerCase()
    await test.step(game, async () => {
      await button.tap()
      await expect(page.locator('body')).toHaveAttribute('data-view', game)
      await page.locator('#help').tap()
      await expect(page.locator('body')).toHaveClass(/demo/)
      await page.keyboard.press('Escape')
      await expect(page.locator('body')).not.toHaveClass(/demo/)
      await page.locator('#reset').tap()
      await page.locator('#home').tap()
      await expect(button).toBeVisible()
    })
  }
})

test('starting help during the final meal keeps the tutorial food visible', async ({ page }) => {
  await page.locator('#chooseFeed').tap()
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 1000))
  for (let i = 0; i < 5; i++) {
    const food = await page.locator('.wish img').getAttribute('alt')
    await page.locator('[data-food="' + food + '"]').press('Enter')
    if (i < 4) await page.clock.runFor(1200)
  }
  await page.locator('#help').press('Enter')
  await page.clock.runFor(1200)
  await expect(page.locator('.hint-food')).toBeVisible()
  await page.clock.runFor(1500)
  await expect(page.locator('#feed')).toHaveClass(/complete/)
})

for (const game of ['Dress', 'Piano']) {
  test(game + ' labels the tutorial toggle', async ({ page }) => {
    await page.locator('#choose' + game).tap()
    const help = page.locator('#help')
    await help.tap()
    await expect(help).toHaveAccessibleName('Close tutorial', { timeout: 1000 })
    await help.tap()
    await expect(help).toHaveAccessibleName('Show how to play')
  })
}

test('animal calls load when Memory opens and the deck survives a return home', async ({
  page,
}) => {
  const calls = () =>
    page.evaluate(
      () =>
        performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.mp3'))
          .length,
    )
  expect(await calls()).toBe(0)
  await page.locator('#chooseMemory').tap()
  await expect.poll(calls).toBeGreaterThan(0)
  await page.locator('#deck button').first().tap()
  await page.locator('#home').tap()
  await page.locator('#chooseMemory').tap()
  await expect(page.locator('#deck button').first()).toBeDisabled()
})

test('Orchard can demonstrate and restart after the fifth catch', async ({ page }) => {
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 1000))
  await page.locator('#chooseApples').press('Enter')
  const fruit = page.locator('#fruit')
  const field = await center(page.locator('#orchard'))
  async function catchApple() {
    const apple = await center(fruit)
    await page.touchscreen.tap(apple.x, field.y)
    await page.clock.runFor(5000)
  }
  await page.clock.runFor(700)
  for (let i = 0; i < 5; i++) await catchApple()
  const harvest = page.locator('#harvest')
  await expect(harvest).toHaveAccessibleName(/5 of 5/)
  await page.locator('#help').press('Enter')
  await page.clock.runFor(9000)
  await expect(page.locator('body')).not.toHaveClass(/demo/)
  await expect(harvest).toHaveAccessibleName(/5 of 5/)
  await page.locator('#reset').press('Enter')
  await catchApple()
  await expect(harvest).toHaveAccessibleName(/1 of 5/)
})

test('Race cancels a roll on reset and passes the next turn', async ({ page }) => {
  await page.locator('#chooseRace').tap()
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 1000))
  const die = page.locator('#die')
  await die.press('Enter')
  // Even a one, the shortest roll, is still tumbling.
  await page.clock.runFor(300)
  await expect(die).toBeDisabled()
  await page.locator('#reset').press('Enter')
  await page.clock.runFor(4000)
  await expect(page.getByRole('img', { name: 'Cat, 0 of 36' })).toBeVisible()
  await expect(die).toHaveAccessibleName('Roll for cat')
  await die.press('Enter')
  await page.clock.runFor(4000)
  await expect(die).toHaveAccessibleName('Roll for puppy')
  await expect(die).toBeEnabled()
})

test('Race closes its demo while bubbles float and restores the match', async ({ page }) => {
  await page.locator('#chooseRace').tap()
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 1000))
  await page.locator('#help').press('Enter')
  const bubble = page.locator('#race .bubble')
  const step = 50
  const longestDemo = 15000
  for (let elapsed = 0; elapsed < longestDemo && !(await bubble.count()); elapsed += step)
    await page.clock.runFor(step)
  await expect(bubble.first()).toBeVisible()
  await page.locator('#help').press('Enter')
  await page.clock.runFor(longestDemo)
  await expect(page.locator('body')).not.toHaveClass(/demo/)
  await expect(bubble).toHaveCount(0)
  await expect(page.getByRole('img', { name: 'Cat, 0 of 36' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Puppy, 0 of 36' })).toBeVisible()
  await expect(page.locator('#die')).toBeEnabled()
})

test('a Race hop starts where the racer was standing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('#chooseRace').tap()
  await expect(page.locator('#race')).toBeVisible()
  await expect(page.locator('.lifted-toy')).toHaveCount(0)
  const cat = page.locator('#race .racer').first()
  const standing = await center(cat)
  await page.locator('#die').press('Enter')
  const takeoff = await cat.evaluate(async (el) => {
    while (!el.getAnimations().length) await new Promise(requestAnimationFrame)
    const [hop] = el.getAnimations()
    hop.pause()
    hop.currentTime = 0
    const box = el.getBoundingClientRect()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  })
  expect(takeoff.x).toBeCloseTo(standing.x, 0)
  expect(takeoff.y).toBeCloseTo(standing.y, 0)
})

test('the Race die stays on screen at every shape', async ({ page }) => {
  await page.locator('#chooseRace').tap()
  for (const [width, height] of [
    [320, 568],
    [700, 700],
    [768, 800],
    [768, 1024],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('#die')).toBeInViewport({ ratio: 1 })
  }
})

test('drag a meal, then finish with the keyboard', async ({ page }) => {
  await page.locator('#chooseFeed').tap()
  async function choice() {
    const food = await page.locator('.wish img').getAttribute('alt')
    return page.locator('[data-food="' + food + '"]')
  }
  // A real touch drag may suppress click, unlike a mouse click or keyboard event.
  const touch = await touchInput(page)
  await touch('touchStart', [await center(await choice())])
  await touch('touchMove', [await center(page.locator('.guest'))])
  await touch('touchEnd', [])
  await expect(page.locator('.fed')).toHaveCount(1)
  for (let count = 2; count <= 5; count++) {
    await (await choice()).press('Enter')
    await expect(page.locator('.fed')).toHaveCount(count)
  }
  await expect(page.locator('#feed')).toHaveClass(/complete/)
})

test('movement waits for input and the demo returns to the saved position', async ({ page }) => {
  await page.locator('#choosePlatform').tap()
  await page.locator('[data-pet=dog]').tap()
  const progress = () =>
    page.locator('.race-progress').evaluate((el) => parseFloat((el as HTMLElement).style.width))
  await expect(page.locator('.hurdle.cloud').first()).toBeAttached()
  await page.waitForTimeout(180)
  expect(await progress()).toBe(0)
  await page.keyboard.down('ArrowRight')
  await expect.poll(progress).toBeGreaterThan(2)
  await page.keyboard.up('ArrowRight')
  const saved = await progress()
  await page.locator('#help').tap()
  await expect(page.locator('body')).toHaveClass(/demo/)
  await expect(page.locator('body')).not.toHaveClass(/demo/, { timeout: 20000 })
  expect(await progress()).toBe(saved)
  await page.keyboard.down('ArrowLeft')
  await expect.poll(progress).toBeLessThan(saved)
  await page.keyboard.up('ArrowLeft')
  const stopped = await progress()
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('.course')).toHaveClass(/airborne/)
  expect(await progress()).toBe(stopped)
})

test('two fingers can hold a direction and jump together', async ({ page }) => {
  await page.locator('#choosePlatform').tap()
  await page.locator('[data-pet=cat]').tap()
  const touch = await touchInput(page)
  const right = { ...(await center(page.locator('[data-direction="1"]'))), id: 1 }
  const jump = { ...(await center(page.locator('.jump-arrow'))), id: 2 }
  await touch('touchStart', [right])
  const course = page.locator('.course')
  await expect(course).toHaveClass(/waiting/)
  await touch('touchStart', [right, jump])
  await expect(course).toHaveClass(/airborne/)
  await expect(course).toHaveClass(/walking/)
  await touch('touchEnd', [])
  await expect(course).not.toHaveClass(/walking/)
  await page.locator('#reset').tap()
  await expect(page.locator('.pick-pet')).toBeVisible()
})

test('shelves show whole boards and leave room for the play buttons', async ({ page }) => {
  const boards = page.locator('#chest .board-art')
  await expect(boards).toHaveCount(12)
  for (const board of await boards.all()) {
    await expect(board).toBeInViewport({ ratio: 1 })
    await expect(board).toHaveCSS('clip-path', 'none')
    const gap = await board.evaluate((el) => {
      const slot = el.parentElement!
      const play = getComputedStyle(slot, '::after')
      return (
        slot.getBoundingClientRect().bottom -
        parseFloat(play.bottom) -
        parseFloat(play.height) -
        el.getBoundingClientRect().bottom
      )
    })
    expect(gap).toBeGreaterThanOrEqual(0)
  }
})

test('both pets eat, keep their progress through a demo and finish brushing', async ({ page }) => {
  await page.locator('#chooseBrush').tap()
  const snacks = page.locator('img.snack')
  const pair = () =>
    snacks.evaluateAll((images) => images.map((image) => (image as HTMLImageElement).src))
  const first = await pair()
  expect(new Set(first).size).toBe(2)
  await page.locator('#reset').tap()
  const second = await pair()
  expect(second[0]).not.toEqual(first[0])
  expect(second[1]).not.toEqual(first[1])
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll<HTMLImageElement>('.snack')).every(
      (image) => image.naturalWidth > 0,
    ),
  )
  await expect(page.locator('#brush')).toHaveAttribute('data-phase', 'clean')
  const teeth = page.locator('.teeth button')
  await expect(teeth).toHaveCount(16)
  await teeth.first().tap()
  await expect(page.locator('.shiny')).toHaveCount(1)
  await page.locator('#help').tap()
  await page.keyboard.press('Escape')
  await expect(teeth.first()).toHaveAttribute('aria-pressed', 'true')
  for (const target of await page.locator('.kitten .teeth button').all()) {
    await target.press('Enter')
  }
  await expect(page.locator('.kitten')).toHaveClass(/happy/)
  await expect(page.locator('.pup')).not.toHaveClass(/happy/)
  for (const jaw of ['upper', 'lower']) {
    const row = page.locator('.pup .' + jaw)
    const from = await center(row.first())
    const to = await center(row.last())
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(to.x, to.y)
    await page.mouse.up()
  }
  await expect(page.locator('#brush')).toHaveAttribute('data-phase', 'yay')
  await expect(page.locator('.shiny')).toHaveCount(16)
})

test('bake four layers and change the topping offline', async ({ page }) => {
  await page.locator('#chooseCake').tap()
  const bakery = page.locator('#cake')
  const tap = (name: string) => bakery.getByRole('button', { name, exact: true }).tap()
  await tap('Waffle')
  await tap('Grape')
  await tap('Lime')
  await page.locator('#help').tap()
  await page.keyboard.press('Escape')
  await tap('Chocolate')
  await tap('Strawberry')
  await expect(bakery).toHaveClass(/complete/)
  await tap('Mango')
  await expect(
    bakery.getByRole('img', { name: /Grape Waffle.*Lime Waffle.*Strawberry Waffle.*Mango/ }),
  ).toBeVisible()
  await tap('Undo')
  await expect(bakery.getByRole('img', { name: /Mango/ })).toHaveCount(0)
})

test('stack fruit layers and top them with pear offline', async ({ page }) => {
  await page.locator('#chooseCake').tap()
  const bakery = page.locator('#cake')
  for (const name of ['Pineapple', 'Peach', 'Passion fruit', 'Plum', 'Pear']) {
    await bakery.getByRole('button', { name, exact: true }).tap()
  }
  await expect(
    bakery.getByRole('img', { name: /Pineapple.*Peach.*Passion fruit.*Plum.*Pear topping/ }),
  ).toBeVisible()
})

test('mix green, paint and keep the picture through a demo', async ({ page }) => {
  await page.locator('#chooseMixer').tap()
  const paper = page.getByLabel('Finger painting')
  const blank = await paper.screenshot()
  await page.getByLabel('yellow paint').tap()
  await page.getByLabel('blue paint').tap()
  await expect(page.getByLabel('yellow and blue make green')).toBeVisible()
  await paper.tap()
  const painting = await paper.screenshot()
  expect(painting.equals(blank)).toBe(false)
  await page.getByLabel('Paint with puppy').tap()
  const stamped = await paper.screenshot()
  expect(stamped.equals(painting)).toBe(false)
  await page.locator('#help').tap()
  await page.keyboard.press('Escape')
  expect(await paper.screenshot()).toEqual(stamped)
  await page.locator('#reset').tap()
  expect(await paper.screenshot()).toEqual(blank)
})

test('a complete outfit stays on screen without confetti', async ({ page }) => {
  await page.locator('#chooseDress').tap()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const outfit = ['hat', 'necklace', 'shirt', 'gloves', 'pants', 'boots', 'glasses']
  for (const item of outfit) {
    await page.getByRole('button', { name: 'Pirate ' + item, exact: true }).tap()
  }
  await expect(page.locator('.pieces [aria-pressed=true]')).toHaveCount(outfit.length)
  await expect(page.locator('#confetti > *')).toHaveCount(0, { timeout: 500 })
})

test('dress both pets and restore the mixed outfit after a demo', async ({ page }) => {
  await page.locator('#chooseDress').tap()
  const pick = (name: string) => page.getByRole('button', { name, exact: true })
  await pick('Pirate hat').tap()
  await pick('Fashion').tap()
  await pick('Fashion shoes').tap()
  await pick('Puppy').tap()
  await expect(page.locator('.model img')).toHaveAttribute('src', /dog\.webp$/)
  await page.locator('#help').tap()
  await page.keyboard.press('Escape')
  await expect(pick('Fashion shoes')).toHaveAttribute('aria-pressed', 'true')
  await pick('Pirate').tap()
  await expect(pick('Pirate hat')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#reset').tap()
  await expect(page.locator('.pieces [aria-pressed=true]')).toHaveCount(0)
})

test('piano accepts chords and plays alongside either pet', async ({ page }) => {
  await page.locator('#choosePiano').tap()
  const keys = page.locator('.keyboard button')
  await expect(keys).toHaveCount(25)
  await page.locator('.pets button').last().tap()
  await expect(page.locator('.pianist')).toHaveAttribute('src', /\/dog\.webp$/)
  const touch = await touchInput(page)
  await touch('touchStart', [
    { ...(await center(keys.first())), id: 1 },
    { ...(await center(keys.last())), id: 2 },
  ])
  await expect(page.locator('.keyboard .lit')).toHaveCount(2)
  await touch('touchEnd', [])
  for (const choice of await page.locator('.songs button').all()) {
    await choice.tap()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.keyboard .lit')).toHaveCount(1)
    await choice.tap()
    await expect(page.locator('.keyboard .lit')).toHaveCount(0)
  }
})
