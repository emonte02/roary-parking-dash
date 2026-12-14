import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = await preview({ preview: { port: 0, host: '127.0.0.1', open: false } })
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(8000)
  await page.goto(server.resolvedUrls.local[0])
  const tap = (k) => page.tap('[data-act=' + k + ']:visible')
  const wait = (selector, ms = 5000) => page.waitForSelector(selector, { state: 'visible', timeout: ms })
  const cdp = await page.context().newCDPSession(page)
  const touch = (type, x) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 515 }] })
  async function dodge() {
    await wait('#world canvas', 12000)
    await touch('touchStart', 190)
    await touch('touchMove', 153)
    await touch('touchEnd')
  }
  await tap('sound')
  await tap('help')
  await tap('close')
  await tap('modes')
  await tap('quick')
  await dodge()
  await tap('camera')
  await tap('pause')
  const time = await page.textContent('#time')
  await page.waitForTimeout(1050)
  assert.equal(await page.textContent('#time'), time)
  await tap('resume')
  await tap('camera')
  await wait('#park:visible', 38000)
  await tap('park')
  await wait('dialog.win')
  assert.match(await page.textContent('#panelHeading'), /Spot secured/)
  await tap('retry')
  await wait('#hud')
  await tap('pause')
  await tap('home')
  await page.reload()
  await tap('records')
  assert.match(await page.innerText('dialog'), /\d+ PTS/)
  await tap('close')
  console.log('Quick drive, camera, pause, replay and persistent score passed')
  await tap('modes')
  await tap('class')
  await dodge()
  await wait('#park.offer', 30000)
  await tap('park')
  await wait('#park:not(.offer)', 24000)
  assert.equal(await page.innerText('#target'), 'PG4')
  await tap('park')
  await wait('#park:text-is("Sprint")')
  assert.equal(await page.innerText('#target'), 'AHC4')
  for (let i = 0; i < 42 && !(await page.isVisible('dialog')); i++) {
    if (parseInt(await page.innerText('#distance')) < 9) break
    if (await page.isVisible('#park')) await tap('park')
    await page.waitForTimeout(420)
  }
  await wait('dialog.win')
  console.log('Alternate parking and sprint to class passed')
  await tap('home')
  for (const key of ['free', 'semester']) {
    await tap('modes')
    await tap(key)
    await dodge()
    if (key === 'free') {
      const gas = await page.locator('#gas').boundingBox()
      const finger = { x: gas.x + gas.width / 2, y: gas.y + gas.height / 2, id: 1 }
      const fingers = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      await fingers('touchStart', finger)
      await page.waitForFunction(() => parseInt(document.querySelector('#speed').textContent) > 35)
      await fingers('touchStart', finger, { x: 165, y: 450, id: 2 })
      await fingers('touchMove', finger, { x: 202, y: 450, id: 2 })
      assert.ok(await page.isVisible('#gas.pressed'))
      await fingers('touchEnd')
      await wait('#gas:not(.pressed)')
      assert.equal(await page.textContent('#speed'), 'Gas')
      await page.keyboard.down('w')
      await wait('#gas.pressed')
      await page.keyboard.down('ArrowDown')
      await wait('#pedal.pressed')
      assert.ok(!(await page.isVisible('#gas.pressed')))
      await page.keyboard.up('ArrowDown')
      await page.tap('#map')
      await page.keyboard.up('w')
      await page.tap('#aerial')
      await wait('#aerial[aria-pressed="true"]')
      const photo = await page.locator('#atlas').boundingBox()
      const onPhoto = (id, dx) => ({ id, x: photo.x + photo.width / 2 + dx, y: photo.y + photo.height / 2 })
      await fingers('touchStart', onPhoto(1, -28), onPhoto(2, 28))
      await fingers('touchMove', onPhoto(1, -78), onPhoto(2, 78))
      await fingers('touchEnd')
      await wait('#less:enabled')
      assert.ok(await page.isVisible('#atlas'), 'Pinching must not teleport Roary')
      await page.selectOption('#findPlace', { label: 'W9 · Painting Studio' })
      await wait('#place img')
      assert.match(await page.innerText('#place a'), /Miami-Dade/)
      await page.tap('#aerial')
      await wait('#aerial[aria-pressed="false"]')
      await page.tap('#resetMap')
      await page.tap('#more')
      const box = await page.locator('#atlas').boundingBox()
      const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
      await fingers('touchStart', middle)
      await fingers('touchMove', { ...middle, x: middle.x + 55 })
      await fingers('touchMove', middle)
      await fingers('touchEnd')
      assert.ok(await page.isVisible('#atlas'))
      await page.touchscreen.tap(middle.x + 36, middle.y)
      await wait('#toast')
      assert.ok(!(await page.isVisible('dialog')))
      assert.ok(!(await page.isVisible('#gas.pressed')))
      await page.tap('#map')
      await page.selectOption('#findPlace', { label: 'GL · Steven and Dorothea Green Library' })
      await wait('#place img')
      assert.match(await page.getAttribute('#place img', 'src'), /GL.webp/)
      await page.tap('#place button')
      await wait('#toast:text-matches("Green Library")')
      await page.tap('#map')
      await page.tap('#resetMap')
      const atlas = await page.locator('#atlas').boundingBox()
      const sheet = await page.locator('dialog').boundingBox()
      assert.ok(atlas.y >= sheet.y && atlas.y + atlas.height <= sheet.y + sheet.height)
      // Tap the Lot 9 pin, then park from the first aisle.
      await page.touchscreen.tap(atlas.x + atlas.width * 0.3895, atlas.y + atlas.height * 0.175)
      await wait('#park:visible', 15000)
      await tap('park')
      await wait('#toast:text-matches("Surface parking")')
      assert.equal(await page.innerText('#score'), '200 PTS')
      for (const [id, name, score] of [
        ['PG5', 'Market Station', 400],
        ['PG6', 'Tech Station', 600],
      ]) {
        await page.tap('#map')
        await page.selectOption('#findPlace', { label: id + ' · ' + id + ' - ' + name })
        await page.tap('#place button')
        await wait('#park:visible')
        assert.equal(await page.innerText('#target'), id)
        assert.equal(await page.innerText('#distance'), 'L2')
        await tap('park')
        await wait('#toast:text-matches("Parked!")')
        assert.equal(await page.innerText('#score'), score + ' PTS')
        assert.equal(await page.innerText('#distance'), 'L2')
      }
      console.log('PG5 and PG6 level two teleport and parking passed')
      for (const [code, title] of [
        ['CSCS', 'Campus Support Complex Shops'],
        ['CSC', 'Campus Support Complex'],
      ]) {
        await page.tap('#map')
        await page.selectOption('#findPlace', { label: code + ' · ' + title })
        await page.tap('#place button')
        await wait('#toast:text-is("' + title + '")')
        assert.ok(!(await page.isVisible('dialog')))
        assert.equal(await page.innerText('#score'), '600 PTS')
      }
      await wait('#park:visible', 15000)
      await tap('park')
      await wait('#toast:text-matches("Surface parking")')
      assert.equal(await page.innerText('#score'), '800 PTS')
      console.log('CSC and CSCS teleport, Lot 26 parking passed')
      for (const index of [7, 9, 2, 1]) {
        await page.tap('#map')
        await wait('#atlas')
        await tap('travel-' + index)
        await wait('#hud')
      }
    } else {
      assert.equal(await page.innerText('#target'), 'PG2')
      await page.keyboard.down('ArrowUp')
      await wait('#gas.pressed')
      await page.keyboard.up('ArrowUp')
      await page.tap('#map')
      await page.selectOption('#findPlace', { label: 'GL · Steven and Dorothea Green Library' })
      assert.equal(await page.locator('#place button, .travel').count(), 0)
      await page.tap('#atlas')
      assert.ok(await page.isVisible('dialog'))
      await tap('resume')
    }
    await page.setViewportSize({ width: 844, height: 390 })
    if (key === 'free') {
      await page.tap('#map')
      await wait('#atlas')
      await page.locator('#atlas').scrollIntoViewIfNeeded()
      const a = await page.locator('#atlas').boundingBox()
      assert.ok(a.y >= 0 && a.y + a.height <= 390)
      await page.touchscreen.tap(a.x + (a.width * 1136) / 1620, a.y + (a.height * 622) / 1200)
      await wait('#toast:text-matches("Gold Garage")')
      assert.equal(await page.innerText('#distance'), 'L1')
      assert.equal(await page.innerText('#score'), '800 PTS')
    }
    await tap('camera')
    await tap('pause')
    await tap('home')
    await page.setViewportSize({ width: 390, height: 844 })
  }
  assert.deepEqual(errors, [])
  console.log('Free Drive, Semester and orientation change passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
