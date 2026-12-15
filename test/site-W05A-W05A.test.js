import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { supportCanopy } from '../src/sites/022A-22A/model.js'
import { westFiveA } from '../src/sites/W05A-W05A/model.js'
import { W05A } from '../src/sites/W05A-W05A/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
westFiveA(model)
batch(model)
model.updateMatrixWorld(true)
const canopy = new Group()
supportCanopy(canopy)
canopy.updateMatrixWorld(true)
const walk = walkingMap(model, canopy)

function close(actual, target, tolerance = 0.03) {
  assert.ok(Math.abs(actual - target) <= tolerance, actual + ' vs ' + target)
}
function hit(x, y, z, dx, dy, dz, limit = 12) {
  return new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz).normalize(), 0, limit).intersectObject(
    model,
    true,
  )[0]
}
const top = (x, z, y = 8) => hit(x, y, z, 0, -1, 0)?.point.y

test('West 5A has its own small footprint, four slopes and a short east–west ridge', () => {
  assert.equal(groundPlans.W05A, W05A)
  assert.equal(coreViews.W05A, undefined)
  assert.equal(W05A.length, 1)
  const [ring] = W05A
  const area = ring.reduce((sum, [x, z], i) => {
    const [a, b] = ring.at(i - 1)
    return sum + (a * z - b * x) / 2
  }, 0)
  close(Math.abs(area), 149 * 0.3048 ** 2, 0.17)
  for (const [x, z] of ring) assert.equal(onStreet(x, z), false)
  // Check independent campus stations, including the east hip and south pitch.
  for (const [x, z, y] of [
    [344.92, 691.94, 3.25],
    [346.62, 691.89, 3.25],
    [343.02, 692, 2.76],
    [348.49, 691.86, 2.74],
    [346.4, 690.26, 2.76],
    [344.94, 693.6, 2.74],
    [348.64, 693.54, 2.72],
  ])
    close(top(x, z), y, 0.09)
  for (const [x, z] of [
    [342.5, 692],
    [349.1, 692],
    [345.8, 694.1],
  ])
    assert.equal(top(x, z), undefined)
  close(top(345.7, 689.7), 0.13)
  close(hit(345.7, 1, 690, 0, 1, 0).point.y, 2.26)
  close(hit(345.8, 1, 693.8, 0, 1, 0).point.y, 2.39)
})

test('Shoulders stop at the walls and corner returns but can reach the recessed north face', () => {
  for (const [x, z, dx, dz] of [
    [343.29, 692, -1, 0],
    [348.23, 691.85, 1, 0],
    [345.8, 693.31, 0, 1],
    [344.45, 690.55, 0, -1],
    [343.36, 690.52, 0, -1],
    [348.16, 693.3, 0, 1],
    [345.72, 690.71, 0, -1],
  ]) {
    close(hit(x + dx, 1.5, z + dz, -dx, 0, -dz).distance, 1)
    assert.equal(walk.floor(x + dx * 0.36, z + dz * 0.36), null)
    assert.equal(walk.floor(x + dx * 0.46, z + dz * 0.46), 0)
  }
  assert.equal(walk.floor(345.76, 691.91), null)
  const front = (x) => hit(x, 1.44, 689, 0, 0, 1).point.z
  for (const i of [-1, 1]) {
    assert.ok(front(345.72 + i * 0.51) - front(345.72 + i * 0.64) > 0.15)
    close(top(345.72 + i * 0.54, 689.95, 1), 0.13)
  }
  assert.equal(walk.floor(345.71, 690.14), 0)
  assert.equal(walk.floor(345.71, 690.35), null)
  assert.equal(top(345.71, 688.95, 1), undefined)
})

test('Both parking exits reach the pad and leave the W06 and yard bypasses open', () => {
  function both(points, car) {
    for (const path of [points, points.toReversed()]) {
      const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
      assert.equal(blocked, null, 'Blocked at ' + blocked)
    }
  }
  for (const [x, z, path] of [
    [
      319.34,
      682.05,
      [
        [322.35, 673.65],
        [336, 673.65],
        [336, 688],
        [341.7, 688],
        [344.5, 688.4],
      ],
    ],
    [
      369.3,
      679.28,
      [
        [364.9, 681.35],
        [364.9, 679.28],
        [358.8, 679.28],
        [358.8, 686],
        [345.6, 686],
      ],
    ],
  ]) {
    const bay = nearby(x, z, true, 0.2)
    assert.ok(bay && onStreet(x, z))
    const exit = walk.exit(bay)
    assert.ok(exit)
    both([[exit.x, exit.z], ...path, [345.69, 689.36], [345.71, 690.14]], bay)
  }
  both([
    [342.5, 678],
    [342.5, 686],
    [358.8, 686],
    [358.8, 667.7],
  ])
  both([
    [341.8, 687.7],
    [341.8, 695],
    [349.42, 695],
    [349.42, 687.7],
    [341.8, 687.7],
  ])
})

test('Both walking cameras frame the entrance in portrait and landscape and pull in at the wall', () => {
  const player = { x: 345.71, z: 690.14, y: 0 }
  for (const [back, height] of [
    [8, 5.6],
    [5.65, 2.55],
  ]) {
    assert.ok(walk.cameraDistance(player, Math.PI, back, height) < 0.5)
    const d = walk.cameraDistance(player, 0, back, height)
    assert.ok(d > 2.65)
    const eye = 1.3 + ((height - 1.3) * d) / back
    for (const aspect of [390 / 844, 844 / 390]) {
      const cam = new PerspectiveCamera(52, aspect, 0.18, 420)
      cam.position.set(player.x, eye, player.z - d)
      cam.lookAt(player.x, 1.35, player.z + 0.3 * d)
      cam.updateMatrixWorld()
      for (const x of [345.1, 346.34])
        for (const y of [0.14, 2.16]) {
          const p = new Vector3(x, y, 690.51).project(cam)
          assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95 && Math.abs(p.z) < 1)
        }
    }
  }
})

test('The full car and both camera sight lines clear West 5A around the yard turn', () => {
  const points = [
    [336, 677],
    [336, 692],
    [336.6, 695],
    [337.7, 697],
    [340, 698.8],
    [344, 699.4],
    [360, 699.4],
  ]
  for (const path of [points, points.toReversed()]) {
    const lane = route(path)
    for (let d = 0; d <= lane.length; d += 0.18) {
      const { x, z, angle } = lane.sample(d)
      const s = Math.sin(angle),
        c = Math.cos(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2]) {
          const a = x + u * c + v * s,
            b = z - u * s + v * c
          assert.ok(onStreet(a, b), 'Off pavement at ' + [a, b])
          assert.equal(top(a, b), undefined)
        }
      for (const [back, h] of [
        [13, 11.55],
        [9.6, 3.53],
      ]) {
        const dy = 1.2 - h
        assert.equal(
          hit(x - back * s, h, z - back * c, back * s, dy, back * c, Math.hypot(back, dy)),
          undefined,
        )
      }
    }
  }
})
