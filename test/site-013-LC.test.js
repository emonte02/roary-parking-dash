import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, TextureLoader, Texture, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { LC, view } from '../src/sites/013-LC/plan.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const close = (n, expected, tol = 0.035) => assert.ok(Math.abs(n - expected) < tol, n + ' vs ' + expected)

test('Labor Center and the north gallery', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
  const { laborCenter } = await import('../src/sites/013-LC/model.js')
  const p = new Group()
  const trees = []
  laborCenter(p, (kind, x, z) => {
    if (kind < 2) trees.push({ kind, x, z })
  })
  batch(p)
  p.updateMatrixWorld(true)
  const walk = walkingMap(p)
  const [, title, u, v] = labels.find(([code]) => code === 'LC')
  const start = point([u, v])
  const ray = (a, b) =>
    new Raycaster(new Vector3(...a), new Vector3(...b).normalize(), 0, 80).intersectObject(p, true)[0]
  function clear(a, b) {
    const d = b.clone().sub(a)
    assert.ok(
      (ray(a.toArray(), d.toArray())?.distance ?? Infinity) > d.length(),
      a.toArray() + ' to ' + b.toArray(),
    )
  }
  function cross(points) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ points: path, mode: 'walk' }, walk.floor), null, JSON.stringify(path))
  }

  await t.test('The main roof, raised southwest return, lower hood and two copper caps are distinct', () => {
    assert.equal(groundPlans.LC, LC)
    for (const [x, z, h] of [
      [844, 557, 12.41],
      [833, 569.32, 13.62],
      [836.8, 542.8, 11.06],
      [858.35, 539.37, 13.67],
      [852.93, 540.51, 13.63],
    ]) {
      close(ray([x, 24, z], [0, -1, 0]).point.y, h)
    }
    // A real ventilated glass corner on both sides of the stair.
    for (const [x, z, dx, dz] of [
      [857.06, 535, 0, 1],
      [862, 538.14, -1, 0],
    ]) {
      assert.ok(ray([x, 6, z], [dx, 0, dz]).object.material.envMap)
      assert.ok(!ray([x, 11.4, z], [dx, 0, dz]).object.material.envMap)
    }
    for (const x of [857.48, 858.35, 859.22]) close(ray([x, 6, 536], [0, 0, 1]).point.z, 537.003)
    assert.equal(trees.filter(({ kind }) => kind === 0).length, 5)
    assert.ok(trees.every(({ z }) => z < 540))
  })

  await t.test('The four arches spring up from solid piers and connect both ends of the arcade', () => {
    for (const x of [829.6, 835.03, 840.46, 845.89, 851.32]) assert.equal(walk.floor(x, 541.55), null)
    for (const x of [832.315, 837.745, 843.175, 848.605]) {
      close(ray([x, 1, 541.52], [0, 1, 0]).point.y, 3.46)
      assert.ok(ray([x - 2.24, 1, 541.52], [0, 1, 0]).point.y < 2.85)
      cross([
        [x, 540.91],
        [x, 543.1],
      ])
      for (const y of [1.7, 2.55]) clear(new Vector3(x, y, 540.8), new Vector3(x, y, 543.1))
    }
    for (const z of [542.76, 543.1, 543.5]) {
      cross([
        [827.8, z],
        [863.54, z],
      ])
      clear(new Vector3(827.8, 2.6, z), new Vector3(863.54, 2.6, z))
    }
    for (const x of [827.16, 827.8, 828.44, 828.8, 862.9, 863.54, 864.18])
      cross([
        [x, 532],
        [x, 581.9],
      ])
    cross([
      [827.8, 574.5],
      [863.54, 574.5],
    ])
  })

  await t.test('Paving reaches each threshold, with room to turn back but no entry into walls', () => {
    // Start, last clear step, then a point inside the solid.
    for (const [x, z, a, b, c, d] of [
      [835.4, 575, 835.4, 571.98, 835.4, 571.1],
      [840.9, 575, 840.9, 570.2, 840.9, 569.4],
      [846.45, 574.5, 846.45, 569.5, 846.45, 568.5],
      [850.3, 582, 850.3, 569.5, 850.3, 568.5],
      [827.8, 557.75, 831.1, 557.75, 832.1, 557.75],
      [863.54, 554.25, 860.45, 554.25, 859.61, 554.25],
      [863.54, 563.25, 860.45, 563.25, 859.61, 563.25],
      [858, 543.1, 858, 542.23, 858, 541.48],
      ...[841.5, 848.2, 850.95].map((x) => [x, 543.1, x, 544.93, x, 545.8]),
    ]) {
      cross([
        [x, z],
        [a, b],
      ])
      assert.equal(walk.floor(c, d), null)
      clear(new Vector3(x, 1.65, z), new Vector3(a, 1.65, b))
      // Probe the leaf to one side of the meeting stile on paired doors.
      const glass = ray([a + Math.sign(d - b) * 0.22, 1.5, b + Math.sign(c - a) * 0.22], [c - a, 0, d - b])
      assert.ok(glass.distance < 1 && glass.object.material.envMap, [x, z].join(','))
      const surface = ray([a, 0.9, b], [0, -1, 0])
      assert.ok(surface.point.y >= 0 && surface.point.y < 0.06)
    }
    for (const [x, z] of [
      [844, 569.64],
      [832.1, 559.92],
      [857.65, 538],
      [853, 540.4],
      [860.6, 553],
    ])
      assert.equal(walk.floor(x, z), null)
    cross([
      [853, 635],
      [852.4, 626],
      [843.3, 602],
      [840.9, 594],
      [842, 587.4],
      [849, 586.5],
      [850, 582],
      [850, 575],
      [846.45, 574],
      [846.45, 569.5],
    ])
    cross([
      [909.47, 641.55],
      [915.4, 641.55],
      [915.4, 621.6],
      [908.95, 621.6],
      [907.6, 615],
      [907.6, 592.9],
      [882, 592.9],
      [872, 590.3],
      [866.2, 589.8],
      [861, 587.8],
      [853, 584.2],
      [850, 580.5],
      [850, 575],
    ])
  })

  await t.test('Street landing, both camera flights and the walking stop face clear approaches', () => {
    const car = landingAt(...start, title)
    assert.equal(car.view, coreViews.LC)
    assert.equal(car.view, view)
    const [x, y, z] = car.view
    const stop = walk.landing(...start, car, title)
    close(stop.x, 853)
    close(stop.z, 589.6)
    assert.equal(walk.cameraDistance(stop, stop.angle, 4, 2.6), 4)
    for (const dx of [846.45, 850.3])
      cross([
        [stop.x, stop.z],
        [850.2, 582],
        [850.2, 574.5],
        [dx, 573.6],
        [dx, 569.5],
      ])
    for (const [distance, height] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const eye = new Vector3(
        car.x - Math.sin(car.angle) * distance,
        height,
        car.z - Math.cos(car.angle) * distance,
      )
      clear(eye, new Vector3(car.x, 1, car.z))
      for (let i = 0; i <= 40; i++) {
        const a = eye.clone().lerp(new Vector3(x - 1.9, y + 0.95, z), i / 40)
        a.y += revealLift(view, i / 40)
        clear(a, a.clone().add(new Vector3(0, 5, 0)))
      }
    }
    for (const ratio of [390 / 844, 844 / 390]) {
      // Include the narrow fixed lens as well as the moving Free Drive eye.
      const wide = 52 + Math.max(0, Math.min(43, (1.1 - ratio) * 65))
      for (const [seconds, fov] of [
        [0, 57],
        [1.18, wide],
        [2.8, wide],
      ]) {
        const lens = new PerspectiveCamera(fov, ratio, 0.18, 420)
        lens.position.set(x - seconds * 2, y + seconds, z)
        lens.lookAt(...view.slice(3))
        lens.updateMatrixWorld(true)
        for (const dx of [846.45, 850.3]) {
          const door = new Vector3(dx, 1.65, 568.92)
          clear(lens.position, door)
          const ndc = door.project(lens)
          assert.ok(Math.abs(ndc.x) < 0.96 && Math.abs(ndc.y) < 0.96 && Math.abs(ndc.z) < 1)
        }
      }
    }
  })
})

