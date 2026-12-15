import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { rotcShed } from '../src/sites/W10S-W10S/model.js'
import { W10S } from '../src/sites/W10S-W10S/plan.js'
import { onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

const scene = new Group()
rotcShed(scene, () => assert.fail('Shared planting belongs to the court'))
batch(scene)
scene.updateMatrixWorld(true)
const walk = walkingMap(scene)
const close = (a, b, tol = 0.003) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
function hit(p, d) {
  return new Raycaster(new Vector3(...p), new Vector3(...d)).intersectObject(scene, true)[0]?.point
}
const down = (x, z, y = 6) => hit([x, y, z], [0, -1, 0])?.y
const west = (z, y = 1.3) => hit([198, y, z], [1, 0, 0])?.x
const north = (x, y = 1.3) => hit([x, y, 485], [0, 0, 1])?.z

test('W10S · one independent east–west roof between W10A and W10R', () => {
  assert.equal(groundPlans.W10S, W10S)
  assert.equal(W10S.length, 1)
  assert.equal(coreViews.W10S, undefined)
  const east = hit([208, 1, 488.82], [-1, 0, 0]).x
  const south = hit([203, 1, 492], [0, 0, -1]).z
  close(east, 205)
  close(south, 490.395)
  close((east - west(487.4)) * (south - north(203)), 166 * 0.3048 ** 2, 0.03)
  for (const x of [199.85, 202.55, 205.25]) {
    close(down(x, 488.82), 3.02)
    for (const side of [-1, 1]) {
      close(down(x, 488.82 + side * 1.86), 2.474)
      assert.equal(down(x, 488.82 + side * 1.9), undefined)
    }
  }
  close(down(199.81, 488.82), 0.013) // The sill extends beyond the west eave.
  assert.equal(down(205.29, 488.82), undefined)
  assert.equal(scene.children.length, 1)
  const [shed] = scene.children
  assert.ok(shed.geometry.index.count / 3 <= 72)
  assert.ok(shed.material.map.image.data.byteLength <= 64)
})

test('W10S · both closed leaves match the collision returns and the eaves stay clear', () => {
  for (const z of [487.57, 487.59, 488.82, 490.05, 490.07]) {
    const recessed = z > 487.58 && z < 490.06
    close(west(z), recessed ? 200.15 : 200.1)
    assert.equal(walk.floor(199.64, z), 0)
    assert.equal(walk.floor(199.77, z), null)
  }
  for (const x of [200.39, 200.41, 200.88, 201.35, 201.37]) {
    const recessed = x > 200.4 && x < 201.36
    close(north(x), recessed ? 487.295 : 487.245)
    assert.equal(walk.floor(x, 486.8), 0)
    assert.equal(walk.floor(x, 486.91), null)
  }
  assert.equal(walk.floor(199.73, 488.82), 0)
  assert.equal(walk.floor(199.73, 487.4), null)
  assert.equal(walk.floor(200.88, 486.87), 0)
  assert.equal(walk.floor(202, 486.87), null)
  close(west(488.82, 2.34), 200.1)
  close(north(200.88, 2.3), 487.245)
  close(hit([200.12, 1, 488.82], [0, 1, 0]).y, 2.18)
  close(hit([200.88, 1, 487.27], [0, 1, 0]).y, 2.1)
  close(down(200.14, 488.82, 1), 0.068)
  close(down(200.88, 487.28, 1), 0.066)
  for (const [x, z] of [
    [202.55, 488.82],
    [205.25, 489],
    [204, 490.7],
  ]) {
    assert.equal(walk.floor(x, z), null)
    assert.equal(onStreet(x, z), false)
  }
})

function bothWays(points, car) {
  for (const path of [points, points.toReversed()]) {
    const at = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(at, null, 'walk blocked at ' + at)
  }
}

test('W10S · sweep the parking turn, leave the car and walk around both ends', () => {
  const bay = nearby(193.66, 500.63, true, 1)
  assert.ok(bay)
  const turn = Array.from({ length: 25 }, (_, i) => {
    const a = (i * Math.PI) / 48
    return [190.5 - 4.5 * Math.cos(a), 505 - 4.5 * Math.sin(a)]
  })
  const approach = [[187, 537], [186, 506], ...turn, [bay.x, bay.z]]
  for (const points of [approach, approach.toReversed()]) {
    const at = trace({ mode: 'drive', points }, null, drive)
    assert.equal(at, null, 'car blocked at ' + at)
  }
  const exit = walk.exit(bay)
  assert.ok(exit)
  bothWays(
    [
      [exit.x, exit.z],
      [197.6, 499.25],
      [197.45, 493.6],
      [196.21, 491.1],
      [196.1, 489.55],
      [198.75, 489.5],
      [199.55, 488.82],
    ],
    bay,
  )
  for (const dz of [-0.36, 0, 0.36]) {
    bothWays([
      [181.5, 485.96 + dz],
      [190.3, 485.87 + dz],
      [198.2, 485.72 + dz],
      [200.88, 485.74 + dz],
      [200.88, 486.66],
    ])
    bothWays([
      [199.45, 488.82],
      [199.2, 486 + dz],
      [206.15, 485.84 + dz],
      [206.28, 491.37 + dz],
      [199.12, 491.45 + dz],
      [199.45, 488.82],
    ])
  }
})

test('W10S · map landing, wall clipping and west arrival in both phone orientations', () => {
  const landing = walk.landing(202.55, 488.82)
  assert.ok(landing && walk.floor(landing.x, landing.z) === 0)
  const p = { x: 199.55, y: 0, z: 488.82 }
  assert.ok(walk.cameraDistance(p, -Math.PI / 2, 5.65, 2.55) < 0.5)
  for (const [d, h] of [
    [8, 5.6],
    [5.65, 2.55],
  ]) {
    assert.equal(walk.cameraDistance(p, Math.PI / 2, d, h), d)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(p.x - d, h, p.z)
      camera.lookAt(p.x + 0.3 * d, 1.35, p.z)
      camera.updateMatrixWorld()
      for (const y of [0.07, 2.18])
        for (const z of [487.58, 490.06]) {
          const pt = new Vector3(200.15, y, z).project(camera)
          assert.ok(Math.abs(pt.x) < 0.95 && Math.abs(pt.y) < 0.95 && pt.z < 1)
        }
    }
  }
})
