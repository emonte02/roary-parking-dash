import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { lotSpaces, nearby } from '../src/route.js'
import { campusPoint, height, pitch, ramp, SASC, stair, view } from '../src/sites/045-SASC/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const near = (a, b, eps = 0.045) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`)
function xyz(u, y, v) {
  const [x, z] = campusPoint([u, v])
  return new Vector3(x, y, z)
}

test('SASC wings, stair and student approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { studentSuccess } = await import('../src/sites/045-SASC/model.js')
  const root = new Group(),
    trees = new Group()
  studentSuccess(root, (i, x, z, h) => {
    if (i < 2) cyl(trees, 0, x, h / 2, z, i === 0 ? 0.19 : 0.32, h)
  })
  batch(root)
  root.updateMatrixWorld(true)
  trees.updateMatrixWorld(true)
  const walk = walkingMap(root, trees)
  const { floor } = walk
  function cross(points, start = 0, end = 0) {
    for (const [path, y] of [
      [points, start],
      [points.toReversed(), end],
    ]) {
      const at = trace({ points: path, y, mode: 'walk' }, floor)
      assert.equal(at, null, `walk blocked at ${at} along ${path}`)
    }
  }
  function hit(a, b) {
    const delta = b.clone().sub(a)
    return new Raycaster(a, delta.clone().normalize(), 0, delta.length()).intersectObject(root, true)[0]
  }
  const up = (u, y, v) => hit(xyz(u, y, v), xyz(u, 26, v))?.point.y
  const top = (u, v, y = 30) => hit(xyz(u, y, v), xyz(u, -1, v))?.point.y

  await t.test('Registration keeps the west and east hoods apart from the lower solid walls', () => {
    assert.equal(groundPlans.SASC, SASC)
    near(top(-45, 52), 18.63)
    near(top(-16, 32), 13.78)
    near(top(-43, -10), 18.63)
    near(up(-43, 1, -10), 4.2)
    near(up(-30, 1, 31), 4.23)
    near(top(-30, 33), 8.35)
    near(up(-10, 1, 48), 12.96)
    assert.equal(up(-10, 1, 51), undefined)
    for (const p of [
      [-14, 41],
      [-43, 7],
      [-50, 58],
      [-48.8, -12],
      [-39.5, 65.1],
      [-23.1, 34],
    ])
      assert.equal(walk.floor(...campusPoint(p)), null, String(p))
    cross(
      [
        [-56, -9],
        [-29, -9],
      ].map(campusPoint),
    )
    cross([
      [1399, 604],
      ...[
        [-29, -6],
        [-29, 5],
        [-30, 15],
        [-32, 22],
        [-35, 29],
        [-37.5, 36],
        [-37.5, 65],
      ].map(campusPoint),
    ])
    cross(
      [
        [-29, 11],
        [-23.96, 11],
      ].map(campusPoint),
    )
    cross(
      [
        [-43.3, -9],
        [-43.3, -4.25],
      ].map(campusPoint),
    )
    // Each west storefront, including the return under the south bay.
    for (const [u, v, a, b] of [
      [-62, 22, -56.9, 22],
      [-62, 46.7, -58.1, 46.7],
      [-52, 68, -52, 63.85],
      [-37.6, 50, -42.05, 50],
    ])
      cross(
        [
          [u, v],
          [a, b],
        ].map(campusPoint),
      )
  })
  await t.test('All ten low eastern folds stop walkers at the projecting concrete, clear of the walk', () => {
    for (const [a, b, count] of [
      [[1.32, 47.3], [-0.08, 32], 3],
      [[-0.08, 32], [-0.08, 2.35], 7],
    ]) {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1])
      const du = (b[0] - a[0]) / length,
        dv = (b[1] - a[1]) / length
      for (let i = 0; i < count; i++) {
        const along = 0.52 + ((length - 0.94) * (i + 0.56)) / count
        const at = (d) => [a[0] + along * du - d * dv, a[1] + along * dv + d * du]
        const eye = (d) => xyz(at(d)[0], 1.96, at(d)[1])
        const surface = hit(eye(2.5), eye(0))
        near(2.5 - surface.distance, 0.466, 0.02)
        assert.equal(walk.floor(...campusPoint(at(0.68))), null)
        assert.equal(walk.floor(...campusPoint(at(1.4))), 0)
      }
    }
  })
  await t.test('Three door pairs are reachable past the six bench ends from Lot 3', () => {
    for (const u of [-15.7, -10.7, -5.7]) {
      const sight = hit(xyz(u, 1.1, 49), xyz(u, 1.1, 43))
      near(sight.distance, 3.7, 0.05)
      assert.equal(walk.floor(...campusPoint([u, 45])), null)
      cross(
        [
          [-11, 56],
          [u, 54],
          [u, 46.12],
        ].map(campusPoint),
      )
    }
    for (const u of [-18.75, -8.7])
      for (const v of [51.5, 57.6, 63.7]) {
        assert.equal(walk.floor(...campusPoint([u, v])), null)
        near(top(u, v, 2), 0.51)
      }
    cross(
      [
        [-11, 56],
        [-6.7, 54],
        [-6.7, 46.2],
      ].map(campusPoint),
    )
    const space = lotSpaces.find((b) => Math.hypot(b.x - 1495.37, b.z - 671.26) < 0.3)
    assert.ok(space?.open)
    assert.ok(walk.exit({ ...space, y: 0 }))
    cross([
      [space.x, space.z],
      [1491, 667.8],
      [1486, 671.3],
      [1469, 671.3],
      [1462, 671.3],
      ...[
        [-11, 65],
        [-11, 46.2],
      ].map(campusPoint),
    ])
  })
  await t.test('Eight terraces, 32 risers and a short ramp keep both levels separate', () => {
    for (let i = 0; i < 32; i++) {
      const v = stair.toe - Math.floor(i / 4) * pitch - ((i % 4) + 0.5) * stair.tread
      const expected = 0.15 * (i + 1)
      near(top(-26.8, v, 6), expected)
      near(floor(...campusPoint([-26.8, v]), expected - 0.15), expected)
    }
    cross(
      [
        [-26.8, 67],
        [-26.8, 41],
        [-30, 37],
        [-30, 25.65],
        [-24, 25.65],
      ].map(campusPoint),
      0,
      height,
    )
    cross(
      [
        [-26.8, 67],
        [-26.8, 39],
        [-38.25, 39],
      ].map(campusPoint),
      0,
      height,
    )
    for (const p of [
      [-28.38, 64],
      [-32, 64],
      [-25.2, 64],
      [-37.74, 30.5],
      [-30, 15.55],
      [-26, 14],
    ])
      assert.equal(floor(...campusPoint(p), height), null, String(p))
    assert.equal(floor(...campusPoint([-30, 28]), 0), 0)
    near(floor(...campusPoint([-30, 28]), height), height)
    assert.equal(floor(...campusPoint([-30, 28]), 6), null)
    assert.equal(floor(...campusPoint([-26.8, 50]), 0), null)
    cross(
      [
        [-37.7, 67.8],
        [-46, 67.8],
        [-46, 71],
      ].map(campusPoint),
    )
    for (const u of [-44.1, -43, -41, -39]) {
      const y = ((ramp.foot - u) * ramp.top) / (ramp.foot - ramp.high)
      near(top(u, 67.8, 2), Math.max(0.068, y), 0.012)
      near(floor(...campusPoint([u, 67.8]), y), y)
    }
    assert.equal(floor(...campusPoint([-42, ramp.front]), 0.25), null)
  })
  await t.test('The mall, crossing, north link and south approach reach actual pavement', () => {
    for (const [x, z] of [
      [1365.15, 654.4],
      [1365.15, 663.6],
      [1399, 604],
      [1467.4, 648],
      [1468.9, 671.3],
      [1457, 695.9],
    ]) {
      const h = hit(new Vector3(x, 1, z), new Vector3(x, 0, z))
      assert.ok(h && h.point.y > 0.04 && h.point.y < 0.11, `missing paving at ${x}, ${z}`)
    }
    cross([
      [1363, 654.4],
      [1365, 654.4],
      [1376, 649.9],
      [1383, 644.3],
      [1388, 642.5],
    ])
    cross([
      [1363, 663.6],
      [1365, 663.6],
      [1377, 657],
      [1388, 651],
    ])
    cross([
      [1457, 698],
      [1457, 696],
      [1453, 690],
      [1449, 685],
      campusPoint([-26.9, 71]),
      campusPoint([-26.9, 67]),
    ])
    cross([[1469.2, 648], [1467, 648], [1462, 648], campusPoint([-5.7, 55])])
    // Follow the sidewalk around the triangular lawn from the Lot 3
    // crossing. Inside our boundary, check actual paving at 20 cm intervals.
    const apron = [[1467.4, 653], [1461, 653], campusPoint([-11, 65]), campusPoint([-11, 46.2])]
    cross([[1480, 671.3], [1468.8, 671.3], [1468.9, 654], ...apron])
    for (const points of [
      apron,
      [
        [-56, -9],
        [-29, -9],
      ].map(campusPoint),
      [
        [-29, -6],
        [-29, 5],
        [-30, 15],
        [-32, 22],
        [-35, 29],
        [-37.5, 36],
        [-37.5, 65],
      ].map(campusPoint),
    ]) {
      const obstruction = trace({ points, mode: 'walk' }, (x, z) => {
        const surface = hit(new Vector3(x, 0.15, z), new Vector3(x, 0, z))
        return surface?.point.y
      })
      assert.equal(obstruction, null)
    }
  })
  await t.test(
    'The welcome sign fits the phone reveal and the four chase cameras return to the service lane',
    () => {
      const [, name, x, z] = labels.find(([id]) => id === 'SASC')
      const drop = landingAt(...point([x, z]), name)
      assert.equal(drop.view, coreViews.SASC)
      assert.equal(drop.view, view)
      near(drop.x, 1412.84, 0.35)
      near(drop.z, 599.7, 0.35)
      const landing = walk.landing(...point([x, z]), undefined, name)
      assert.equal(landing.y, 0)
      const camera = new PerspectiveCamera(78, 390 / 844, 0.18, 420)
      camera.position.set(...view.slice(0, 3))
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld(true)
      for (const u of [-17.85, -3.35])
        for (const y of [3.55, 12.3]) {
          const corner = xyz(u, y, 45.22)
          const ndc = corner.clone().project(camera)
          assert.ok(Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1)
          assert.equal(hit(camera.position, corner)?.distance, undefined)
        }
      for (const [d, h] of [
        [13 * 1.62, 11.55 * 1.62],
        [9.6 * 1.23, 3.53 * 1.23],
        [13 * 1.08, 11.55 * 1.08],
        [9.6 * 1.08, 3.53 * 1.08],
      ]) {
        const eye = new Vector3(drop.x - Math.sin(drop.angle) * d, h, drop.z - Math.cos(drop.angle) * d)
        assert.equal(hit(eye, new Vector3(drop.x, 1, drop.z))?.distance, undefined)
        let previousEye = eye
        for (let i = 1; i <= 100; i++) {
          const reveal = (2.8 * i) / 100
          const t = Math.min(1, reveal / 1.18)
          const mix = t * t * (3 - 2 * t)
          const camera = eye.clone().lerp(new Vector3(view[0] - 2 * reveal, view[1] + reveal, view[2]), mix)
          camera.y += revealLift(drop.view, mix)
          assert.equal(hit(previousEye, camera)?.distance, undefined)
          assert.equal(hit(camera, previousEye)?.distance, undefined)
          previousEye = camera
        }
      }
    },
  )
})

test('Lot 3 access leaves room for the full car on both sides of the crossing', () => {
  const drive = (x, z, y, angle) => {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const u = x + (c * carWidth * a) / 2 + (s * carLength * b) / 2,
          v = z - (s * carWidth * a) / 2 + (c * carLength * b) / 2
        if (floorAt(u, v, y) === null || nearby(u, v, false, 1.18)) return null
      }
    return floorAt(x, z, y)
  }
  for (const points of [
    [
      [1477.6, 632],
      [1476.75, 650],
      [1476.3, 668],
      [1476.25, 672],
    ],
    [
      [1472.9, 673],
      [1473.35, 651],
      [1473.8, 633],
    ],
  ])
    assert.equal(trace({ mode: 'drive', points }, null, drive), null)
})