test('LC drive around Student Health and turn into a surface space keep the vehicle on pavement', () => {
  for (const points of [
    [
      [830, 642],
      [849, 642],
      [851, 638.5],
      [853.05, 635],
      [858, 634.6],
      [864, 636.5],
      [866.8, 641.9],
      [865, 647],
      [861, 650.3],
      [855, 650],
      [849.6, 644],
      [843, 642],
    ],
    [
      [915.1, 650],
      [915.1, 644.55],
      [914.7, 643.05],
      [913.6, 641.96],
      [912.1, 641.55],
      [909.47, 641.55],
    ],
  ]) {
    const path = route(points)
    const steps = Math.ceil(path.length / 0.12)
    for (let i = 0; i <= steps; i++) {
      const { x, z, angle } = path.sample((i / steps) * path.length)
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const f of [-carLength / 2, 0, carLength / 2])
        for (const w of [-carWidth / 2, 0, carWidth / 2])
          assert.ok(
            onStreet(
              x + f * Math.sin(angle) + w * Math.cos(angle),
              z + f * Math.cos(angle) - w * Math.sin(angle),
            ),
            x + ', ' + z,
          )
    }
  }
  assert.equal(nearby(908.95, 624.23, true, 0.25), null) // reserved access row
  assert.ok(nearby(909.47, 641.55, true, 0.25))
})
