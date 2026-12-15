import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby } from '../src/route.js'
import { gazeboNine } from '../src/sites/GZ9-GZ9/model.js'
import { gazeboEye } from '../src/sites/GZ9-GZ9/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth, parkingPose } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
gazeboNine(root)
batch(root)
root.updateMatrixWorld(true)
const map = walkingMap(root)

function hit(origin, dir, far = 12) {
  const ray = new Raycaster(new Vector3(...origin), new Vector3(...dir).normalize(), 0, far)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}

function near(value, target, tolerance = 0.03) {
  assert.ok(Math.abs(value - target) < tolerance, value + ' vs ' + target)
}

function walk(points) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, map.floor)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

// The public lidar in both years puts one corner almost due north.
// Rotate the probes to test all four sides independently of the builder.
function point(i, u, v = 0) {
  const a = ((41.5 + 90 * i) * Math.PI) / 180
  return [543.83 + u * Math.cos(a) - v * Math.sin(a), 857.77 + u * Math.sin(a) + v * Math.cos(a)]
}

test('GZ9 has a low square hip over a smaller walkable pad at the preserve bend', () => {
  const top = ([x, z], y = 6) => y - hit([x, y, z], [0, -1, 0])
  near(top(point(0, 0)), 3.78, 0.06)
  for (let i = 0; i < 4; i++) {
    near(top(point(i, 1.92)), 3.14)
    near(top(point(i, 3.8, 2)), 2.54)
    assert.equal(top(point(i, 3.9)), -Infinity)
    near(top(point(i, 3.61), 2), 0.04)
    assert.equal(top(point(i, 3.67), 2), -Infinity)
  }
  assert.deepEqual(groundPlans.GZ9, [])
  assert.equal(coreViews.GZ9, undefined)
})

test('All four piers and their wider feet collide while the open bays stay clear', () => {
  for (let i = 0; i < 4; i++) {
    const [x, z] = point(i, 3.03, 3.03)
    const direction = [x - 543.83, 0, z - 857.77]
    near(hit([543.83, 1.72, 857.77], direction), 4.21)
    near(hit([543.83, 0.16, 857.77], direction), 4.09)
    assert.equal(map.floor(x, z), null)
    assert.equal(map.floor(...point(i, 2.64, 2.64)), null)
    assert.equal(map.floor(...point(i, 2.56, 2.56)), 0)
    for (const shift of [-2.25, 0, 2.25]) {
      walk([point(i, 4.5, shift), point(i, -4.5, shift)])
      const [a, b] = point(i, 3.03, shift)
      assert.ok(hit([a, 0.04, b], [0, 1, 0]) > 2.25)
      assert.equal(drivable(a, b), false)
    }
  }
})

test('The northeast opening lines up with the garden walk and leaves the running trail clear', () => {
  near(point(0, 0, -3.63)[0], 546.24)
  near(point(0, 0, -3.63)[1], 855.05)
  for (const side of [-0.63, 0, 0.63]) {
    walk([[547.65 + side, 845], [547.91 + side, 853.32], point(0, side, -3.6), point(0, side)])
  }
  walk([
    [550.4, 831.5],
    [550.51, 859.89],
    [551.4, 864.25],
    [558, 869.25],
  ])
  walk([[558, 869.25], [551.42, 864.31], point(0, 0)])
  assert.equal(gazeboEye(547.91, 853.32), false)
  assert.equal(gazeboEye(550.51, 857.5), false)
})

test('The eye-level zone covers the roof and both chase distances clear the approaches', () => {
  for (let i = 0; i < 4; i++) {
    assert.ok(gazeboEye(...point(i, 3.8, 3.75)))
    assert.ok(gazeboEye(...point(i, 0)))
    for (const r of [4.2, 5.5, 7, 9.5]) {
      const [x, z] = point(i, r)
      assert.equal(gazeboEye(x, z), false)
      for (const [reach, height] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        for (let j = 0; j < 24; j++) {
          const a = (j * Math.PI) / 12
          const d = map.cameraDistance({ x, z, y: 0 }, a, reach, height)
          if (d <= 2.15) continue
          const dir = [-Math.sin(a), (height - 1.3) / reach, -Math.cos(a)]
          assert.equal(hit([x, 1.3, z], dir, d * Math.hypot(...dir)), Infinity)
        }
      }
    }
  }
})

test('South lot turns fit the full sedan and the ballpark crossing reaches GZ9 on foot', () => {
  for (const [x, z, u, v] of [
    [418.91, 897.25, 422, 903.2],
    [500.32, 931.95, 504, 937],
  ]) {
    const bay = nearby(x, z, true, 0.2)
    assert.ok(bay)
    const from = { x: u, z: v, angle: 1.5 * Math.PI }
    const angle = Math.PI + bay.angle
    for (let i = 0; i <= 60; i++) {
      const p = parkingPose(from, { x, z, y: 0 }, angle, i / 60)
      assert.equal(nearby(p.x, p.z, false, 2.25), null)
      const s = Math.sin(p.angle),
        c = Math.cos(p.angle)
      for (const side of [-carWidth / 2, carWidth / 2]) {
        for (const end of [-carLength / 2, 0, carLength / 2]) {
          assert.ok(onStreet(p.x + side * c + end * s, p.z - side * s + end * c))
        }
      }
    }
    assert.ok(map.exit({ x, z, angle, y: 0 }))
  }
  walk([
    [418.91, 897.25],
    [418.91, 891.3],
    [419.5, 887.1],
    [421, 871.2],
    [421, 846.3],
    [429.8, 846.3],
    [435, 848.62],
    [495, 848.62],
    [498.2, 850.5],
    [520, 850.5],
    [535, 851.1],
    point(0, -5.4),
    point(0, 0),
  ])
})
