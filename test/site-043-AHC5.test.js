import { canvasPaths } from './textures.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { trace } from '../scripts/sites/checks.mjs'
import { labels, onStreet, point } from '../src/streets.js'
import { clearForProp, nearby } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { AHC5, ahc5Floor, stair, view } from '../src/sites/043-AHC5/plan.js'

const near = (v, ref, tolerance = 0.05) =>
  assert.ok(Math.abs(v - ref) <= tolerance, v + ' expected near ' + ref)

test('AHC5 street, court, stepped crescent and east projection', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, fillRect() {}, ...canvasPaths, fillText() {} }),
    }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { ahc5 } = await import('../src/sites/043-AHC5/model.js')
  const root = new Group(),
    trees = new Group()
  ahc5(root, (kind, x, z, h) => {
    if (kind !== 0) return
    assert.ok(clearForProp(x, z, 2.6))
    cyl(trees, 0, x, h / 2, z, 0.25, h)
  })
  batch(root)
  root.updateMatrixWorld()
  trees.updateMatrixWorld()
  const walk = walkingMap(root, trees)
  const ray = (start, dir) =>
    new Raycaster(new Vector3(...start), new Vector3(...dir), 0, 70).intersectObject(root)[0]?.distance ??
    Infinity
  const top = (x, z) => 40 - ray([x, 40, z], [0, -1, 0])
  const under = (x, z) => 1 + ray([x, 1, z], [0, 1, 0])
  function both(...points) {
    for (const route of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: route }, walk.floor), null)
  }

  await t.test('ground does not inherit the roof, elevated links or garden walls', () => {
    assert.equal(AHC5.length, 2)
    for (const ring of AHC5) for (const [x, z] of ring) assert.ok(!onStreet(x, z))
    near(under(1419, 239), 4.45)
    near(under(1419, 253.55), 4.46)
    near(under(1480, 246), 9.42)
    near(under(1467, 263), 9.4)
    near(top(1471, 285), 26.18)
    near(top(1446, 279), 25.2)
    assert.ok(top(1443, 258) < 0.15)
    // Sample the four successive floors through a fixed south section.
    const z = [6, 12, 16, 21].map((y) => 300 - ray([1448, y, 300], [0, 0, -1]))
    for (let i = 1; i < 4; i++) assert.ok(z[i] - z[i - 1] > 0.2)
    near(z.at(-1), 285.7, 0.16)
    near(ray([1428, 6, 225], [0, 0, 1]), 10.9, 0.11)
    near(ray([1430, 15, 225], [0, 0, 1]), 13, 0.16)
    // The white end cheek, exposed fin tips and glazing occupy three depths.
    near(ray([1490, 16, 245], [-1, 0, 0]), 6.95)
    near(ray([1482, 14, 265], [-1, 0, 0]), 9.54)
    near(ray([1482, 14, 265.8], [-1, 0, 0]), 10.92)
  })

  await t.test('both ends of the walk, accessible east bypass and actual thresholds', () => {
    both(
      [1388, 229],
      [1396, 229],
      [1396, 239.7],
      [1457.4, 239.7],
      [1457.4, 234.8],
      [1467, 234.8],
      [1467, 240.6],
    )
    both([1394, 231], [1394, 253.7], [1467, 253.7], [1467, 250.3], [1465.98, 250.3])
    both([1414, 253.65], [1476, 253.65])
    both([1457.5, 209], [1457.5, 234.8], [1467, 234.8], [1467, 240.6], [1465.98, 240.6])
    both([1479, 264.7], [1467, 264.7], [1467, 254], [1432, 254])
    both([1467, 266], [1478.8, 266], [1478.8, 284], [1470, 292.5], [1437, 291.5])
    both([1394, 253], [1396, 259], [1404, 261.6], [1413.2, 268.8], [1422, 276], [1438, 291.5])
    for (const x of [1466.45, 1467.45]) both([x, 232], [x, 273], [1467.8, 276])
    // Walk up to each group, but never through the closed facade.
    for (const z of [239.45, 241.65, 250.3]) {
      assert.equal(walk.floor(1465.93, z), 0)
      assert.equal(walk.floor(1465.15, z), null)
      near(ray([1468, 1.25, z], [-1, 0, 0]), 2.76, 0.12)
    }
    for (const [x, z] of [
      [1416, 252],
      [1424.3, 255.5],
      [1467.8, 277.25],
      [1473.2, 285.4],
      [1430, 241.55],
      [1448, 281],
      [1469.25, 270],
      [1459, 260.8],
      [1455.7, 268.71],
    ])
      assert.equal(walk.floor(x, z), null)
    for (const [x, z] of [
      [1395, 229],
      [1431, 239.7],
      [1417, 253.64],
      [1435, 253.64],
      [1467, 245],
      [1467, 261],
      [1474, 282],
      [1467, 291.7],
    ]) {
      near(ray([x, 1, z], [0, -1, 0]), 0.96, 0.04)
    }
  })

  await t.test('stair elevation handoff preserves the open lower passage and rail clearance', () => {
    const { x, north, south, height, width } = stair
    for (const [from, to] of [
      [north - 1, south + 1],
      [south + 1, north - 1],
    ]) {
      let last = 0,
        peak = 0
      for (let i = 0; i <= 300; i++) {
        const z = from + ((to - from) * i) / 300
        const special = ahc5Floor(x, z, last, 0.4)
        const y = special === undefined ? walk.floor(x, z, last) : special
        assert.ok(y !== null && Math.abs(y - last) <= 0.28)
        near(y, 6.5 - ray([x, 6.5, z], [0, -1, 0]), 0.19)
        last = y
        peak = Math.max(peak, y)
      }
      near(peak, height)
      near(last, 0)
    }
    assert.equal(ahc5Floor(x + width / 2, 245, height, 0.4), null)
    assert.equal(ahc5Floor(x, 245, 0, 0.4), undefined)
    assert.equal(ahc5Floor(x, 253.65, 0, 0.4), undefined)
    assert.ok(under(x, 253.65) > 3)
    for (const y of [1.75, 2.6]) assert.ok(ray([1414, y, 253.65], [1, 0, 0]) > 62)
    assert.equal(walk.floor(x, 245), 0)
    both([1467, 245], [1472.7, 245])
  })

  await t.test('street landing, swept turn and parking to door', () => {
    const [, name, u, v] = labels.find(([code]) => code === 'AHC5')
    const stop = landingAt(...point([u, v]), name)
    assert.deepEqual(stop.view, view)
    assert.ok(onStreet(stop.x, stop.z))
    // The former west bay is beneath the Empowerment Center. Leave by the south row.
    const bay = nearby(1497.54, 202.9, true, 0.5)
    assert.ok(bay && walk.exit(bay))
    both(
      [bay.x, bay.z],
      [1495.72, 205.1],
      [1488.9, 205.1],
      [1484, 204.5],
      [1484, 208.6],
      [1481, 209],
      [1481, 229],
      [1480, 232],
      [1476, 236],
      [1476, 248],
      [1477, 258],
    )
    const turn = [
      [1410, 216],
      [1463, 216],
      [1467, 215],
      [1469.5, 212],
      [1471, 207],
      [1471, 178],
    ]
    const swept = (x, z, y, angle) => {
      for (const d of [-1.05, 1.05])
        for (const l of [-2.15, 2.15])
          if (
            !onStreet(
              x + Math.cos(angle) * d + Math.sin(angle) * l,
              z - Math.sin(angle) * d + Math.cos(angle) * l,
            )
          )
            return null
      return nearby(x, z, false, 2.25) ? null : y
    }
    for (const points of [
      turn,
      turn.toReversed(),
      [
        [1394, 220],
        [1410, 220],
        [1428, 221],
        [1491, 221],
      ],
    ])
      assert.equal(trace({ mode: 'drive', points }, null, swept), null)
  })
})
