import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { westTwo } from '../src/sites/W02-W02/model.js'
import { at, W02, yaw } from '../src/sites/W02-W02/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

const root = new Group()
westTwo(root, () => assert.fail('The courtyard palms and specimen trees are shared'))
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)

function point(u, y, v) {
  const [x, z] = at(u, v)
  return new Vector3(x, y, z)
}

function hit(from, to) {
  const vector = to.clone().sub(from)
  const far = vector.length()
  return new Raycaster(from, vector.normalize(), 0, far).intersectObject(root, true)[0]
}

const top = (u, v, h = 12) => hit(point(u, h, v), point(u, -1, v))?.point.y
const near = (a, b, tolerance = 0.04) => assert.ok(Math.abs(a - b) <= tolerance, a + ' vs ' + b)

function both(points, car) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ points: path, mode: 'walk' }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('West 2 replaces one Annex with a single enclosed gable and a small southwest return', () => {
  assert.equal(groundPlans.W02, W02)
  assert.equal(W02.length, 1)
  assert.equal(coreViews.W02, undefined)
  assert.ok(!namedPlaces.some(([name]) => name === 'W02'))
  const area = W02[0].reduce((sum, [x, z], i, ring) => {
    const [a, b] = ring[(i + 1) % ring.length]
    return sum + (a * z - b * x) / 2
  }, 0)
  near(area, 811, 2)
  for (const [u, v] of [
    [0.15, 4.7],
    [84, 3.2],
    [4, 11.5],
    [60, 9.1],
  ])
    assert.equal(walk.floor(...at(u, v)), null)
  for (const u of [1, 40, 83]) {
    near(top(u, 4.75), 6)
    near(top(u, 2.4), 4.8, 0.07)
    near(top(u, 7.1), 4.8, 0.07)
  }
  const meshes = []
  root.traverse((o) => {
    if (o.isMesh) meshes.push(o)
  })
  assert.ok(meshes.length <= 3)
  assert.ok(meshes.reduce((total, m) => total + (m.geometry.index.count * m.count) / 3, 0) < 1900)
  const maps = meshes.map((m) => m.material.map).filter(Boolean)
  assert.equal(maps.length, 1)
  assert.ok(maps[0].image.data.byteLength <= 8192)
})

test('the southeast wall follows the curb but leaves the gable overhead', () => {
  const outside = point(84.05, 1.6, 9.25)
  assert.equal(walk.floor(outside.x, outside.z), 0)
  assert.equal(walk.floor(...at(83.4, 8.6)), null)
  near(hit(outside, point(83, 1.6, 8.2)).distance, 0.79)
  near(hit(outside, point(84.05, 6, 9.25)).point.y, 3.3)
  // Probe on either side of every half-metre pavement cell boundary.
  for (let i = 0; i <= 100; i++) {
    const offset = (1.62 * i) / 100
    const [x, z] = at(84.3 - offset, 9.5 - 1.62 + offset)
    assert.equal(onStreet(x + 0.04, z + 0.04), false)
  }
})

test('unequal north projections, narrow brow, low southern tail and diagonal cutback stay distinct', () => {
  near(top(6, -10.5), 2.94)
  near(top(10, -1.2), 3.58)
  near(top(29, -1.2), 2.89)
  near(top(64, -3.52), 5.62)
  near(top(64, -9), 4.96)
  near(top(64, -0.55), 5.02)
  near(top(35, 13), 3.12)
  near(top(4, 19.7), 3.12)
  near(top(62, 12.6), 5.36)
  near(top(80, 12.1), 5.25, 0.08)
  for (const [u, v] of [
    [34, -3],
    [8.6, 18],
    [80, 15.1],
    [84, 12.8],
    [82.5, 14.9],
  ])
    assert.equal(top(u, v), undefined)
  for (const [u, v] of [
    [4, -8],
    [30, -1.3],
    [74, -4],
    [60, 13],
    [5, 20],
    [30, 14],
    [78, 13],
  ]) {
    near(top(u, v, 1), 0.077, 0.01)
    assert.equal(walk.floor(...at(u, v)), 0)
    assert.ok(hit(point(u, 1, v), point(u, 8, v)).point.y > 2.45)
  }
})

test('walk to every recessed leaf and shutter but stop at jambs and closed faces', () => {
  for (const [side, z, centers] of [
    [-1, 0, [3.5, 8.3, 25.4, 39.9, 47.8, 61.3, 69.5, 74, 78, 81.7]],
    [1, 9.5, [25.4, 54.8]],
    [1, 12, [4.2]],
  ])
    for (const u of centers) {
      const face = (x, y) => hit(point(x, y, z + side), point(x, y, z - side)).distance
      const shutter = u > 60
      const width = shutter ? (u > 80 ? 3.06 : 3.68) : u === 3.5 ? 1.86 : 0.96
      both([at(u, z + side * 1.8), at(u, z + side * 0.31)])
      assert.equal(walk.floor(...at(u, z + side * 0.17)), null)
      near(face(u, 1.6), 1.18)
      near(face(u, 2.55), shutter ? 1.18 : 1)
      for (const sign of [-1, 1]) {
        const jamb = u + sign * (width / 2 + 0.1)
        near(face(jamb, 1.6), 1)
        assert.equal(walk.floor(...at(jamb, z + side * 0.31)), null)
      }
    }
})

