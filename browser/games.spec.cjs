const { test, expect } = require('@playwright/test')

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

test('all eight games open offline, demonstrate, reset and return home', async ({ page }) => {
  const menu = page.locator('#chest button')
  await expect(menu).toHaveCount(8)
  for (const button of await menu.all()) {
    const game = (await button.getAttribute('id')).slice('choose'.length).toLowerCase()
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

test('drag a meal, then finish with the keyboard', async ({ page, context }) => {
  await page.locator('#chooseFeed').tap()
  async function choice() {
    const food = await page.locator('.wish img').getAttribute('alt')
    return page.locator('[data-food="' + food + '"]')
  }
  async function center(locator) {
    const box = await locator.boundingBox()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  // A real touch drag may suppress click, unlike a mouse click or keyboard event.
  const session = await context.newCDPSession(page)
  const touch = (type, touchPoints) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints })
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

test('the runner resumes when the tutorial ends', async ({ page }) => {
  await page.locator('#choosePlatform').tap()
  await page.locator('[data-pet=dog]').tap()
  const progress = () => page.locator('.race-progress').evaluate((el) => parseFloat(el.style.width))
  await expect.poll(progress).toBeGreaterThan(0)
  await page.locator('#help').tap()
  await expect(page.locator('body')).toHaveClass(/demo/)
  await expect(page.locator('body')).not.toHaveClass(/demo/, { timeout: 20000 })
  const restored = await progress()
  await expect.poll(progress).toBeGreaterThan(restored)
})

test('shelves show whole boards and leave room for the play buttons', async ({ page }) => {
  const boards = page.locator('#chest .board-art')
  await expect(boards).toHaveCount(8)
  for (const board of await boards.all()) {
    await expect(board).toBeInViewport({ ratio: 1 })
    await expect(board).toHaveCSS('clip-path', 'none')
    const gap = await board.evaluate((el) => {
      const slot = el.parentElement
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
