import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { westShedD } from '../src/sites/W07D-W07D/model.js'
import { W07D } from '../src/sites/W07D-W07D/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

const scene = new Group()
westShedD(scene, () => assert.fail('The shared verge owns planting'))
batch(scene)
scene.updateMatrixWorld(true)
const walk = walkingMap(scene)
function near(value, expected, error = 0.005) {
  assert.ok(Math.abs(value - expected) < error, value + ' vs ' + expected)
}

function distance(origin, dir) {
  return (
    new Raycaster(new Vector3(...origin), new Vector3(...dir)).intersectObject(scene, true)[0]?.distance ??
    Infinity
  )
}
const height = (x, z, y = 6) => y - distance([x, y, z], [0, -1, 0])

test('the northwest shed has one compact north-south gable and no separate stop', () => {
  assert.equal(groundPlans.W07D, W07D)
  assert.equal(W07D.length, 1)
  assert.equal(coreViews.W07D, undefined)
  assert.ok(!namedPlaces.some(([code]) => code === 'W07D'))
  assert.equal(scene.children.length, 1)
  const [shed] = scene.children
  assert.equal(shed.material.map, null)
  assert.ok(shed.geometry.index.count / 3 <= 120)
  assert.ok(shed.userData.staticPanels)
  // Ground-relative samples on both roof slopes and at the two ends.
  near(height(247.43, 578), 2.8, 0.06)
  near(height(247.42, 576.33), 2.77, 0.08)
  near(height(247.57, 579.63), 2.73, 0.08)
  near(height(248.66, 578), 2.41, 0.07)
  near(height(246.42, 579), 2.44, 0.07)
  for (const [x, z] of [
    [247.4, 575.86],
    [247.45, 580.1],
    [245.86, 578],
    [249.03, 578],
  ])
    assert.equal(height(x, z), -Infinity)
})

test('the walking solid follows both long walls, both gables and the south recess', () => {
  for (const [x, z, dx, dz] of [
    [246.07, 578, -1, 0],
    [248.81, 578, 1, 0],
    [247.38, 576.07, 0, -1],
    [246.47, 579.82, 0, 1],
    [248.54, 579.76, 0, 1],
    [247.5, 579.714, 0, 1],
  ]) {
    near(distance([x + dx, 1.32, z + dz], [-dx, 0, -dz]), 1, 0.015)
    assert.equal(walk.floor(x + dx * 0.375, z + dz * 0.375), null)
    assert.equal(walk.floor(x + dx * 0.425, z + dz * 0.425), 0)
  }
  assert.equal(walk.floor(247.44, 577.93), null)
  const landing = walk.landing(247.44, 577.93)
  assert.ok(landing && walk.floor(landing.x, landing.z) === 0)
  // Map taps leave space for the camera behind the player and a clear look ahead.
  assert.equal(walk.cameraDistance(landing, landing.angle, 4, 2.6), 4)
  assert.equal(walk.cameraDistance(landing, landing.angle + Math.PI, 3, 1.3), 3)
  bothWays([
    [landing.x, landing.z],
    [247.51, 580.4],
  ])
  const front = (x, y) => 582 - distance([x, y, 582], [0, 0, -1])
  for (const x of [246.98, 247.5, 248.01]) {
    near(front(x, 1.35), 579.714, 0.022)
    assert.ok(front(x, 2.12) - front(x, 2.02) > 0.1)
  }
  for (const s of [-1, 1]) {
    const outside = front(247.5 + s * 0.59, 1.35)
    assert.ok(outside - front(247.5 + s * 0.51, 1.35) > 0.1)
    assert.ok(outside - front(247.5 + s * 0.69, 1.35) > 0.025)
  }
  near(height(247.5, 579.73, 1), 0.084, 0.01)
  near(height(247.5, 580, 1), -0.042, 0.01)
  assert.equal(height(247.5, 580.1, 1), -Infinity)
})

test('both phone orientations frame the south door and retract against the wall', () => {
  const p = { x: 247.51, z: 580.4, y: 0 }
  for (const aspect of [390 / 844, 844 / 390]) {
    for (const [back, eye] of [
      [5.65, 2.55],
      [8, 5.6],
    ]) {
      assert.equal(walk.cameraDistance(p, Math.PI, back, eye), back)
      assert.ok(walk.cameraDistance(p, 0, back, eye) < 1)
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(p.x, eye, p.z + back)
      camera.lookAt(p.x, 1.35, p.z - 0.3 * back)
      camera.updateMatrixWorld()
      for (const x of [246.87, 248.13])
        for (const y of [0.09, 2.16]) {
          const q = new Vector3(x, y, 579.82).project(camera)
          assert.ok(Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95 && Math.abs(q.z) < 1)
        }
    }
  }
})

function bothWays(points, car) {
  for (const path of [points, points.toReversed()]) {
    const hit = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(hit, null, 'Blocked at ' + hit)
  }
}

test('the street turn, parking sweep and return walk to the door stay clear', () => {
  const bay = nearby(236.34, 556, true, 0.2)
  assert.ok(bay && onStreet(bay.x, bay.z))
  for (const bends of [
    [
      [218, 566.5],
      [231.5, 566.5],
      [234.2, 565.9],
      [235.8, 564.3],
      [236.34, 561.9],
      [bay.x, bay.z],
    ],
    [
      [235, 599],
      [234.4, 575],
      [234.3, 571],
      [235, 569],
      [237.5, 567.3],
      [240, 566.6],
      [267, 566.1],
    ],
  ]) {
    for (const path of [bends, bends.toReversed()]) {
      const sweep = route(path)
      for (let d = 0; d <= sweep.length; d += 0.15) {
        const { x, z, angle } = sweep.sample(d)
        assert.equal(drive(x, z, 0, angle), 0, 'Clipped turn at ' + [x, z])
      }
    }
  }
  const exit = walk.exit(bay)
  assert.ok(exit)
  bothWays(
    [
      [exit.x, exit.z],
      [234.39, 561],
      [278, 561],
      [278, 579.5],
      [265, 579.5],
      [258, 583.7],
      [252, 583.7],
      [247.54, 582.4],
      [247.51, 580.4],
    ],
    bay,
  )
  for (const offset of [-0.46, 0, 0.46]) {
    bothWays([
      [251 + offset, 577],
      [251 + offset, 582],
      [247.54 + offset, 582],
      [247.51 + offset, 580.4],
    ])
    bothWays([
      [239, 573 + offset],
      [254, 573 + offset],
    ])
  }
})
