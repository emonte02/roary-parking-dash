import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby } from '../src/route.js'
import { softballStoreOne } from '../src/sites/W06E-W06E/model.js'
import { W06E } from '../src/sites/W06E-W06E/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const site = new Group()
softballStoreOne(site, () => assert.fail('Keep the ends clear of planting'))
batch(site)
site.updateMatrixWorld(true)
const walk = walkingMap(site)
const close = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)
function hit(from, dir) {
  return new Raycaster(new Vector3(...from), new Vector3(...dir)).intersectObject(site, true)[0]?.point
}
const height = (x, z, y = 5) => hit([x, y, z], [0, -1, 0])?.y

test('W06E · one east–west gable on the turf beyond the cage', () => {
  assert.equal(groundPlans.W06E, W06E)
  assert.equal(W06E.length, 1)
  assert.equal(coreViews.W06E, undefined)
  assert.ok(!namedPlaces.some(([id]) => id === 'W06E'))
  assert.equal(onStreet(364.35, 408.35), false)
  const length = hit([370, 1, 407.1], [-1, 0, 0]).x - hit([359, 1, 407.1], [1, 0, 0]).x
  const width = hit([364, 1, 412], [0, 0, -1]).z - hit([364, 1, 405], [0, 0, 1]).z
  close(length * width, 206 * 0.3048 ** 2, 0.06)
  close(length, 6.24)
  for (const x of [361.15, 364.35, 367.55]) {
    close(height(x, 408.35), 2.98)
    for (const s of [-1, 1]) close(height(x, 408.35 + s * 1.6), 2.442)
  }
  assert.equal(height(360.9, 407), undefined)
  assert.equal(height(367.8, 409), undefined)
  assert.equal(site.children.length, 1)
  const [{ geometry, material }] = site.children
  assert.ok(geometry.index.count / 3 <= 58)
  assert.ok(material.map.image.data.byteLength <= 64)
})

test('W06E · two closed leaves sit behind the jambs with a low traversable sill', () => {
  const west = (z) => hit([359, 1.3, z], [1, 0, 0]).x
  for (const z of [407.44, 407.9, 408.8, 409.26]) {
    close(west(z), 361.3)
    assert.equal(walk.floor(360.8, z), 0)
    assert.equal(walk.floor(360.92, z), null)
  }
  for (const z of [407.39, 409.31]) {
    close(west(z), 361.218)
    assert.equal(walk.floor(360.84, z), null)
  }
  assert.equal(walk.floor(360.88, 408.35), 0)
  assert.equal(walk.floor(360.92, 408.35), null)
  close(height(361.23, 408.35, 1), 0.057)
  assert.ok(height(360.75, 408.35, 1) < 0.01)
  for (const [x, z] of [
    [364, 408],
    [367.8, 408],
    [364, 406.5],
    [364, 410.2],
  ])
    assert.equal(walk.floor(x, z), null)
  const p = { x: 360.75, z: 408.35, y: 0 }
  assert.ok(walk.cameraDistance(p, -Math.PI / 2, 5.65, 2.55) < 1)
  assert.equal(walk.cameraDistance(p, Math.PI / 2, 5.65, 2.55), 5.65)
})

function cross(points, car) {
  for (const path of [points, points.toReversed()]) {
    const at = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(at, null, 'blocked at ' + at)
  }
}

test('W06E · parking exit, cage path, both ends and field edge stay connected', () => {
  const bay = nearby(407.48, 482.5, true, 8)
  assert.ok(bay?.open)
  for (let i = 0; i <= 60; i++) {
    const z = 482.5 + ((bay.z - 482.5) * i) / 60
    assert.equal(nearby(bay.x, z, false, 2.25), null)
    for (const x of [bay.x - carWidth / 2, bay.x + carWidth / 2])
      for (const end of [-carLength / 2, carLength / 2]) assert.ok(drivable(x, z + end))
  }
  const exit = walk.exit(bay)
  assert.ok(exit)
  cross(
    [
      [exit.x, exit.z],
      [405.53, 482.5],
      [400.7, 482.5],
      [393.65, 481.83],
      [376.7, 481.83],
      [376.7, 436.7],
      [365, 436.7],
      [361.7, 435],
      [357.2, 430.2],
      [356.35, 427],
      [356.35, 425],
    ],
    bay,
  )
  for (const d of [-0.55, 0, 0.55]) {
    cross([
      [356.35 + d, 429],
      [356.35 + d, 425],
      [356.35 + d, 411],
      [358.1 + d, 408.35 + d],
      [360.75, 408.35 + d],
    ])
    cross([
      [356.35, 413.2 + d],
      [359, 411.7 + d],
      [369.2 + d, 411.7 + d],
      [369.2 + d, 408.35],
      [368.15, 408.35 + d],
    ])
  }
  cross([
    [359.1, 408.4],
    [359.1, 411.6],
    [369.2, 411.6],
    [369.2, 405.7],
    [360.1, 405.7],
    [360.1, 408.35],
  ])
})

test('W06E · map taps land outside and both phone cameras frame the complete bay', () => {
  const tap = walk.landing(364.35, 408.35)
  assert.ok(tap && walk.floor(tap.x, tap.z) === 0)
  assert.ok(Math.hypot(tap.x - 364.35, tap.z - 408.35) < 8)
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    for (const [back, eye] of [
      [8, 5.6],
      [5.65, 2.55],
    ]) {
      camera.position.set(360.86 - back, eye, 408.35)
      camera.lookAt(360.86 + back * 0.3, 1.35, 408.35)
      camera.updateMatrixWorld()
      for (const z of [407.425, 409.275])
        for (const y of [0.07, 2.12]) {
          const p = new Vector3(361.3, y, z).project(camera)
          assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95 && p.z < 1)
        }
    }
  }
})
