import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt, garages, openGarageBay } from '../src/garages.js'
import { drivable, nearby } from '../src/route.js'
import { gazeboEleven } from '../src/sites/GZ11-GZ11/model.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
gazeboEleven(root)
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)
const down = [0, -1, 0]

function distance(origin, direction, far = 10) {
  const ray = new Raycaster(new Vector3(...origin), new Vector3(...direction).normalize(), 0, far)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}

function close(measured, expected, tolerance = 0.02) {
  assert.ok(Math.abs(measured - expected) < tolerance, measured + ' vs ' + expected)
}

function both(points, mode = 'walk', start = 0) {
  const drive = (x, z, y, heading) => {
    const h = floorAt(x, z, y)
    return h !== null && fitsGarage(x, z, heading, h) && !nearby(x, z, false, 2.25) ? h : null
  }
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode, points: path, y: path === points ? start : 0 }, walk.floor, drive)
    assert.equal(blocked, null, mode + ' blocked at ' + blocked)
  }
}

test('South of the PG3 pair, the short ridge runs north to south above four hip planes', () => {
  // Independent rounded heights from the two county lidar surveys.
  for (const [x, z, y] of [
    [507.18, 355.15, 3.5],
    [507.18, 354.12, 3.5],
    [507.17, 356.24, 3.5],
    [504.84, 355.15, 2.78],
    [509.47, 355.15, 2.79],
    [507.2, 351.6, 2.78],
    [507.15, 358.7, 2.78],
    [505.79, 358.08, 2.99],
  ])
    close(7 - distance([x, 7, z], down), y, 0.065)
  for (const [x, z] of [
    [504.5, 355],
    [509.9, 355],
    [507, 351.2],
    [507, 359.1],
    [507.34, 333.27],
  ])
    assert.equal(distance([x, 7, z], down), Infinity)
  assert.deepEqual(groundPlans.GZ11, [])
})

test('Each corner obstructs walking while both picnic aisles and the middle crossing stay open', () => {
  for (const s of [-1, 1]) {
    for (const [x, z] of [
      [505.09, 355.15 + 3.31 * s],
      [509.27, 355.15 + 3.31 * s],
    ]) {
      assert.equal(walk.floor(x, z), null)
      close(distance([507.18, 1.7, z], [Math.sign(x - 507.18), 0, 0]), 2, 0.04)
      close(1 - distance([x + 0.15, 1, z], down), 0.175)
    }
    const center = 355.15 + s * 1.83
    for (const offset of [-0.725, 0, 0.725]) {
      const z = center + offset
      assert.equal(walk.floor(507.18, z), null)
      close(1 - distance([507.18, 1, z], down), offset ? 0.485 : 0.78)
    }
    for (const dx of [1.34, 1.41, 1.45]) {
      const x = 507.18 + s * dx
      both([
        [507.2, 350],
        [507.2, 351.82],
        [x, 351.82],
        [x, 358.48],
        [507.15, 358.48],
        [507.15, 360],
      ])
      for (const z of [351.5, 353.32, 355.15, 356.98, 358.8]) {
        close(1 - distance([x, 1, z], down), 0.015)
        assert.equal(drivable(x, z), false)
      }
    }
  }
  for (const z of [354.7, 355.15, 355.6])
    both([
      [502.7, z],
      [511, z],
    ])
})

test('Panther Garage parking, west drive, crosswalk approaches and shop return', () => {
  const pg3 = garages.find((g) => g.name === 'PG3')
  const parked = landingAt(574, 339, 'PG3 - Panther Garage')
  const bay = openGarageBay(pg3, parked)
  assert.ok(bay.target && bay.open && walk.exit(parked))
  both(
    [
      [640, 307],
      [627, 307],
      [575, 307],
    ],
    'drive',
  )
  both(
    [
      [517.86, 348],
      [517.6, 358],
      [517.56, 367],
      [517.28, 375],
      [516.1, 383],
    ],
    'drive',
  )
  both([
    [575, 307],
    [629.6, 307],
    [629.6, 296],
    [522, 296],
    [522, 344.24],
    [507.25, 344.24],
    [507.25, 351.82],
    [508.59, 351.82],
    [508.59, 355.15],
    [505.75, 355.15],
    [505.75, 358.48],
    [507.09, 358.48],
    [507.09, 364.45],
    [522, 364.45],
  ])
  // Begin on the raised porch, descend the steps and meet the west spur.
  both(
    [
      [499.05, 357.3],
      [501.3, 357.3],
      [505.75, 356.72],
      [505.75, 355.15],
    ],
    'walk',
    0.85,
  )
})

test('Chase and high cameras stop before hitting the frame or pitched soffit', () => {
  for (const x of [505.75, 507.18, 508.59]) {
    for (const z of [350.8, 351.7, 353.3, 355.15, 356.98, 358.6, 359.5]) {
      if (walk.floor(x, z) === null) continue
      for (const [reach, height] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        for (let j = 0; j < 16; j++) {
          const angle = (j * Math.PI) / 8
          const d = walk.cameraDistance({ x, z, y: 0 }, angle, reach, height)
          if (d <= 2.15) continue
          const dir = [-Math.sin(angle), (height - 1.3) / reach, -Math.cos(angle)]
          assert.equal(distance([x, 1.3, z], dir, d * Math.hypot(...dir)), Infinity)
        }
      }
    }
  }
})
