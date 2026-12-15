import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { arenaStorage } from '../src/sites/007A-7A/model.js'
import { storage, storageDriveZoom } from '../src/sites/007A-7A/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
const planting = []
arenaStorage(model, (...args) => planting.push(args))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)

function ray(origin, direction) {
  const cast = new Raycaster(new Vector3(...origin), new Vector3(...direction).normalize())
  return cast.intersectObject(model, true)[0]?.distance ?? Infinity
}

function near(actual, expected, tolerance = 0.03) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`)
}

const height = (x, z) => 8 - ray([x, 8, z], [0, -1, 0])

test('7A is a separate solid with an inset roof, two closed doors and no arrival pin', () => {
  assert.equal(groundPlans['7A'], storage)
  assert.equal(coreViews['7A'], undefined)
  assert.equal(storage.length, 1)
  // The gross exterior dimensions should agree with FIU's 734 square feet.
  const width = 14 - ray([578, 1.5, 462], [1, 0, 0]) - ray([592, 1.5, 462], [-1, 0, 0])
  const depth = 14 - ray([586, 1.5, 457], [0, 0, 1]) - ray([586, 1.5, 471], [0, 0, -1])
  near(width * depth, 734 * 0.3048 ** 2, 0.5)
  near(height(585.4, 464.9), 3.58)
  for (const [x, z] of [
    [581.5, 465],
    [589.24, 465],
    [585, 460.7],
    [585, 469.1],
  ]) {
    near(height(x, z), 3.76)
    assert.equal(walk.floor(x, z), null)
  }
  for (const [x, z] of [
    [585, 465],
    [589.2, 464.9],
    [588.3, 469.09],
  ]) {
    assert.equal(onStreet(x, z), false)
    assert.equal(walk.floor(x, z), null)
  }
  for (const z of [463.74, 464.9, 466.06]) near(ray([592, 1.6, z], [-1, 0, 0]), 2.8)
  for (const z of [463.6, 466.2]) near(ray([592, 1.6, z], [-1, 0, 0]), 2.65)
  for (const x of [587.8, 588.3, 588.76]) near(ray([x, 1.5, 471], [0, 0, -1]), 1.91)
  for (const x of [587.6, 589]) near(ray([x, 1.5, 471], [0, 0, -1]), 1.8)
  assert.ok(planting.length > 0)
  for (const [, x, z] of planting) assert.ok(x < 581.4 && !onStreet(x, z))
})

test('curved walk, parking exit and continuous hardstand to both thresholds', () => {
  const check = (points, car) => {
    for (const path of [points, points.toReversed()]) {
      const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
      assert.equal(blocked, null, 'Blocked at ' + blocked)
    }
  }
  const approach = [
    [586.3, 456.9],
    [593.2, 459.6],
    [593.25, 464.9],
    [589.94, 464.9],
  ]
  check([[571.1, 472], [572.65, 465], [574.5, 461.6], [577.9, 459.1], ...approach])
  const bay = nearby(591.9, 448.3, true, 12)
  assert.ok(bay && onStreet(bay.x, bay.z))
  const exit = walk.exit(bay)
  assert.ok(exit)
  check([[exit.x, exit.z], [588.6, 453.4], ...approach], bay)
  check([
    [589.94, 464.9],
    [590.22, 469.96],
    [588.28, 469.96],
    [588.28, 469.8],
  ])
  check([
    [584, 457.4],
    [580.2, 459.9],
    [580.2, 470.25],
    [588.25, 470.25],
  ])
  // Check actual pavement as well as traversal. The walking map permits grass.
  for (let x = 589.95; x < 592.1; x += 0.1)
    for (const z of [463.59, 464.9, 466.21]) near(height(x, z), 0.055, 0.015)
  for (let z = 465; z <= 470; z += 0.15) near(height(590.22, z), 0.045)
  for (let x = 588.25; x < 590.2; x += 0.1) near(height(x, 469.96), 0.048)
  assert.equal(walk.floor(589.5, 464.9), null)
  assert.equal(walk.floor(588.28, 469.37), null)
  const eye = { x: 590.25, y: 0, z: 464.9 }
  assert.ok(walk.cameraDistance(eye, Math.PI / 2, 5.65, 2.55) < 1)
  assert.equal(walk.cameraDistance(eye, -Math.PI / 2, 5.65, 2.55), 5.65)
})

const dock = [
  [563, 430.9],
  [573, 425.2],
  [576.7, 424],
  [579.6, 425.4],
  [581.75, 428.5],
  [585.7, 436.8],
  [589, 443],
  [591.6, 448.7],
  [594, 453.5],
  [595.35, 459.8],
  [595.35, 463.45],
  [596.2, 465],
  [598.75, 466],
  [604, 466],
  [608, 464],
  [609.8, 459],
  [610, 451],
]

test('the swept turn from Lot 11 clears the curb, occupied bays and 7A', () => {
  const path = route(dock)
  for (let d = 0; d < path.length; d += 0.15) {
    const { x, z, angle } = path.sample(d)
    assert.equal(nearby(x, z, false, 2.25), null)
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    for (const l of [-carLength / 2, 0, carLength / 2])
      for (const w of [-carWidth / 2, carWidth / 2]) {
        const u = x + dx * l + dz * w,
          v = z + dz * l - dx * w
        assert.equal(floorAt(u, v, 0), 0, 'Off pavement at ' + [u, v])
        assert.ok(height(u, v) < 0.1)
      }
  }
})

test('both cameras keep the car visible through the tight dock turn in both orientations', () => {
  const tight = dock.slice(5)
  for (const points of [tight, tight.toReversed()]) {
    const path = route(points)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      for (const speed of [6, 9, 24]) {
        let yaw = path.sample(0).angle
        for (let d = 0; d < path.length; d += speed / 60) {
          const { x, z, angle } = path.sample(d)
          const delta = Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw))
          yaw += delta * (1 - Math.exp(-9 / 60))
          const dx = Math.sin(yaw),
            dz = Math.cos(yaw)
          for (const v of [0, 0.8, 1]) {
            const base = aspect < 1 ? 1.62 - v * 0.39 : 1.08
            const zoom = storageDriveZoom(x, z, base, v, yaw)
            if (!v) assert.equal(zoom, base)
            const back = (13 - 3.4 * v) * zoom,
              h = (11.55 - 8.02 * v) * zoom,
              ahead = (6.5 + 1.5 * v) * zoom
            camera.position.set(x - dx * back, h, z - dz * back)
            camera.lookAt(x + dx * ahead, 0.35 + v * 0.39, z + dz * ahead)
            camera.updateMatrixWorld()
            const sight = [-dx * back, h - 1, -dz * back]
            assert.ok(ray([x, 1, z], sight) > Math.hypot(...sight), 'Occluded at ' + [x, z])
            for (const l of [-carLength / 2, carLength / 2])
              for (const w of [-carWidth / 2, carWidth / 2])
                for (const y of [0, 1.65]) {
                  const corner = new Vector3(
                    x + l * Math.sin(angle) + w * Math.cos(angle),
                    y,
                    z + l * Math.cos(angle) - w * Math.sin(angle),
                  ).project(camera)
                  assert.ok(Math.abs(corner.x) < 0.97 && Math.abs(corner.y) < 0.97 && corner.z < 1)
                }
          }
        }
      }
    }
  }
  assert.equal(storageDriveZoom(638, 465, 1.23, 1, Math.PI / 2), 1.23)
  assert.equal(storageDriveZoom(596, 465, 1.23, 1, -Math.PI / 2), 1.23)
})
