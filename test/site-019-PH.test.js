import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { PH, around, rows, stairs, supports, view } from '../src/sites/019-PH/plan.js'

function near(actual, expected, delta = 0.055) {
  assert.ok(Math.abs(actual - expected) < delta, `${actual} outside ${expected} ± ${delta}`)
}

test('019 Panther Hall', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  const { pantherHall } = await import('../src/sites/019-PH/model.js')
  const root = new Group(),
    planting = []
  pantherHall(root, (...p) => planting.push(p))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  const hit = (from, direction) =>
    new Raycaster(new Vector3(...from), new Vector3(...direction).normalize(), 0, 42).intersectObject(
      root,
      true,
    )[0]
  const roof = (x, z) => 30 - hit([x, 30, z], [0, -1, 0]).distance
  function cross(...path) {
    for (const points of [path, path.toReversed()]) {
      const blockage = trace({ mode: 'walk', points }, walk.floor)
      assert.equal(blockage, null, `Blocked at ${blockage} along ${JSON.stringify(points)}`)
    }
  }
  await t.test('Lower circular roof between two tall wings and a single high headhouse', () => {
    assert.equal(groundPlans.PH, PH)
    for (const [x, z] of [
      [886, 774],
      [889, 828],
      [931, 870],
      [889, 811.2],
      [889.5, 873.4],
    ])
      near(roof(x, z), 15.33)
    near(roof(893, 804), 16.73)
    near(roof(897.6, 865.7), 13.46)
    near(hit([923, 1.75, 890], [0, 0, -1]).distance, 7.85)
    for (const { x, z, angle, depth } of stairs) {
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      near(hit([x + 6 * dx, 1.8, z + 6 * dz], [-dx, 0, -dz]).distance, 6 - depth)
      assert.equal(walk.floor(x + dx, z + dz), null)
      near(roof(x + dx, z + dz), 15.33)
    }
  })
  await t.test(
    'Two window bands, recessed lobby screen and both free piers match the southwest curve',
    () => {
      for (let i = 0; i < 9; i++) {
        const angle = ((i - 8.5) * Math.PI) / 18
        const [x, z] = around(15, angle)
        const direction = [-Math.sin(angle), 0, -Math.cos(angle)]
        const wall = hit([x, 9.55, z], direction).distance
        for (const y of [8.28, 11.62]) {
          const pane = hit([x, y, z], direction)
          assert.ok(pane.object.material.envMap)
          near(pane.distance - wall, 0.135, 0.025)
        }
      }
      for (const { x, z } of supports) assert.equal(walk.floor(x, z), null)
      const [x, z] = around(15, -Math.PI / 4)
      near(hit([x, 3, z], [1, 0, -1]).distance, 5.6, 0.16)
      assert.equal(walk.floor(...around(9, -Math.PI / 4)), null)
      assert.equal(walk.floor(...around(10.5, -Math.PI / 4)), 0)
    },
  )
  await t.test('Every open arch has a solid pier, overhead return and a usable threshold', () => {
    assert.deepEqual(
      rows.map((r) => r.count),
      [10, 4, 9, 9],
    )
    for (const { x, z, count, side } of rows) {
      for (let i = 0; i <= count; i++) {
        const at = z + i * 4.43
        assert.equal(walk.floor(x, at), null)
        if (i === count) break
        const mid = at + 2.215
        near(hit([x, 1.6, mid], [0, 1, 0]).distance, 2.08, 0.04)
        // The north end bay has a closed return behind its arch.
        if (mid < 761) continue
        assert.equal(walk.floor(x, mid), 0)
        cross([x + side * 0.91, mid], [x - side * 0.82, mid])
      }
    }
    cross([882.85, 811.2], [882.85, 853.45])
    cross([896.9, 811.2], [896.9, 853.45])
    cross([882.85, 762], [882.85, 799.7])
    cross([896.9, 766.4], [896.9, 781.7])
    assert.equal(walk.floor(895.7, 833), null)
    assert.equal(walk.floor(899, 793), null)
  })
  await t.test('Grade walk is paved through the slab with clear shoulders and camera pull-in', () => {
    for (const dz of [-1.2, 0, 1.2]) {
      cross([876.6, 811.2 + dz], [903.75, 811.2 + dz])
      for (const x of [879.01, 881.7, 889, 897.6, 900.99]) {
        near(pavingHeight(x, 811.2 + dz), 0.048, 0.004)
      }
    }
    function pavingHeight(x, z) {
      return 1 - hit([x, 1, z], [0, -1, 0]).distance
    }
    near(hit([889, 1.6, 811.2], [0, 1, 0]).distance, 2.58)
    assert.equal(walk.cameraDistance({ x: 889, y: 0, z: 811.2 }, Math.PI / 2, 5.65, 2.55), 5.65)
    assert.ok(walk.cameraDistance({ x: 889, y: 0, z: 811.2 }, Math.PI / 2, 8, 5.6) < 6)
    assert.ok(walk.cameraDistance({ x: 888, y: 0, z: 809 }, 0, 5.65, 2.55) < 2)
    cross([877, 754], [877, 811.2], [877, 855], [880, 869], [884, 868])
    for (const [x, z] of [
      [901, 834.6],
      [904.45, 859.5],
      [885, 754.02],
      [885, 876.94],
      [899, 883.94],
      [957.67, 877],
      [899.38, 767.4],
      [899.38, 774.5],
    ])
      near(pavingHeight(x, z), 0.04, 0.01)
  })
  await t.test('Door walks reach the glass but never cross a wall or a trunk', () => {
    for (const [start, stop, inside] of [
      [
        [888, 811.2],
        [888, 808.22],
        [888, 807.4],
      ],
      [
        [903.7, 834.6],
        [896.5, 834.6],
        [895.7, 834.6],
      ],
      [
        [886.45, 752.5],
        [886.45, 755.7],
        [886.45, 756.6],
      ],
      [
        [899, 885.2],
        [899, 882.7],
        [899, 881.86],
      ],
      [
        [959.4, 870.3],
        [953.64, 870.3],
        [952.8, 870.3],
      ],
      [[904.5, 859.5], around(7.25, (3 * Math.PI) / 4), around(6.25, (3 * Math.PI) / 4)],
    ]) {
      cross(start, stop)
      assert.equal(walk.floor(...inside), null)
      const [x, z] = start
      const d = [inside[0] - x, 0, inside[1] - z]
      assert.ok(hit([x, 1.3, z], d).distance < Math.hypot(...d))
      for (const [kind, u, v] of planting)
        if (kind === 0) {
          const t = Math.max(0, Math.min(1, ((u - x) * d[0] + (v - z) * d[2]) / (d[0] ** 2 + d[2] ** 2)))
          assert.ok(Math.hypot(x + t * d[0] - u, z + t * d[2] - v) > 0.65)
        }
    }
    assert.equal(planting.filter(([kind, x, z]) => kind === 0 && x === 899.6 && z < 854).length, 5)
    assert.ok(planting.every(([, x, z]) => !onStreet(x, z) && !(x >= 909 && z < 804)))
  })
  await t.test('Named arrival, walk landing and both edges of the Lot 12X approach', () => {
    const [, name, ...pin] = namedPlaces.find(([code]) => code === 'PH')
    const car = landingAt(...point(pin), name)
    assert.equal(coreViews.PH, view)
    assert.equal(car.view, view)
    assert.ok(onStreet(car.x, car.z))
    assert.ok(walk.exit(car))
    const stop = walk.landing(...point(pin), car, name)
    near(stop.x, view[0])
    near(stop.z, view[2])
    assert.ok(walk.cameraDistance(stop, stop.angle, 5.65, 2.55) > 4)
    for (let z = 719; z < 745; z += 0.2)
      for (const side of [-1, 0, 1]) {
        const x = 889 + (side * carWidth) / 2
        for (const offset of [-carLength / 2, 0, carLength / 2]) assert.ok(onStreet(x, z + offset))
        assert.ok(!nearby(x, z, false, 2.25))
      }
    const bay = nearby(889, 731, true, 8)
    assert.ok(bay)
    assert.ok(walk.exit(bay))
  })
})