test('posted shade allows through walks on both sides and preserves the Sculpture and greenhouse approaches', () => {
  for (const [u, v] of [
    [2.7, -11.05],
    [14.98, -11.05],
    [63.7, -6.5],
    [76, -6.5],
    [1.45, 21.04],
    [18.5, 15.55],
    [57.7, 15.65],
    [82.5, 11.72],
  ]) {
    assert.equal(walk.floor(...at(u, v)), null)
    near(hit(point(u - 1, 1.6, v), point(u, 1.6, v)).distance, 0.92)
  }
  both([at(2, -0.95), at(86, -0.95), at(86, 14), at(80, 14), at(4.2, 14), at(4.2, 12.7)])
  both([at(10, -4), at(-2, -4), at(-2, 18), at(12, 18)])
  both([[306, 960.6], [306, 948.5], at(43, 13.6), at(54.8, 13.6), at(54.8, 10.2)])
  const bay = nearby(368.64, 928.72, true, 0.2)
  assert.ok(bay)
  const exit = walk.exit(bay)
  assert.ok(exit)
  both([[exit.x, exit.z], [356, 930], at(86, -3), at(72, -3), at(72, -0.8)], bay)
  both(
    [
      [exit.x, exit.z],
      [368.56, 935],
      [351, 935],
      [347, 943.6],
      [339.3, 945.2],
      [333.78, 947.4],
      [333.78, 948.62],
    ],
    bay,
  )
})

test('both walking cameras stay below the rising shed and clipped soffit, with legible phone approaches', () => {
  for (const [u, v] of [
    [5.9, -11.4],
    [12, -8.5],
    [38, -1.3],
    [66, -5],
    [35, 12],
    [46, 10.8],
    [65.9, 10.8],
    [78.8, 13.4],
  ]) {
    const p = point(u, 0, v)
    for (const [distance, height] of [
      [8, 5.6],
      [5.65, 2.55],
    ])
      for (let i = 0; i < 16; i++) {
        const angle = yaw + (i * Math.PI) / 8
        const d = walk.cameraDistance(p, angle, distance, height)
        const eye = new Vector3(
          p.x - d * Math.sin(angle),
          1.3 + ((height - 1.3) * d) / distance,
          p.z - d * Math.cos(angle),
        )
        if (d > 0) assert.equal(hit(point(u, 1.3, v), eye), undefined, 'Camera collision at ' + [u, v, i])
      }
  }
  for (const aspect of [390 / 844, 844 / 390])
    for (const [u, v, side] of [
      [47.8, 0, -1],
      [54.8, 9.5, 1],
    ]) {
      const camera = new PerspectiveCamera(55, aspect, 0.18, 420)
      camera.position.copy(point(u, 1.7, v + side * 10))
      camera.lookAt(point(u, 1.6, v))
      camera.updateMatrixWorld()
      for (const x of [u - 0.49, u + 0.49])
        for (const y of [0.11, 2.22]) {
          const p = point(x, y, v + side * 0.12)
          assert.equal(hit(camera.position, p), undefined)
          const ndc = p.project(camera)
          assert.ok(Math.abs(ndc.x) < 0.95 && Math.abs(ndc.y) < 0.95 && Math.abs(ndc.z) < 1)
        }
    }
})

test('sweep the W03 court, turn down the east drive and park with both camera arms clear', () => {
  for (const points of [
    [
      [268, 913.6],
      [298, 913],
      [326, 912.3],
      [350, 912.3],
      [354.5, 913],
      [357.5, 915],
      [359, 918],
      [359, 930],
      [359, 939.15],
    ],
    [
      [359, 916],
      [359, 924.1],
      [359.5, 926.2],
      [361.2, 928],
      [364, 928.5],
      [368.64, 928.72],
    ],
    [
      [306, 960.6],
      [354, 960.3],
      [370, 960.2],
    ],
  ]) {
    const lane = route(points)
    for (let t = 0; t < lane.length; t += 0.18) {
      const { x, z, angle } = lane.sample(t)
      assert.equal(drive(x, z, 0, angle), 0)
      for (const chase of [0, 1])
        for (const zoom of [1.08, 1.62 - 0.39 * chase])
          for (const sign of [-1, 1]) {
            const d = sign * (13 - 3.4 * chase) * zoom
            const eye = new Vector3(
              x + d * Math.sin(angle),
              (11.55 - 8.02 * chase) * zoom,
              z + d * Math.cos(angle),
            )
            assert.equal(hit(new Vector3(x, 1, z), eye), undefined, 'View obstructed at ' + [x, z])
          }
    }
  }
})
