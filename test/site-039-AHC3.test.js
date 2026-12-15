import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, cyl } from '../src/art.js'
import { galleryDeck, healthBridge, galleryOverlap } from '../src/passages.js'
import { clearForProp, nearby } from '../src/route.js'
import { AHC3, origin, view } from '../src/sites/039-AHC3/plan.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const xy = (u, v) => [origin[0] + (u - v) * Math.SQRT1_2, origin[1] + (u + v) * Math.SQRT1_2]
const world = (u, y, v) => {
  const [x, z] = xy(u, v)
  return new Vector3(x, y, z)
}
const near = (v, target, tol = 0.04) => assert.ok(Math.abs(v - target) <= tol, v + ' expected near ' + target)

test('AHC3 lecture court, green arcade and East Campus Circle approach', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { ahc3 } = await import('../src/sites/039-AHC3/model.js')
  const site = new Group(),
    trees = new Group()
  const palms = []
  ahc3(site, (kind, x, z, h) => {
    assert.ok(x >= 1382 && x <= 1480 && z >= 265 && z <= 346.5)
    if (kind > 1) return
    if (!kind) palms.push([x, z])
    assert.ok(clearForProp(x, z, kind === 0 ? 2.6 : 4))
    cyl(trees, 0, x, h / 2, z, kind === 0 ? 0.19 : 0.32, h)
  })
  batch(site)
  site.updateMatrixWorld(true)
  trees.updateMatrixWorld(true)
  const walk = walkingMap(site, trees)
  function ray(a, b) {
    const p = world(...a),
      dir = world(...b).sub(p)
    const far = dir.length()
    return new Raycaster(p, dir.normalize(), 0, far).intersectObject(site, true)[0]?.distance ?? Infinity
  }
  const under = (u, v) => 1 + ray([u, 1, v], [u, 30, v])
  const top = (u, v) => 34 - ray([u, 34, v], [u, 0, v])
  const floor = (u, v) => walk.floor(...xy(u, v))
  const both = (...path) => {
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null)
  }

  await t.test('the two solids stop at the sheltered cut and retain the recessed far end', () => {
    assert.equal(AHC3.length, 2)
    for (const ring of AHC3) for (const p of ring) assert.ok(!onStreet(...p))
    for (const u of [3, 31, 86]) near(top(u, u === 86 ? 25 : 10), 26.7)
    near(top(64, 19), 22.76)
    near(under(64, 18), 8.52)
    near(under(64, 27), galleryDeck - 0.22)
    near(under(18, 1), 4.26)
    near(ray([18.6, 1.8, 2], [18.6, 1.8, 8]), 1.97)
    assert.equal(floor(18.6, 3.42), 0)
    assert.equal(floor(18.6, 4.05), null)
    assert.equal(floor(35, 25.35), null)
    assert.equal(floor(35, 26.55), 0)
    assert.equal(floor(95, 25), 0)
    for (const v of [19, 29]) assert.equal(floor(95, v), null)
    near(ray([101, 1.6, 25], [90, 1.6, 25]), 7.335)
    near(ray([32, 15, 34], [32, 15, 15]), 9.94)
    near(ray([33, 9.4, 34], [33, 9.4, 15]), 4.79)
    // The two facades share a denser top row. Only the lawn apertures
    // are reduced to slots just above the planted canopy.
    for (const [y, n] of [
      [20.075, 12],
      [15.735, 8],
      [11.395, 8],
      [7.055, 8],
    ]) {
      for (let i = 0; i < n; i++) {
        const u = 1.56 + i * (36.6 / n)
        near(ray([u, y, -2], [u, y, 1]), 1.505)
        if (y < 9) continue
        const hood = y < 12 ? 10.87 : y
        near(ray([u, hood, 26], [u, hood, 23]), 1.445)
        near(ray([u + 1.8, hood, 26], [u + 1.8, hood, 23]), 1.94)
        if (y < 12) near(ray([u, y, 26], [u, y, 23]), 1.94)
      }
    }
  })

  await t.test('the shared bridge seats on both shoulders and the gallery reaches the tower', () => {
    const tip = healthBridge[1].map((a) => a - galleryOverlap * Math.SQRT1_2)
    const seat = xy(4.22, 24.61)
    near(Math.hypot(tip[0] - seat[0], tip[1] - seat[1]), 0, 0.01)
    for (const v of [23.01, 24.61, 26.21]) {
      near(under(4.16, v), galleryDeck - 0.22)
      for (const y of [5.28, 6.8]) assert.equal(ray([-5, y, v], [8.3, y, v]), Infinity)
    }
    // Keep the re-entrant corner filled where the landing opens into the wider deck.
    near(under(9.22, 23.12), galleryDeck - 0.22)
    for (const v of [24.87, 26.13, 27.61]) {
      for (let u = 9.5; u < 69; u += 0.38) near(under(u, v), galleryDeck - 0.22)
      assert.equal(ray([9.6, 6.15, v], [69, 6.15, v]), Infinity)
    }
    for (const u of [63, 64, 65]) {
      both(xy(u, -1.8), xy(u, 35.5))
      for (const y of [1.75, 2.6]) assert.equal(ray([u, y, -1.8], [u, y, 35.5]), Infinity)
    }
  })

  await t.test('clear paved arcade, solid piers, accessible doors and continuous campus links', () => {
    assert.equal(palms.length, 7)
    for (const u of [9.53, 18.68, 27.83, 36.98, 46.13, 55.28]) {
      assert.equal(floor(u, 28.55), null)
      near(ray([u, 1.65, 31], [u, 1.65, 26]), 1.92)
    }
    for (const v of [26.6, 27.2]) {
      both([1384, 281], xy(5, v), xy(64, v))
      for (let i = 5; i <= 64; i++) assert.ok(ray([i, 0.14, v], [i, 0, v]) < 0.13)
    }
    for (const [u, v, du, dv] of [
      [11, 24.05, 0, 1],
      [26.2, 24.05, 0, 1],
      [50.7, 23.38, 0, 1],
      [69.8, 26.72, -1, 0],
      [55.45, 14.2, 1, 0],
      [-4.35, 12.35, -1, 0],
      [35, 7.28, 0, -1],
      [2.54, 6.4, 0, -1],
      [93.45, 25, 1, 0],
    ]) {
      const door = xy(u, v)
      assert.equal(walk.floor(...door), null)
      both(xy(u + du * 2.15, v + dv * 2.15), xy(u + du * 0.99, v + dv * 0.99))
      near(ray([u + du * 2, 1.4, v + dv * 2], [u, 1.4, v]), 1.68, 0.17)
    }
    both([1374.6, 266.5], [1389.6, 283.4], xy(3.1, 26.85), xy(11, 26.85))
    for (const y of [1.75, 2.6]) assert.equal(ray([-3, y, 22], [3.1, y, 22.35]), Infinity)
    near(under(3, 22.35), 4.3)
    assert.equal(floor(3, 21.21), null)
    both([1387.88, 266], [1387.88, 267.2], xy(-6, 12.35), xy(-5.36, 12.35))
    both([1410, 263.2], [1413.5, 267.05], xy(11, -3.1), xy(27, -1.7), xy(35, -1.8), xy(35, 6.15))
    both([1475, 282], [1475, 287.6], [1470, 292], [1454, 308], xy(64, 0), xy(64, 26.7), xy(68.8, 26.7))
    both(
      [1410, 355.6],
      [1419.1, 346.5],
      [1427.8, 337],
      xy(64, 35.5),
      xy(64, 26.85),
      xy(11, 26.85),
      xy(11, 25.1),
    )
    for (const x of [1461.6, 1463.9, 1466.2]) {
      const down = new Raycaster(new Vector3(x, 0.15, 346.48), new Vector3(0, -1, 0), 0, 0.15)
      assert.ok(down.intersectObject(site, true).length)
    }
  })

  await t.test('the parking aisle, drop-off turn, arrival cameras and west curb stay usable', () => {
    const [, name, x, z] = labels.find(([id]) => id === 'AHC3')
    const stop = landingAt(...point([x, z]), name)
    assert.deepEqual(stop.view, view)
    assert.ok(onStreet(stop.x, stop.z))
    const player = walk.landing(stop.x, stop.z, null, name)
    assert.equal(walk.floor(player.x, player.z), 0)
    for (const [back, y] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const eye = new Vector3(stop.x - Math.sin(stop.angle) * back, y, stop.z - Math.cos(stop.angle) * back)
      const dir = new Vector3(stop.x, 1, stop.z).sub(eye)
      const far = dir.length()
      assert.equal(new Raycaster(eye, dir.normalize(), 0, far).intersectObject(site, true).length, 0)
    }
    const bay = nearby(1499.75, 407.23, true, 0.5)
    assert.ok(bay && walk.exit(bay))
    both(
      [bay.x, bay.z],
      [1494.5, 407.23],
      [1490, 397],
      [1489, 382.1],
      [1487.55, 364],
      [1486.67, 345],
      [1486.5, 324.2],
      [1474.6, 324.2],
      [1460, 324.2],
      [1454.1, 313.2],
      xy(64, 1),
      xy(64, 26.8),
      xy(50.7, 26.8),
      xy(50.7, 24.38),
    )
    const sweep = (x, z, y, angle) => {
      for (const d of [-carWidth / 2, carWidth / 2])
        for (const l of [-carLength / 2, 0, carLength / 2]) {
          const a = x + Math.cos(angle) * d + Math.sin(angle) * l,
            b = z - Math.sin(angle) * d + Math.cos(angle) * l
          if (!onStreet(a, b)) return null
        }
      return nearby(x, z, false, 2.25) ? null : y
    }
    for (const path of [
      [
        [1505.75, 407.23],
        [bay.x, bay.z],
      ],
      [
        [1497, 284],
        [1491, 291],
        [1486.3, 300],
        [1482.5, 310],
        [1480.8, 320],
        [1480.55, 341],
        [1482.8, 380],
      ],
      [
        [1480.54, 329],
        [1480.41, 341],
        [1479, 345],
        [1476, 348],
        [1467, 352.2],
        [1462, 357],
      ],
    ])
      for (const points of [path, path.toReversed()])
        assert.equal(trace({ mode: 'drive', points }, null, sweep), null)
  })
})
