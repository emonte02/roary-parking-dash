import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import joins from '../src/sites/W06F-W06F/edges.json' with { type: 'json' }
import { softballStoreThree } from '../src/sites/W06F-W06F/model.js'
import { W06F } from '../src/sites/W06F-W06F/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

const scene = new Group()
softballStoreThree(scene, () => assert.fail('Keep the service aisle free of planting'))
batch(scene)
scene.updateMatrixWorld(true)
const walk = walkingMap(scene)
const near = (value, target, tolerance = 0.005) =>
  assert.ok(Math.abs(value - target) < tolerance, value + ' vs ' + target)

function ray(origin, direction) {
  return (
    new Raycaster(new Vector3(...origin), new Vector3(...direction)).intersectObject(scene, true)[0]
      ?.distance ?? Infinity
  )
}

test('one gable west of the third-base dugout, without another destination or texture', () => {
  assert.equal(groundPlans.W06F, W06F)
  assert.equal(W06F.length, 1)
  assert.equal(coreViews.W06F, undefined)
  assert.ok(!namedPlaces.some(([code]) => code === 'W06F'))
  assert.equal(scene.children.length, 1)
  const [shed] = scene.children
  assert.equal(shed.material.map, null)
  assert.ok(shed.geometry.index.count / 3 <= 110)
  const bounds = new Box3().setFromObject(scene)
  near(bounds.min.x, 263.26)
  near(bounds.max.x, 267.07)
  near(bounds.min.z, 383.03)
  near(bounds.max.z, 393.16)
  for (const z of [383.9, 388.5, 393.1]) {
    for (const dx of [-1.74, 0, 1.74]) {
      const height = 6 - ray([265.3 + dx, 6, z], [0, -1, 0])
      near(height, 3.02 - 0.3 * Math.abs(dx))
    }
  }
  assert.equal(ray([263.5, 6, 388.5], [0, -1, 0]), Infinity)
  assert.ok(ray([265.3, 6, 383.8], [0, -1, 0]) > 5.9)
  // On the east wall the louver stands proud under the eave.
  near(ray([270, 2.14, 391.55], [-1, 0, 0]), 3.15, 0.01)
  near(ray([270, 1.82, 391.55], [-1, 0, 0]), 3.18)
  near(ray([270, 2.45, 391.55], [-1, 0, 0]), 2.93)
  assert.ok(!onStreet(265.3, 388.5))
})

test('both inset doors stop the walker at the visible leaves while the eaves clear the camera', () => {
  for (const x of [264.6, 265.3, 266]) {
    near(ray([x, 1.3, 382], [0, 0, 1]), 2.12)
    assert.equal(walk.floor(x, 383.68), 0)
    assert.equal(walk.floor(x, 383.76), null)
  }
  for (const z of [384.84, 384.95, 385.06]) {
    near(ray([261, 1.3, z], [1, 0, 0]), 2.87)
    assert.equal(walk.floor(263.44, z), 0)
    assert.equal(walk.floor(263.5, z), null)
  }
  for (const [x, z] of [
    [263.39, 390],
    [267.21, 391],
    [265, 393.36],
    [265.3, 388.5],
  ]) {
    assert.equal(walk.floor(x, z), null)
  }
  const tap = walk.landing(265.3, 388.5)
  assert.ok(tap && walk.floor(tap.x, tap.z) === 0 && Math.hypot(tap.x - 265.3, tap.z - 388.5) < 6)
  const eye = { x: 265.3, z: 383.45, y: 0 }
  assert.ok(walk.cameraDistance(eye, Math.PI, 5.65, 2.55) < 1)
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    for (const [back, h] of [
      [5.65, 2.55],
      [8, 5.6],
    ]) {
      assert.equal(walk.cameraDistance(eye, 0, back, h), back)
      camera.position.set(eye.x, h, eye.z - back)
      camera.lookAt(eye.x, 1.35, eye.z + back * 0.3)
      camera.updateMatrixWorld()
      for (const x of [264.06, 266.54])
        for (const y of [0.065, 2.16]) {
          const p = new Vector3(x, y, 384.12).project(camera)
          assert.ok(Math.abs(p.x) < 0.99 && Math.abs(p.y) < 0.99 && Math.abs(p.z) < 1)
        }
    }
  }
})

function both(points, mode = 'walk', car) {
  for (const path of [points, points.toReversed()]) {
    const at = trace({ mode, points: path }, (x, z, y) => walk.floor(x, z, y, car), drive)
    assert.equal(at, null, 'Blocked at ' + at)
  }
}

test('both sills meet the lawn without extending the solid or obstructing the walk', () => {
  for (const [x, z, dx, dz] of [
    [265.3, 383.03, 0, 1],
    [263.26, 384.95, 1, 0],
  ]) {
    const height = (t) => 1 - ray([x + t * dx, 1, z + t * dz], [0, -1, 0])
    near(height(0.01), -0.055)
    assert.ok(height(0.21) > height(0.01))
    assert.equal(height(-0.01), -Infinity)
    assert.equal(walk.floor(x, z), 0)
  }
})

test('W06H owns the south walk between the field aisle and west bend', () => {
  const [join] = joins
  assert.equal(join.id, 'sc-west-shed')
  assert.equal(join.owner, 'W06H-SC')
  assert.equal(join.kind, 'sidewalk')
  assert.equal(join.heading, 270)
  assert.deepEqual(join.point, [265, 0, 394.4])
  assert.equal(join.width, 1.6)
  const [x, , z] = join.point
  const margin = join.width / 2 - 0.4
  for (const dz of [-margin, 0, margin]) {
    both([
      [259.6, z + dz],
      [x, z + dz],
      [270, z + dz],
    ])
    assert.equal(ray([x, 4, z + dz], [0, -1, 0]), Infinity)
  }
  for (const dx of [-1, 0, 1]) {
    both([
      [261 + dx, 384.95],
      [261 + dx, 400],
    ])
    both([
      [270 + dx, z],
      [270 + dx, 382],
    ])
  }
  both([
    [261, z],
    [270, z],
    [270, 382],
    [265.3, 382],
    [265.3, 383.6],
  ])
})

test('Snapper Creek drive, parking sweep and the return walk reach the west door', () => {
  both(
    [
      [214.11, 362.67],
      [247.9, 323.2],
      [281, 284.8],
    ],
    'drive',
  )
  const bay = nearby(302.6, 291.6, true, 0.25)
  assert.ok(bay)
  both(
    [
      [321.9, 277.2],
      [306.8, 295.2],
      [303.5, 299],
    ],
    'drive',
  )
  both(
    [
      [306.8, 295.2],
      [bay.x, bay.z],
    ],
    'drive',
  )
  const exit = walk.exit(bay)
  assert.ok(exit)
  both(
    [
      [exit.x, exit.z],
      [296, 296],
      [289, 290],
      [283, 287],
      [241, 336],
      [246, 342],
      [263, 352],
      [269, 364],
      [267, 372],
      [261, 387],
      [261, 384.95],
      [263.35, 384.95],
    ],
    'walk',
    bay,
  )
})
