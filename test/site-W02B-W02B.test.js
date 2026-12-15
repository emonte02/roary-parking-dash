import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby } from '../src/route.js'
import { westTwoB } from '../src/sites/W02B-W02B/model.js'
import { W02B } from '../src/sites/W02B-W02B/plan.js'
import { namedPlaces } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { aroundYard, serviceTurn } from './craft-routes.js'
import { drive } from './drive.js'

const root = new Group()
westTwoB(root)
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)

function near(actual, expected, tolerance = 0.02) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)
}
function hit(x, y, z, dx = 0, dy = -1, dz = 0) {
  return new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz)).intersectObject(root, true)[0]
}
function both(points, mode = 'walk', floor = walk.floor) {
  for (const path of [points, points.toReversed()])
    assert.equal(trace({ mode, points: path }, floor, drive), null)
}

test('W02B has a narrow canted roof with a high north gable facing the glasshouse', () => {
  assert.equal(groundPlans.W02B, W02B)
  assert.deepEqual(W02B, [])
  assert.equal(coreViews.W02B, undefined)
  assert.ok(!namedPlaces.some(([id]) => id === 'W02B'))
  for (const [x, z, h] of [
    [290.46, 1000.2, 2.67],
    [290.63, 1001.82, 2.58],
    [290.83, 1003.65, 2.45],
    [289.42, 1001.9, 2.34],
    [291.82, 1001.6, 2.36],
  ])
    near(hit(x, 5, z).point.y, h, 0.06)
  for (const [x, z] of [
    [290.4, 999.86],
    [290.83, 1004.02],
  ]) {
    assert.ok(hit(x, 5, z).point.y > 2.4)
    assert.ok((hit(x, 1.9, z)?.point.y ?? 0) < 0.1)
  }
  assert.ok(hit(290.4, 5, 999.57).point.y < 0.1)
  assert.equal(hit(290.84, 5, 1004.24), undefined)
  assert.equal(hit(288.98, 5, 1001.9), undefined)
  assert.equal(hit(292.25, 5, 1001.9), undefined)
})

test('the batched solids close the 106 ft² enclosure, including the recessed pair', () => {
  const north = (x) => hit(x, 1.2, 999, 0, 0, 1).point.z
  const west = (z) => hit(288, 1.2, z, 1, 0, 0).point.x
  const depth = hit(291.54, 1.2, 1005, 0, 0, -1).point.z - north(291.54)
  const width = hit(294, 1.2, 1002, -1, 0, 0).point.x - west(1002)
  const skew = (west(1003) - west(1000.8)) / 2.2
  near(skew, 0.105)
  near((depth * width) / (1 + skew ** 2), 106 * 0.3048 ** 2, 0.03)
  for (const side of [-1, 1]) {
    const x = 290.44 + side * 0.24
    near(north(x) - north(x + side * 0.64) - side * 0.64 * skew, 0.115)
    assert.equal(walk.floor(x, north(x) - 0.5), 0)
    assert.equal(walk.floor(x, north(x) - 0.32), null)
    assert.equal(walk.floor(290.62 + side * 1.9, 1001.9), 0)
    assert.equal(walk.floor(290.62 + side * 1.7, 1001.9), null)
  }
  for (const [x, z] of [
    [290.44, 1000.2],
    [290.6, 1001.9],
    [290.8, 1003.7],
  ]) {
    assert.equal(walk.floor(x, z), null)
    assert.equal(drivable(x, z), false)
  }
  const p = { x: 290.4, y: 0, z: 999.45 }
  assert.ok(walk.cameraDistance(p, Math.PI, 5.65, 2.55) < 0.8)
  assert.equal(walk.cameraDistance(p, 0, 5.65, 2.55), 5.65)
})

test('the landing meets the loop and leaves the existing walk around the fence clear', () => {
  for (const x of [289.7, 290.4, 291.16]) {
    assert.equal(hit(x, 1, 997.79), undefined)
    for (const z of [997.87, 998.65, 999.5]) near(hit(x, 1, z).point.y, 0, 0.04)
  }
  both([
    [271.6, 995.6],
    [296.6, 995.6],
    [296.6, 949.9],
  ])
  both([
    [290.4, 993.9],
    [290.4, 999.5],
    [288.15, 999.41],
    [288.67, 1004.38],
    [290.64, 1004.32],
    [292.89, 1004.07],
    [292.9, 999.1],
    [290.42, 999.42],
  ])
  for (const south of [false, true]) both(serviceTurn(297.5, south), 'drive')
  const bay = nearby(260.73, 1015.5, true, 0.25)
  assert.ok(bay)
  both(
    [
      [267, 1038],
      [267, 1019.5],
      [266.7, 1017.9],
      [265.8, 1016.6],
      [264.4, 1015.7],
      [bay.x, bay.z],
    ],
    'drive',
  )
  for (const angle of [bay.angle, -Math.PI / 2]) {
    const car = { ...bay, angle, y: 0 }
    const exit = walk.exit(car)
    assert.ok(exit)
    // Pass north of the tree on the west side of the parking aisle.
    const approach =
      angle < 0
        ? [
            [exit.x, 1008.12],
            [262.6, 1007.05],
            [266.7, 1007.05],
          ]
        : [
            [267, exit.z],
            [267, 1014.8],
            [272, 1014.8],
          ]
    both(
      [[exit.x, exit.z], ...approach, ...aroundYard.slice(0, -1), [290.12, 995.5], [290.4, 999.5]],
      'walk',
      (x, z, y) => walk.floor(x, z, y, car),
    )
  }
})

test('both walking cameras retain the threshold and ridge in portrait and landscape', () => {
  const p = { x: 290.4, y: 0, z: 999.45 }
  for (const [distance, height] of [
    [8, 5.6],
    [5.65, 2.55],
  ]) {
    const d = walk.cameraDistance(p, 0, distance, height)
    assert.ok(d > 2.65)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(p.x, 1.3 + ((height - 1.3) * d) / distance, p.z - d)
      camera.lookAt(p.x, 1.35, p.z + d * 0.3)
      camera.updateMatrixWorld()
      const landmarks = [
        [290.39, 2.71, 999.71],
        [289.69, 0, 1000.38],
        [291.17, 0, 1000.2],
      ]
      // Up close the outer tips of the eaves extend beyond the portrait crop.
      if (aspect > 1) landmarks.push([288.92, 2.4, 999.87], [291.87, 2.4, 999.56])
      for (const point of landmarks) {
        const q = new Vector3(...point).project(camera)
        assert.ok(Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && Math.abs(q.z) < 1)
      }
    }
  }
})

test('W02B uses one folded surface and the campus box batch', () => {
  const meshes = []
  root.traverse((m) => {
    if (m.isMesh) meshes.push(m)
  })
  assert.equal(meshes.length, 2)
  const skin = meshes.find((m) => m.material.map)
  assert.ok(skin.castShadow && skin.material.map.generateMipmaps)
  assert.ok(skin.material.map.image.data.byteLength <= 64)
  assert.ok(meshes.reduce((n, m) => n + ((m.count || 1) * m.geometry.index.count) / 3, 0) <= 80)
})
