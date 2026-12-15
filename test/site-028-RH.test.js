import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby, route } from '../src/route.js'
import { RH, axis, columns, curb, link, view } from '../src/sites/028-RH/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function close(actual, expected, tolerance = 0.035) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} should be near ${expected}`)
}

test('RH stepped roofs, lake court and raised south entrance', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { reaganHouse } = await import('../src/sites/028-RH/model.js')
  const site = new Group(),
    trees = new Group(),
    palms = []
  reaganHouse(site, (kind, x, z, height) => {
    if (kind === 0) palms.push([x, z])
    if (kind < 2) cyl(trees, 0, x, height / 2, z, kind === 0 ? 0.19 : 0.32, height)
  })
  batch(site)
  site.updateMatrixWorld(true)
  trees.updateMatrixWorld(true)
  const walk = walkingMap(site, trees)
  function first(a, b) {
    const from = new Vector3(...a),
      d = new Vector3(...b).sub(from),
      distance = d.length()
    return new Raycaster(from, d.normalize(), 0, distance).intersectObject(site, true)[0]?.point
  }
  function floor(x, z, y = 0) {
    const next = walk.floor(x, z, y)
    assert.notEqual(next, null, `blocked at ${x}, ${z}`)
    return next
  }
  function path(points, start = 0, end = 0) {
    for (const [list, initial, target] of [
      [points, start, end],
      [points.toReversed(), end, start],
    ]) {
      let y = initial
      for (let i = 1; i < list.length; i++) {
        const [x, z] = list[i - 1],
          [u, v] = list[i],
          n = Math.ceil(Math.hypot(u - x, v - z) / 0.1)
        for (let j = 0; j <= n; j++) y = floor(x + ((u - x) * j) / n, z + ((v - z) * j) / n, y)
      }
      close(y, target)
    }
  }

  await t.test('two full-height arms, open light slot, low terraces and west roofs', () => {
    assert.equal(groundPlans.RH, RH)
    for (const [x, z, y] of [
      [1614, 666, 10.36],
      [1634, 662, 10.36],
      [1623, 681, 10.36],
      [1619, 669, 9.45],
      [1623, 675, 9.45],
      [1623, 686, 9.45],
      [1596, 680, 6.55],
      [1606, 680, 6.1],
    ]) {
      close(first([x, 22, z], [x, -1, z])?.y, y)
    }
    for (const z of [658.35, 661.95, 665.55, 669.15]) {
      close(first([axis, 18, z], [axis, 0, z])?.y, 9.38)
      assert.equal(first([axis, 12, z + 1.6], [axis, 1, z + 1.6]), undefined)
    }
    close(first([link, 1, 679], [link, 8, 679])?.y, 4.34)
    for (const [x, z] of [
      [1612, 666],
      [1633, 667],
      [1623, 677],
      [1597, 680],
      [1609.6, 679.7],
      [1603.2, 679.7],
    ]) {
      assert.equal(walk.floor(x, z), null)
    }
  })
  await t.test('eight distinct shafts, wide central bay, reachable closed doors and a clear porch', () => {
    assert.equal(columns.length, 8)
    for (const [i, u] of columns.entries()) {
      const x = axis + u
      close(first([x, 4, 690], [x, 4, 685])?.z, 688.11)
      assert.equal(walk.floor(x, 687.76, 0.64), null)
      if (i > 0) {
        const mid = axis + (columns[i - 1] + u) / 2
        assert.equal(first([mid, 3, 689], [mid, 3, 685]), undefined)
      }
    }
    for (const x of [axis - 1.5, axis, axis + 1.5])
      path(
        [
          [x, 696],
          [x, 685],
        ],
        0,
        0.64,
      )
    path(
      [
        [1611, 686],
        [1635.7, 686],
      ],
      0.64,
      0.64,
    )
    for (const [i, z] of [689.3, 688.95, 688.51, 688.05].entries()) {
      close(floor(axis, z, i * 0.16), 0.16 * (i + 1))
    }
    assert.equal(walk.floor(axis, 684.3, 0.64), null)
    close(first([axis, 2, 686], [axis, 2, 684])?.z, 684.215)
    for (const z of [686.5, 687.3]) close(first([axis, 1, z], [axis, 11, z])?.y, 8.22)
    for (const x of [axis - 1.52, axis + 1.52]) close(first([x, 2.8, 686], [x, 2.8, 684])?.z, 684.395)
    for (const x of [1592.17, 1596.35, 1600.53]) close(first([x, 2, 687], [x, 2, 683])?.z, 683.416)
  })
  await t.test('both curb widths, west link, garden turn and lake lawn', () => {
    for (const [x, width] of [
      [axis, 4.3],
      [link, 7.5],
    ]) {
      for (const s of [-1, 1]) {
        const u = x + s * (width / 2 - 0.04)
        close(first([u, 1, curb - 0.03], [u, 0, curb - 0.03])?.y, 0.053)
        assert.equal(first([u, 1, curb + 0.03], [u, 0, curb + 0.03]), undefined)
      }
    }
    assert.equal(palms.filter(([x, z]) => x < 1637.25 && z > 689 && z < 691).length, 4)
    for (const side of [-1, 1]) {
      for (const d of [2.78, 6.09, 9.7, 13.26]) assert.equal(walk.floor(axis + side * d, 692.1), null)
    }
    for (const offset of [-1.5, 0, 1.5]) {
      path([
        [1588, 666.9],
        [link + offset, 666.9],
        [link + offset, 697],
      ])
      path([
        [axis + offset, 630],
        [axis + offset, 675.6],
      ])
    }
    path([
      [1603.85, 679.7],
      [1609, 679.7],
    ])
    path([
      [1608.8, 666],
      [1608.8, 653],
      [1610, 651.85],
      [1616, 651.85],
      [1617.5, 653],
      [1617.5, 659.15],
      [1634, 659.15],
    ])
    path(
      [
        [1636.84, 762.51],
        [1636.84, 767],
        [1631, 768],
        [1623, 767],
        [1622, 752],
        [1630, 745],
        [1630, 701],
        [axis, 696],
        [axis, 685],
      ],
      0,
      0.64,
    )
  })
  await t.test('named arrival on foot and both drive cameras through the reveal', () => {
    const [, name, x, z] = labels.find(([code]) => code === 'RH')
    const pin = point([x, z]),
      car = landingAt(...pin, name),
      walker = walk.landing(...pin, car, name)
    assert.equal(coreViews.RH, view)
    assert.equal(car.view, view)
    assert.ok(walk.exit(car))
    close(walker.x, axis)
    close(walker.z, 705.25)
    close(walker.angle, Math.PI)
    assert.equal(walk.cameraDistance(walker, walker.angle, 4, 2.6), 4)
    assert.equal(first(view.slice(0, 3), view.slice(3)), undefined)
    // Test both aspect ratios, elevated and chase mode, including
    // the initial lateral sweep before the camera returns to the car.
    for (const [d, h] of [
      [21.06, 18.71],
      [11.81, 4.34],
      [14.04, 12.47],
      [10.37, 3.81],
    ]) {
      const eye = new Vector3(car.x - Math.sin(car.angle) * d, h, car.z - Math.cos(car.angle) * d)
      assert.equal(first(eye.toArray(), [car.x, 1, car.z]), undefined)
      for (let i = 0; i <= 56; i++) {
        const remaining = i * 0.05,
          t = Math.min(1, remaining / 1.18),
          mix = t * t * (3 - 2 * t)
        const c = eye.clone().lerp(new Vector3(view[0] - 2 * remaining, view[1] + remaining, view[2]), mix)
        c.y += revealLift(view, mix)
        assert.equal(first(c.toArray(), [c.x, c.y + 4, c.z]), undefined)
      }
    }
  })
})

test('RH full car clears the island, west throat and Lot 34 bay', () => {
  assert.ok(nearby(1636.84, 762.51, true, 1)?.open)
  for (const points of [
    [
      [1630, 711],
      [1630, 704],
      [1629, 700],
      [1625, 697.2],
      [1619.5, 696.7],
      [1614, 697],
      [1610, 700],
      [1608, 705],
      [1608, 713],
    ],
    [
      [1582, 666.75],
      [1601, 666.75],
    ],
    [
      [1636.84, 767.2],
      [1636.84, 762.51],
    ],
  ]) {
    const drive = route(points)
    for (let i = 0; i <= Math.ceil(drive.length * 10); i++) {
      const { x, z, angle } = drive.sample(i / 10)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const a of [-carLength / 2, 0, carLength / 2])
        for (const b of [-carWidth / 2, carWidth / 2]) {
          assert.ok(
            drivable(
              x + a * Math.sin(angle) + b * Math.cos(angle),
              z + a * Math.cos(angle) - b * Math.sin(angle),
            ),
          )
        }
    }
  }
})
