import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { drivable, nearby, clearForProp } from '../src/route.js'
import { gazeboThree } from '../src/sites/GZ3-GZ3/model.js'
import { parkingPose } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
const planting = []
gazeboThree(root, (...args) => planting.push(args))
batch(root)
root.updateMatrixWorld(true)
const map = walkingMap(root)
const turn = Math.PI / 4
const angle = Math.PI / 15

function point(r, a = angle, offset = 0) {
  return [1039.58 + r * Math.cos(a) - offset * Math.sin(a), 490.24 + r * Math.sin(a) + offset * Math.cos(a)]
}

function close(value, target, tolerance = 0.03) {
  assert.ok(Math.abs(value - target) <= tolerance, `${value} vs ${target}`)
}

function hit([x, z], y, direction, far = 6) {
  const ray = new Raycaster(new Vector3(x, y, z), new Vector3(...direction).normalize(), 0, far)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}

function height(p, y = 5) {
  return y - hit(p, y, [0, -1, 0])
}

function walk(points, car) {
  for (const path of [points, points.toReversed()])
    assert.equal(
      trace({ mode: 'walk', points: path }, (x, z, y) => map.floor(x, z, y, car)),
      null,
    )
}

test('GZ3 has eight shallow roof facets at the north pond, with daylight outside every eave', () => {
  close(height(point(0.02)), 2.91)
  for (let i = 0; i < 8; i++) {
    const a = angle + i * turn
    close(height(point(1, a)), 2.64)
    close(height(point(1.93, a)), 2.39)
    close(height(point(2.09, a + turn / 2)), 2.41)
    assert.ok(height(point(2.03, a)) < 0.08)
  }
  assert.deepEqual(groundPlans.GZ3, [])
  assert.equal(coreViews.GZ3, undefined)
})

test('All posts and seven railed spans block walking, with one clear east opening', () => {
  for (let i = 0; i < 8; i++) {
    const a = angle + i * turn
    const corner = a + turn / 2
    assert.equal(map.floor(...point(1.55, corner)), null)
    close(hit(point(0), 1.65, [Math.cos(corner), 0, Math.sin(corner)]), 1.48)
    const dir = [Math.cos(a), 0, Math.sin(a)]
    assert.equal(hit(point(0), 1.65, dir), Infinity)
    if (!i) {
      assert.equal(hit(point(0), 1.045, dir), Infinity)
      continue
    }
    close(hit(point(0), 1.045, dir), 1.36)
    close(height(point(1.43, a), 1.75), 1.08)
    for (let s = -0.5; s <= 0.5; s += 0.1) assert.equal(map.floor(...point(1.43, a, s)), null)
  }
})

test('Entry padding clears the jambs and the landing meets the existing lakeside walk', () => {
  for (const shift of [-0.1, 0, 0.1]) {
    walk([point(3.1, angle, shift), point(0, angle, shift)])
    for (let j = 0; j <= 46; j++) {
      const p = point(j * 0.05, angle, shift)
      close(height(p, 1.7), 0.02, 0.035)
      assert.equal(drivable(...p), false)
    }
  }
  const entry = [point(3.1), point(0)]
  walk([[1039.25, 463], [1041.15, 470], [1042.7, 480], ...entry])
  walk([[1016, 499.3], [1026, 503.8], [1044.9, 513.55], [1042.65, 501], ...entry])
  assert.equal(planting.length, 6)
  assert.equal(planting.filter(([, , z]) => z < 490).length, 4)
  for (const [kind, x, z, size] of planting) {
    assert.equal(kind, 0)
    assert.ok(clearForProp(x, z, 0))
    assert.ok(x < 1041 && x > 1037 && Math.abs(z - 490.24) > 3.8 && size > 5 && size < 7)
  }
})

test('Deck boards reach the chamfers and the landing has closed sides above the lawn', () => {
  for (const sign of [-1, 1]) {
    for (const x of [-0.625, 0.625]) {
      close(height(point(x, angle, sign * 1.49), 0.1), 0.038, 0.005)
    }
    const direction = [sign * Math.sin(angle), 0, -sign * Math.cos(angle)]
    close(hit(point(1.88, angle, sign), -0.025, direction), 0.4, 0.05)
  }
})

test('The VH aisle still offers a parking space and a walk to the shelter', () => {
  const from = { x: 1086.1, z: 466, angle: Math.PI / 2 }
  const bay = nearby(from.x, from.z, true, 12)
  assert.ok(bay)
  const target = { ...bay, y: 0 }
  for (let step = 0; step <= 50; step++) {
    const { x, z } = parkingPose(from, target, bay.angle, step / 50)
    assert.ok(drivable(x, z))
    assert.equal(map.floor(x, z), 0)
  }
  const parked = parkingPose(from, target, bay.angle, 1)
  const exit = map.exit(parked)
  assert.ok(exit)
  close(parked.x, bay.x)
  close(parked.z, bay.z)
  walk(
    [
      [exit.x, exit.z],
      [exit.x, 462.6],
      [1086.1, 462.6],
      [1085, 466.7],
      [1074, 465.9],
      [1064, 463.1],
      [1050, 459.1],
      [1038, 457],
      [1039.25, 463],
      [1041.15, 470],
      [1042.7, 480],
      point(3.1),
      point(0),
    ],
    parked,
  )
})

test('Both walking cameras stay clear of the roof and posts approaching and leaving GZ3', () => {
  for (const r of [0, 0.65, 1.45, 1.9, 2.25, 3.1]) {
    const [x, z] = point(r)
    for (const [reach, y] of [
      [8, 5.6],
      [5.65, 2.55],
    ])
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16
        const d = map.cameraDistance({ x, z, y: 0 }, a, reach, y)
        if (d <= 2.15) continue // game switches to eye height
        const dir = [-Math.sin(a), (y - 1.3) / reach, -Math.cos(a)]
        assert.equal(hit([x, z], 1.3, dir, d * Math.hypot(...dir)), Infinity, `r=${r} a=${a} d=${d}`)
      }
  }
})
