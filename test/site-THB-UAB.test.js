import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { onStreet } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import {
  UAB,
  apartmentBFloor,
  approach,
  flights,
  run,
  site,
  steps,
  upper,
  view,
} from '../src/sites/THB-UAB/plan.js'

const name = 'University Apartments · B'
const close = (a, b, epsilon = 0.01) => assert.ok(Math.abs(a - b) < epsilon, `${a} != ${b}`)

async function scene(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { apartmentB } = await import('../src/sites/THB-UAB/model.js')
  const root = new Group()
  const trunks = []
  apartmentB(root, (kind, x, z) => {
    if (kind < 2) trunks.push([x, z])
  })
  batch(root)
  root.updateMatrixWorld(true)
  const map = walkingMap(root)
  // The integration checkout installs this hook in the walking index.
  // Run the same dispatch on the isolated base, including explicit nulls.
  function floor(x, z, previous = 0) {
    const h = apartmentBFloor(x, z, previous, 0.4)
    return h === undefined ? map.floor(x, z, previous) : h
  }
  function height([x, z], y = 12) {
    const ray = new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0))
    return ray.intersectObject(root, true)[0]?.point.y
  }
  return { map, floor, height, trunks }
}

test('UAB reserves the cross-court and lower gallery walks, with a separate utility roof', async (t) => {
  const { height, map } = await scene(t)
  assert.equal(groundPlans.UAB, UAB)
  for (const pos of [
    [9, -4],
    [27, 2],
    [3, 9],
    [11, 18],
    [33, 15],
  ]) {
    close(height(site(...pos)), 5.76)
    assert.equal(map.floor(...site(...pos)), null)
  }
  close(height(site(27, 15)), 3)
  assert.equal(map.floor(...site(27, 15)), null)
  for (const pos of [
    [6.2, 6],
    [11, -0.8],
    [30.2, 9.25],
    [7.6, 13.2],
    [15.2, 0.7],
  ]) {
    const point = site(...pos)
    assert.equal(map.floor(...point), 0)
    close(height(point, 4), upper)
    close(apartmentBFloor(...point, upper, 0.4), upper)
  }
  for (const pos of [
    [5.3, 9],
    [11, -1.6],
    [31, 9.5],
    [7.5, 14.2],
    [16.2, 0.5],
    [26.8, 14],
  ]) {
    assert.equal(map.floor(...site(...pos)), null)
  }
})

test('All three flights meet the actual stair mesh, reject side entry and cross the toe in both directions', async (t) => {
  const { floor, height } = await scene(t)
  assert.equal(flights.length, 3)
  for (const { x, z, dx, dz } of flights) {
    const point = (d, side = 0) => site(x + dx * d - dz * side, z + dz * d + dx * side)
    for (let i = 0; i < steps; i++) {
      const mid = point(((i + 0.5) * run) / steps)
      const y = upper * (1 - i / steps)
      close(height(mid, 4), y)
      close(floor(...mid, y), y, 0.105)
    }
    assert.equal(floor(...point(run / 2), 0), null)
    assert.equal(floor(...point(run / 2, 0.47), upper / 2), null)
    assert.equal(floor(...point(run / 2, -0.47), upper / 2), null)
    assert.equal(floor(...point(run + 0.4)), 0)
    const walk = [point(run + 0.8), point(-0.64)]
    for (const [points, y, end] of [
      [walk, 0, upper],
      [walk.toReversed(), upper, 0],
    ]) {
      let last
      const sample = (x, z, prev) => (last = floor(x, z, prev))
      assert.equal(trace({ mode: 'walk', points, y }, sample), null)
      close(last, end)
    }
  }
  for (const route of [
    [
      [6.18, 5.9],
      [6.18, 12.7],
      [7.58, 12.7],
    ],
    [
      [7.91, -0.75],
      [13.6, -0.75],
      [13.6, 0.66],
      [15.35, 0.66],
    ],
    [
      [30.25, 7.72],
      [30.25, 10.8],
    ],
  ]) {
    const points = route.map((p) => site(...p))
    for (const y of [0, upper]) {
      assert.equal(trace({ mode: 'walk', points, y }, floor), null)
      assert.equal(trace({ mode: 'walk', points: points.toReversed(), y }, floor), null)
    }
  }
})

test('South walk meets the parking apron, lines up the named arrival and reaches both courts', async (t) => {
  const { map, floor, height, trunks } = await scene(t)
  assert.equal(coreViews.UAB, view)
  const car = landingAt(1650, 388, name)
  assert.equal(car.view, view)
  for (let i = 0; i <= 10; i++) {
    const x = car.x + i * Math.sin(car.angle),
      z = car.z + i * Math.cos(car.angle)
    assert.ok(onStreet(x, z))
    assert.equal(nearby(x, z, false, 2.25), null)
  }
  const landing = map.landing(1650, 388, car, name)
  close(landing.x, 1652.6)
  close(landing.z, 401.6)
  assert.equal(map.cameraDistance(landing, landing.angle, 4, 2.6), 4)
  const { center, end, width } = approach
  const [x, z] = site(center, end)
  close(x, 1652.8)
  close(z, 405)
  close(width, 1.7)
  for (const offset of [-0.8, 0, 0.8]) {
    for (let v = 12.7; v < end; v += 0.25) {
      const p = site(center + offset, v)
      close(height(p, 1), 0.049)
      assert.ok(!onStreet(...p))
      for (const [tx, tz] of trunks) assert.ok(Math.hypot(tx - p[0], tz - p[1]) > 0.72)
    }
  }
  for (const branch of [
    [
      [12, 11.4],
      [7.55, 11.4],
      [7.55, 13.3],
    ],
    [
      [13.15, 11.4],
      [13.15, 5.2],
      [12.4, 0.3],
      [12.4, -0.7],
    ],
    [
      [24, 11.4],
      [27, 11.7],
      [27, 12.85],
      [29, 12.85],
    ],
    [
      [24, 11.4],
      [28.5, 11],
      [30.24, 10.65],
      [30.24, 9.5],
    ],
  ]) {
    const route = [[center, end], [center, 11.45], ...branch].map((p) => site(...p))
    for (const points of [route, route.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, floor), null)
  }
})
