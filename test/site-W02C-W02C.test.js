import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { westTwoC } from '../src/sites/W02C-W02C/model.js'
import { W02C } from '../src/sites/W02C-W02C/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
westTwoC(root)
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)

function hit(from, to) {
  const eye = new Vector3(...from)
  const ray = new Vector3(...to).sub(eye)
  const far = ray.length()
  return new Raycaster(eye, ray.normalize(), 0, far).intersectObject(root)[0]?.point
}

function close(value, expected, tolerance = 0.04) {
  assert.ok(Math.abs(value - expected) < tolerance, `${value} expected near ${expected}`)
}

test('W02C has two low offset caps and a break through both concrete margins', () => {
  assert.equal(groundPlans.W02C, W02C)
  assert.equal(coreViews.W02C, undefined)
  assert.equal(W02C.length, 2)
  const top = (x, z) => hit([x, 6, z], [x, -0.1, z])?.y
  for (const x of [386.6, 391.5, 396.45]) close(top(x, 944.68), 2.73)
  for (const x of [399.5, 404.4, 409.35]) close(top(x, 944.34), 2.69)
  close(top(391.6, 943.32), 0.075)
  close(top(404.5, 943.01), 0.075)
  assert.equal(top(398, 944.5), undefined)
  close(hit([398, 1.6, 944.5], [391, 1.6, 944.5]).x, 396.8)
  close(hit([398, 1.6, 944.5], [404, 1.6, 944.5]).x, 399.2)
})

test('both footprints agree with the closed walls and shorten the walking camera', () => {
  const plan = walkingMap()
  for (const ring of W02C) {
    const [[x, z], [u, v], [a, b]] = ring
    close(Math.hypot(u - x, v - z), 2.45)
    close(Math.hypot(a - u, b - v), 10.48)
    close(v - b, 0.2)
    for (const [i, [x, z]] of ring.entries()) {
      const [u, v] = ring.at(i - 1)
      const angle = Math.atan2(v - z, x - u)
      const at = (d) => [(u + x) / 2 + d * Math.sin(angle), (v + z) / 2 + d * Math.cos(angle)]
      const [mx, mz] = at(0)
      const [px, pz] = at(1)
      const [qx, qz] = at(-1)
      const face = hit([px, 1.5, pz], [qx, 1.5, qz])
      close(face.x, mx)
      close(face.z, mz)
      for (const map of [walk, plan]) {
        assert.equal(map.floor(...at(0.3)), null)
        assert.equal(map.floor(...at(0.5)), 0)
        assert.ok(map.cameraDistance({ x: px, y: 0, z: pz }, angle, 5.65, 2.55) < 1)
      }
      assert.equal(onStreet(x, z), false)
    }
  }
})

test('the approach and gap stay walkable in both directions and visible on a phone', () => {
  for (const points of [
    [
      [386, 941.9],
      [404.4, 941.9],
      [404.4, 942.48],
    ],
    [
      [395.2, 932],
      [395.2, 937.5],
      [391.5, 942.75],
    ],
    [
      [398, 941.9],
      [398, 946.5],
    ],
  ]) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null)
  }
  assert.equal(hit([398, 1.7, 941], [398, 1.7, 947]), undefined)
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    camera.position.set(398, 1.72, 934.5)
    camera.lookAt(398, 1.4, 944.5)
    camera.updateMatrixWorld()
    for (const x of [396.65, 399.35]) {
      const corner = hit(camera.position.toArray(), [x, 1.6, 944.5])
      const p = corner.project(camera)
      assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 1 && Math.abs(p.z) < 1)
    }
  }
})

test('the car, mirrors and both camera arms clear the turn from the parking aisle', () => {
  function sweep(x, z, dx, dz) {
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const width of [-carWidth / 2, carWidth / 2])
      for (const end of [-carLength / 2, 0, carLength / 2])
        assert.ok(onStreet(x + end * dx + width * dz, z + end * dz - width * dx))
    for (const [d, h] of [
      [21.06, 18.71],
      [11.81, 4.34],
      [14.04, 12.47],
      [10.37, 3.81],
    ])
      for (const s of [-1, 1]) assert.equal(hit([x + s * d * dx, h, z + s * d * dz], [x, 1, z]), undefined)
  }
  for (let i = 0; i <= 60; i++) {
    const t = (i * Math.PI) / 120
    sweep(391 + 5.4 * Math.cos(t), 932.1 + 5.4 * Math.sin(t), -Math.sin(t), Math.cos(t))
  }
  for (let x = 383; x <= 402; x += 0.16) sweep(x, 937.5, 1, 0)
  for (const x of [391.5, 398, 404.4]) assert.equal(nearby(x, 944.5, true, 5), null)
})
