import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, lotSpaces, nearby, route } from '../src/route.js'
import { AS, stair, studioFloor, view } from '../src/sites/047-AS/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'

function close(actual, expected, tolerance = 0.035) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' expected near ' + expected)
}

test('047 AS uses the northeast corner for both public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { artStudio } = await import('../src/sites/047-AS/model.js')
  const root = new Group(),
    hedge = []
  artStudio(root, (...p) => hedge.push(p))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function hit(a, b) {
    const start = new Vector3(...a)
    const delta = new Vector3(...b).sub(start),
      far = delta.length()
    return new Raycaster(start, delta.normalize(), 0, far).intersectObject(root, true)[0]?.point
  }
  const top = (x, z, y = 15) => hit([x, y, z], [x, -0.1, z])?.y
  const clear = (a, b) => assert.equal(hit(a, b), undefined, 'blocked from ' + a + ' to ' + b)
  function both(...path) {
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null, 'walk ' + points)
  }

  await t.test('Tall block, low L, corner glass, inset service bay and outer wall', () => {
    assert.equal(groundPlans.AS, AS)
    for (const [x, z, h] of [
      [430, 951, 8.42],
      [439, 954.8, 8.42],
      [444, 951, 3.93],
      [438, 944.9, 3.93],
      [436.6, 951.05, 9.5],
      [419.5, 947.36, 9.09],
      [415.35, 950.6, 4.05],
    ])
      close(top(x, z), h)
    close(hit([410, 6.7, 952], [420, 6.7, 952]).x, 416.2)
    close(hit([450, 6.7, 952], [440, 6.7, 952]).x, 441.7)
    close(hit([430, 7, 960], [430, 7, 950]).z, 955.55)
    close(hit([426.3, 2.65, 943], [426.3, 2.65, 948]).z, 946.35)
    close(hit([437.8, 1.5, 945], [437.8, 1.5, 950]).z, 947.11)
    close(hit([444, 1.5, 949.5], [440, 1.5, 949.5]).x, 440.71)
    for (const [x, z] of [
      [437.8, 947.1],
      [441.04, 949.5],
      [429, 946.2],
      [426.3, 946.04],
      [430, 955.6],
      [416.2, 952],
    ])
      assert.equal(walk.floor(x, z), null, 'wall at ' + [x, z])
    // Projected paint lies just proud of the wall only inside the taper.
    const depth = (x, y) => hit([x, y, 943], [x, y, 947]).z
    assert.ok(depth(434.1, 7.9) < depth(434.1, 5.4) - 0.015)
    close(depth(434.1, 7.9), depth(435, 5.4), 0.005)
  })

  await t.test(
    'Apron surfaces meet both shared walks outside the porch, with room beside inclined feet',
    () => {
      assert.ok(hedge.length >= 10 && hedge.every(([kind, x]) => kind === 2 && x < 414))
      for (const x of [421.04, 424.96]) close(top(x, 933.31), 0.065)
      for (const z of [934.64, 941.2, 949.5]) close(top(446.28, z, 1.5), 0.07)
      for (const x of [420.38, 422.65, 424.78, 427.8]) {
        close(top(x, 944.94), 1.58)
        assert.equal(walk.floor(x, 944.94), null)
      }
      for (const z of [946.72, 951.64, 954.18]) {
        close(top(444.57, z, 2), 0.838)
        assert.equal(walk.floor(444.57, z), null)
      }
      for (const [x, z] of [
        [445.99, 944.65],
        [446, 948.79],
        [439.18, 944.65],
        [413.57, 940],
      ])
        assert.equal(walk.floor(x, z), null)
      both([416.5, 930.2], [416.5, 932.55], [423, 932.55], [423, 941], [426.3, 942.1], [426.3, 945.2])
      both([437.8, 946.45], [437.8, 945.25], [442.9, 945.25], [442.9, 949.5], [441.49, 949.5])
      both([447.1, 932.1], [447.1, 949.5], [441.49, 949.5])
      for (const d of [-0.12, 0, 0.12]) {
        both([437.8 + d, 932.25], [437.8 + d, 946.45])
        both([447.1, 949.5 + d], [441.49, 949.5 + d])
      }
      for (const d of [-0.48, 0, 0.48]) {
        for (const y of [0.12, 1.75]) {
          clear([447.1, y, 949.5 + d], [441.48, y, 949.5 + d])
          clear([437.8 + d, y, 932.25], [437.8 + d, y, 946.45])
        }
      }
    },
  )

  await t.test('West stair has individual treads, protected edges and a low route under its high end', () => {
    const { x, foot, tread, count, top: rise, end } = stair
    for (let i = 0; i < count; i++) {
      const z = foot + tread * (i + 0.5),
        y = (rise * (i + 1)) / count
      close(top(x, z), y, 0.01)
      close(studioFloor(x, z, y), y)
      assert.equal(studioFloor(x + 0.45, z, y), null)
    }
    for (const direction of [1, -1]) {
      const run = [
        [x, foot - 0.3],
        [x, end - 0.6],
      ]
      const points = direction === 1 ? run : run.toReversed()
      const y = direction === 1 ? 0 : rise
      assert.equal(trace({ points, mode: 'walk', y }, studioFloor), null)
    }
    assert.equal(studioFloor(414.36, foot - 0.1, 0), null)
    assert.equal(studioFloor(x, foot + 1.5, 0), null)
    assert.equal(studioFloor(x, end - 0.15, rise), null)
    assert.equal(studioFloor(x, end - 0.6, 0), 0)
    assert.equal(studioFloor(x + 0.66, end - 0.12, 0), null)
    clear([x, 2.1, 948], [x, 2.1, 951.4])
  })

  await t.test(
    'Named trip shows the pair on phone and desktop, then clears the street and walking cameras',
    () => {
      const [, name, u, v] = labels.find(([k]) => k === 'AS')
      const pin = point([u, v]),
        car = landingAt(...pin, name)
      assert.equal(coreViews.AS, view)
      assert.equal(car.view, view)
      const start = walk.landing(...pin, car, name)
      close(start.x, 447.1)
      close(start.z, 932.1)
      both([start.x, start.z], [437.8, 932.1], [437.8, 946.45])
      for (const [d, h] of [
        [5.65, 2.55],
        [8, 5.6],
      ]) {
        const dist = walk.cameraDistance(start, start.angle, d, h)
        assert.ok(dist > 3.8)
        clear(
          [start.x - dist * Math.sin(start.angle), h, start.z - dist * Math.cos(start.angle)],
          [start.x, 1.3, start.z],
        )
      }
      for (const aspect of [390 / 844, 844 / 390]) {
        for (const seconds of [0, 1.18, 2.8]) {
          const fov = 52 + (seconds ? Math.max(0, Math.min(43, (1.1 - aspect) * 65)) : 0)
          const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
          camera.position.set(view[0] - 2 * seconds, view[1] + seconds, view[2])
          camera.lookAt(...view.slice(3))
          camera.updateMatrixWorld()
          for (const xyz of [
            [437.8, 1.55, 946.1],
            [441.65, 8.35, 946.08],
          ]) {
            clear(camera.position.toArray(), xyz)
            const q = new Vector3(...xyz).project(camera)
            assert.ok(Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)) < 1)
          }
        }
      }
      // Cover both the local named landing and the north aisle used on the assembled surface.
      for (const p of [car, { x: 436, z: 920, angle: -Math.PI / 2 }]) {
        assert.ok(walk.exit(p))
        for (const [d, h] of [
          [21.06, 18.71],
          [11.81, 4.34],
          [14.04, 12.47],
          [10.37, 3.81],
        ]) {
          const eye = new Vector3(p.x - d * Math.sin(p.angle), h, p.z - d * Math.cos(p.angle))
          clear(eye.toArray(), [p.x, 1, p.z])
          for (let i = 0; i <= 40; i++) {
            const t = i / 40,
              m = t * t * (3 - 2 * t)
            const a = eye.clone().lerp(new Vector3(view[0] - 2.36 * t, view[1] + 1.18 * t, view[2]), m)
            a.y += revealLift(view, m)
            clear(a.toArray(), [a.x, a.y + 5, a.z])
          }
        }
      }
    },
  )
})

test('AS north lot release, parking and drive around the south bend fit the car', () => {
  function sweep(points) {
    const path = route(points)
    for (let i = 0; i <= path.length; i += 0.14) {
      const { x, z, angle } = path.sample(i),
        c = Math.cos(angle),
        s = Math.sin(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const dx of [-carWidth / 2, carWidth / 2])
        for (const dz of [-carLength / 2, 0, carLength / 2])
          assert.ok(drivable(x + dx * c + dz * s, z - dx * s + dz * c), 'off road at ' + [x, z])
    }
  }
  sweep([
    [438.2, 920],
    [436, 920],
    [425, 920],
  ])
  sweep([
    [409, 959.8],
    [424, 959.8],
    [427.8, 960.1],
    [430.8, 961.35],
    [433, 963.45],
    [434.8, 966.4],
    [435.15, 971],
  ])
  const bay = lotSpaces.find((p) => p.open && !p.use && p.x > 426 && p.x < 454 && p.z > 913 && p.z < 929)
  assert.ok(bay)
  sweep([
    [bay.x, 920],
    [bay.x, bay.z],
  ])
})
