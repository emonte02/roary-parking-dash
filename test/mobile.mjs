import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'

// A project site on GitHub Pages serves every game asset below its repository name.
const base = '/roary-parking-dash/'
const server = await preview({ base, preview: { port: 0, host: '127.0.0.1', open: false } })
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
  const location = new URL(base, server.resolvedUrls.local[0])
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (url.origin === location.origin && (!url.pathname.startsWith(base) || response.status() >= 400))
      errors.push(response.status() + ' ' + url.pathname)
  })
  page.setDefaultTimeout(8000)
  await page.goto(location.href)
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
  async function checkGuidedMode() {
    assert.ok(!(await page.isVisible('#explore')))
    assert.ok(!(await page.isVisible('#flightControls')))
    assert.ok(!(await page.isVisible('#overview')))
    await page.keyboard.press('e')
    assert.ok(!(await page.isVisible('#footControls')))
    assert.ok(await page.isVisible('#pedals'))
  }
  async function checkFlight() {
    await tap('modes')
    await tap('flight')
    await wait('#flightControls', 16000)
    for (const id of ['pedals', 'footControls', 'explore', 'park'])
      assert.ok(!(await page.isVisible('#' + id)))
    const altitude = async () => parseInt(await page.textContent('#time'))
    const initial = await altitude()
    const pad = await page.locator('#climb').boundingBox()
    const up = { x: pad.x + pad.width / 2, y: pad.y + pad.height / 2, id: 1 }
    const fingers = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
    await fingers('touchStart', up)
    await fingers('touchStart', up, { x: 140, y: 440, id: 2 })
    await fingers('touchMove', up, { x: 172, y: 372, id: 2 })
    await wait('#climb.pressed')
    await page.waitForFunction((y) => parseInt(document.querySelector('#time').textContent) > y + 10, initial)
    await fingers('touchEnd')
    await wait('#climb:not(.pressed)')
    const hover = await altitude()
    await tap('overview')
    await wait('#overview span:text-matches("Return")')
    const portrait = await altitude()
    assert.ok(portrait > 3000)
    await page.setViewportSize({ width: 844, height: 390 })
    await page.waitForFunction((y) => parseInt(document.querySelector('#time').textContent) < y, portrait)
    assert.ok((await altitude()) > 1000)
    await page.keyboard.press('h')
    await wait('#overview span:text-matches("Full campus")')
    assert.equal(await altitude(), hover)
    await tap('camera')
    await wait('#toast:text-is("Overhead view")')
    await page.tap('#map')
    await page.selectOption('#findPlace', { label: 'GL · Steven and Dorothea Green Library' })
    await wait('#place button:text-is("Fly here")')
    await page.tap('#place button')
    await wait('#toast:text-matches("Green Library")')
    assert.equal(await altitude(), hover)
    await page.keyboard.down('Space')
    await wait('#climb.pressed')
    await tap('pause')
    await page.keyboard.up('Space')
    await tap('resume')
    await wait('#climb:not(.pressed)')
    await page.tap('#map')
    await tap('travel-9')
    await wait('#toast:text-is("Green Library")')
    const down = await page.locator('#descend').boundingBox()
    await fingers('touchStart', { id: 1, x: down.x + down.width / 2, y: down.y + down.height / 2 })
    await wait('#descend.pressed')
    await page.waitForFunction(() => parseInt(document.querySelector('#time').textContent) <= 45)
    await page.waitForTimeout(600)
    await fingers('touchEnd')
    await wait('#descend:not(.pressed)')
    assert.ok((await altitude()) >= 39, 'the library roof must stop descent')
    await page.keyboard.press('c')
    await wait('#toast:text-is("Follow Roary")')
    await tap('pause')
    await tap('retry')
    await wait('#flightControls')
    assert.equal(await altitude(), initial)
    await fingers('touchStart', { id: 1, x: down.x + down.width / 2, y: down.y + down.height / 2 })
    await wait('#time:text-is("0 m")', 12000)
    await fingers('touchEnd')
    await page.tap('#map')
    await tap('travel-9')
    await wait('#toast:text-is("Green Library")')
    assert.equal(await altitude(), 0, 'ground travel should face the library breezeway')
    await page.keyboard.down('w')
    // Fly about 40 metres into the breezeway, still beneath the roof.
    await page.waitForTimeout(2200)
    await page.keyboard.up('w')
    await page.keyboard.down('Space')
    await wait('#toast:text-is("Move into the open to climb")')
    assert.equal(await altitude(), 0)
    await page.keyboard.down('s')
    await page.waitForFunction(() => parseInt(document.querySelector('#time').textContent) > 3, null, {
      timeout: 12000,
    })
    await page.keyboard.up('s')
    await page.keyboard.up('Space')
    await tap('pause')
    await tap('home')
    await page.setViewportSize({ width: 390, height: 844 })
    console.log('Flight controls, overview, map, rooftops, restart, ground flight and takeoff passed')
  }
  await tap('sound')
  await tap('help')
  await tap('close')
  await tap('modes')
  await tap('shuttle')
  await wait('#compass', 30000)
  assert.ok(!(await page.isVisible('#bearing')))
  await checkGuidedMode()
  assert.equal(await page.textContent('#time'), '1:30')
  const gas = await page.locator('#gas').boundingBox()
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: gas.x + gas.width / 2, y: gas.y + gas.height / 2 }],
  })
  await page.waitForFunction(() => document.querySelector('#target').textContent.includes(' - '), null, {
    timeout: 18000,
  })
  await touch('touchEnd')
  await wait('#request')
  assert.ok((await page.textContent('#request')).length > 0)
  assert.ok(await page.isVisible('#bearing'))
  await page.tap('#map')
  assert.equal(await page.locator('#place button, .travel').count(), 0)
  await tap('resume')
  await tap('pause')
  await tap('retry')
  await wait('#target:text-is("Look for riders")')
  assert.equal(await page.textContent('#time'), '1:30')
  await tap('pause')
  await tap('home')
  console.log('Class Dash pickup, map lock and restart passed')
  await tap('modes')
  await tap('kat')
  assert.ok(!(await page.isVisible('#compass')))
  await dodge()
  await wait('#fob')
  await wait('#meter')
  for (const id of ['explore', 'park', 'flightControls', 'footControls', 'overview'])
    assert.ok(!(await page.isVisible('#' + id)))
  assert.ok(await page.isVisible('#pedals'))
  assert.equal(await page.innerText('#target'), 'KAT’S CAR')
  assert.match(await page.innerText('#distance'), /FREEZING|COLD|COOL/)
  await page.waitForFunction(() => document.querySelector('#time').textContent !== '5:00', null, {
    timeout: 12000,
  })
  await tap('camera')
  await tap('pause')
  const time = await page.textContent('#time')
  await page.waitForTimeout(1050)
  assert.equal(await page.textContent('#time'), time)
  await tap('resume')
  await tap('camera')
  await tap('fob')
  await wait('#fob:disabled')
  assert.equal(await page.innerText('#fobLabel'), 'HONK!')
  await page.waitForFunction(() => /^\d+s$/.test(document.querySelector('#fobLabel').textContent), null, {
    timeout: 8000,
  })
  // The map must not teleport the player during the search.
  await page.tap('#map')
  await page.selectOption('#findPlace', { label: 'GL · Steven and Dorothea Green Library' })
  assert.equal(await page.locator('#place button, .travel').count(), 0)
  await page.tap('#atlas')
  assert.ok(await page.isVisible('dialog'))
  await tap('resume')
  await tap('pause')
  await tap('retry')
  await wait('#fob:enabled')
  await tap('pause')
  await tap('home')
  console.log('Find Kat’s Car fob, meter, timer, pause, map lock and restart passed')
  await tap('modes')
  await tap('class')
  await dodge()
  await checkGuidedMode()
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
  assert.match(await page.textContent('#panelHeading'), /Made it to class/)
  await tap('home')
  await page.reload()
  await tap('records')
  assert.match(await page.innerText('dialog'), /\d+ PTS/)
  await tap('close')
  console.log('Alternate parking, sprint to class and persistent score passed')
  await checkFlight()
  for (const key of ['free', 'class']) {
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
      await tap('explore')
      await wait('#footControls')
      assert.equal(await page.innerText('#target'), 'ON FOOT')
      assert.ok(!(await page.isVisible('#pedals')))
      assert.ok(!(await page.isVisible('#park')))
      await page.tap('#map')
      await page.selectOption('#findPlace', { label: 'Founders Court · The Fountain' })
      await page.tap('#place button')
      await wait('#toast:text-matches("The Fountain")')
      assert.ok(await page.isVisible('#footControls'))
      await page.tap('#map')
      await page.selectOption('#findPlace', { label: 'CASE · Computing, Arts, Sciences and Education' })
      await page.tap('#place button')
      await wait('#toast:text-matches("Computing, Arts")')
      assert.equal(await page.innerText('#target'), 'ON FOOT')
      await page.tap('#map')
      await page.selectOption('#findPlace', { label: 'GL · Steven and Dorothea Green Library' })
      await page.tap('#place button')
      await wait('#toast:text-matches("Green Library")')
      assert.ok(await page.isVisible('#footControls'))
      const distance = await page.innerText('#distance')
      const walk = await page.locator('#walk').boundingBox()
      await fingers('touchStart', { id: 1, x: walk.x + walk.width / 2, y: walk.y + walk.height / 2 })
      await wait('#walk.pressed')
      await page.waitForFunction(
        (before) => document.querySelector('#distance').innerText !== before,
        distance,
      )
      await fingers('touchEnd')
      await wait('#walk:not(.pressed)')
      await page.keyboard.down('Shift')
      await page.keyboard.down('w')
      await wait('#run.pressed')
      await tap('pause')
      await page.keyboard.up('w')
      await page.keyboard.up('Shift')
      await tap('resume')
      await wait('#run:not(.pressed)')
      await page.tap('#map')
      const onFootAtlas = await page.locator('#atlas').boundingBox()
      await page.touchscreen.tap(
        onFootAtlas.x + onFootAtlas.width * 0.47,
        onFootAtlas.y + onFootAtlas.height * 0.065,
      )
      await wait('#toast:text-is("On foot")')
      await fingers('touchStart', { x: 175, y: 480 })
      await fingers('touchMove', { x: 190, y: 398 })
      await wait('#walk.pressed')
      await fingers('touchEnd')
      await wait('#walk:not(.pressed)')
      await page.tap('#map')
      await tap('travel-5')
      await wait('#toast:text-is("Graham Center")')
      assert.ok(await page.isVisible('#footControls'))
      await page.keyboard.press('e')
      await wait('#pedals')
      assert.equal(await page.innerText('#target'), 'PG6')
      assert.equal(await page.innerText('#distance'), 'L2')
      assert.equal(await page.innerText('#score'), '600 PTS')
      console.log('On-foot map, walk, run, pause and return to parked car passed')
      for (const [code, title] of [
        ['GC', 'Ernest R. Graham Center'],
        ['PC', 'Charles E. Perry Bldg. (Primera Casa)'],
        ['DM', 'Deuxieme Maison'],
        ['VH', 'Viertes Haus'],
        ['OE', 'Owa Ehan'],
        ['WC', 'Wertheim Conservatory'],
        ['CP', 'Chemistry & Physics'],
        ['BT', 'Building Ten'],
        ['CASE', 'Computing, Arts, Sciences and Education'],
        ['ASTRO', 'Stocker Astroscience Center'],
        ...[1, 2, 3, 4, 5].map((n) => ['AHC' + n, 'Academic Health Center ' + n]),
        ['PCA', 'Paul L. Cejas School of Architecture'],
        ['CBC', 'College of Business Complex'],
        ['RB', 'Ryder Business Building'],
        ['ZEB', 'Sanford L. Ziff Family Education Building'],
        ['MANGO', 'Management and New Growth  Opportunities Building'],
        ['TWR', 'Tower/Veteran and Military Affairs'],
        ['SHC', 'Trish and Dan Bell Chapel'],
        ['SASC', 'Student Academic Success Center'],
        ['MARC', 'Management & Advanced Research'],
        ['PPFAM', 'Patricia & Phillip Frost Art Museum'],
        ['RDB', 'Rafael Diaz-Balart Hall'],
        ['LC', 'Labor Center'],
        ['SHSC', 'Student Health Center'],
        ['SIPA', 'School  of International & Public Affairs'],
        ['SIPA II', 'School of International & Public Affairs II'],
        ['OBCC', 'Ocean Bank Convocation Center'],
        ['WRC', 'Wellness and Recreation Center'],
        ['SAAC', 'Student Athletic Academic Center'],
        ['CFES', 'Carlos Finlay Elementary School'],
        ['WPAC', 'Wertheim  Performing Arts Center'],
        ['AS', 'Digital Art Studio'],
        ['RH', 'Ronald W. Reagan Presidential House'],
        ['NOAA', 'National Hurricane Center'],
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
      console.log('Core buildings, CSC and CSCS teleport, Lot 26 parking passed')
      for (const index of [7, 9, 2, 1]) {
        await page.tap('#map')
        await wait('#atlas')
        await tap('travel-' + index)
        await wait('#hud')
      }
    } else {
      await checkGuidedMode()
      assert.equal(await page.innerText('#target'), 'PG5')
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
      await page.keyboard.press('e')
      await wait('#footControls')
      await tap('explore')
      await wait('#pedals')
      assert.equal(await page.innerText('#target'), 'PG1')
      await tap('explore')
      await wait('#footControls')
    }
    await tap('camera')
    await tap('pause')
    await tap('home')
    await page.setViewportSize({ width: 390, height: 844 })
  }
  assert.deepEqual(errors, [])
  console.log('Free Drive, Late to Class and orientation change passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
