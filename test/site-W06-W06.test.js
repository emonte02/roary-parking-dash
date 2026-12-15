import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { arenaArrivals, arenaHatch, arenaPaths, athleticsSigns } from '../src/arena-site.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { lotSpaces, nearby, route } from '../src/route.js'
import { at, W06, yaw } from '../src/sites/W06-W06/plan.js'
import { onStreet } from '../src/streets.js'
import { revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { arenaDrives } from './arena-drives.js'

function near(value, expected, tolerance = 0.04) {
  assert.ok(Math.abs(value - expected) < tolerance, value + ' vs ' + expected)
}

test('West 6 keeps the low ridge, recessed thresholds and unobstructed Lot 31 approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { westSix } = await import('../src/sites/W06-W06/model.js')
  const root = new Group(),
    plants = []
  westSix(root, (...p) => plants.push(p))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  const cast = ([x, z], y, dir) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(...dir)).intersectObject(root, true)[0]
  const top = (p, y = 10) => cast(p, y, [0, -1, 0])?.point.y
  function both(points) {
    for (const path of [points, points.toReversed()]) {
      const floor = (x, z, y) => {
        const [sx, sz] = athleticsSigns['Lot 31']
        if (Math.hypot(x - sx, z - sz) < 0.95) return null
        if (plants.some(([kind, a, b]) => kind < 2 && Math.hypot(x - a, z - b) < 0.73)) return null
        return walk.floor(x, z, y)
      }
      assert.equal(trace({ mode: 'walk', points: path }, floor), null, JSON.stringify(path))
    }
  }
  await t.test('county roof elevations and independent end checks', () => {
    assert.equal(groundPlans.W06, W06)
    assert.equal(coreViews.W06, undefined)
    assert.equal(W06.length, 1)
    near(top([348.87, 618.6]), 4.76)
    near(top([350.53, 682.05]), 4.76)
    for (const x of [345.6, 353.78]) near(top([x, 650.8]), 3.83)
    near(cast([348.84, 609], 1.6, [0, 0, 1]).distance, 7.79)
    near(cast([350.57, 690], 1.6, [0, 0, -1]).distance, 5.53)
    near(cast([342, 635], 1.6, [1, 0, 0]).distance, 2.62)
    assert.equal(walk.floor(349, 650), null)
    assert.ok(plants.every(([, x, z]) => x < 358 && !onStreet(x, z)))
  })
  await t.test('The SAAC reveal and chase transition clear the north hood and east pitch', () => {
    // The last part of the rear camera sweep crosses W06 in plan.
    // Probe the vertical clearance and the actual sight line to the car.
    const [x, z, angle] = arenaArrivals.SAAC
    const view = coreViews.SAAC
    const car = new Vector3(x, 1.2, z)
    for (const portrait of [true, false]) {
      for (let j = 0; j <= 100; j++) {
        const chase = j / 100
        const zoom = portrait ? 1.62 - 0.39 * chase : 1.08
        const distance = (13 - 3.4 * chase) * zoom
        const road = new Vector3(
          x - distance * Math.sin(angle),
          (11.55 - 8.02 * chase) * zoom,
          z - distance * Math.cos(angle),
        )
        assert.ok(road.y - (top([road.x, road.z], 30) ?? 0) > 0.4)
        const sight = car.clone().sub(road)
        const ray = new Raycaster(road, sight.clone().normalize(), 0, sight.length())
        assert.equal(ray.intersectObject(root, true).length, 0)
        // Follow the separate named-arrival arc at both camera extremes
        // and halfway through the change of driving view.
        if (j % 50) continue
        for (let step = 0; step <= 56; step++) {
          const remaining = step / 20
          const t = Math.min(1, remaining / 1.18)
          const mix = t * t * (3 - 2 * t)
          const eye = road
            .clone()
            .lerp(new Vector3(view[0] - 2 * remaining, view[1] + remaining, view[2]), mix)
          eye.y += revealLift(view, mix)
          assert.ok(eye.y - (top([eye.x, eye.z], 50) ?? 0) > 0.18)
        }
      }
    }
  })
  await t.test(
    'Five closed leaves or pairs behind real returns, including the north and west service doors',
    () => {
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      for (const [u, v, dir] of [
        [3.19, -1, [s, 0, c]],
        ...[13.86, 60.9].map((d) => [-5.685, d, [c, 0, -s]]),
        ...[25.75, 50.78].map((d) => [5.685, d, [-c, 0, s]]),
      ]) {
        const offset = (d) => (v < 0 ? at(u + d, v) : at(u, v + d))
        near(cast(offset(0.26), 1.65, dir).distance, 1.124, 0.01)
        near(cast(offset(-1.23), 1.65, dir).distance, 1, 0.02)
        near(top(at(u + dir[0] * 0.25, v + dir[2] * 0.25), 0.5), 0.045, 0.005)
      }
      near(top([352, 614.3]), 2.97)
      near(top([351.92, 612.56], 0.5), 0.034)
      both([
        [353, 605],
        [353, 612],
        [352, 613.55],
      ])
      both([
        [341.46, 613.85],
        [341.46, 616],
        [342.1, 638.8],
        [342.28, 646],
        [342.5, 678],
        [342.5, 686],
        [351, 686],
        [358.8, 686],
        [358.8, 667.7],
      ])
    },
  )
  await t.test(
    'Both sidewalks reach covered pads and keep the high and chase cameras outside the roof',
    () => {
      for (const [station, axis, approach, edge, post] of [
        [25.75, 641.43, 357.85, 366.23, 1.72],
        [50.78, 667.755, 358.2, 366.64, 1.55],
      ]) {
        const [x, z] = at(4.685, station)
        const pad = at(6.8, station)
        near(top(pad), 3.26, 0.1)
        near(top(pad, 1), 0.045)
        assert.equal(walk.floor(x + 0.18, z), null)
        const center = station - (station < 30 ? 0.38 : 0.14)
        for (const side of [-1, 1]) assert.equal(walk.floor(...at(7.08, center + side * post)), null)
        for (const d of [-0.46, 0, 0.46]) {
          const start =
            station < 30
              ? [
                  [372.6, 634.11 + d],
                  [365.14, 634.11 + d],
                  [365.14, axis + d],
                ]
              : [[373, axis + d]]
          both([...start, [approach, axis + d], [x + 2.15, z + d], [x + 0.62, z + d]])
          assert.ok(
            arenaPaths.some(
              (r) =>
                r[0][0] > 350 &&
                r[0][0] < x + 2 &&
                r[0][1] < axis + d &&
                r[2][0] >= edge - 0.05 &&
                r[2][1] > axis + d,
            ),
          )
          for (const [distance, height] of [
            [8, 5.6],
            [5.65, 2.55],
          ]) {
            for (let i = 0.43; i < 4; i += 0.1) {
              const p = { x: x + i, y: 0, z: z + d }
              assert.equal(walk.cameraDistance(p, yaw - Math.PI / 2, distance, height), distance)
            }
          }
        }
      }
    },
  )
})

test('Lot 31 turn, parking row and marked access aisle stay usable', () => {
  const path = route(arenaDrives['lot-thirty-one'])
  for (let i = 0; i < path.length; i += 0.15) {
    const { x, z, angle } = path.sample(i)
    assert.equal(floorAt(x, z, 0), 0)
    assert.equal(nearby(x, z, false, 2.25), null)
    const s = Math.sin(angle),
      c = Math.cos(angle)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2])
        assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c))
  }
  const bay = nearby(372.46, 634.11, true, 8)
  assert.ok(bay && !bay.use)
  assert.equal(floorAt(bay.x, bay.z, 0), 0)
  const pair = lotSpaces.filter(
    (b) => b.use === 'accessible' && b.x > 365 && b.x < 373 && b.z > 662 && b.z < 674,
  )
  assert.deepEqual(pair.map(arenaHatch).sort(), [-1, 0])
  near((pair[0].z + pair[1].z) / 2, 667.75)
})
