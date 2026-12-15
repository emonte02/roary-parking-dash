import assert from 'node:assert/strict'
import test, { before } from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { lotSpaces, nearby } from '../src/route.js'
import { CU2, stair } from '../src/sites/031-CU2/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
let walk
before(async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { utilitiesTwo } = await import('../src/sites/031-CU2/model.js')
  utilitiesTwo(model, () => {}, [], new Set())
  batch(model)
  model.updateMatrixWorld(true)
  walk = walkingMap(model)
})

function hit(x, y, z, dx, dy, dz) {
  return new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz)).intersectObject(model)[0]?.distance
}

function top(x, z, expected) {
  const y = 20 - hit(x, 20, z, 0, -1, 0)
  assert.ok(Math.abs(y - expected) < 0.12, `At ${x}, ${z} expected ${expected} m, got ${y}`)
}

test('031 keeps the open roof below its three tall screens and its short east parapet', () => {
  assert.equal(groundPlans.CU2, CU2)
  assert.equal(coreViews.CU2, undefined)
  assert.ok(!namedPlaces.some(([name]) => name === 'CU2'))
  for (const ring of CU2) for (const [x, z] of ring) assert.ok(x > 985 && x < 1007 && z > 365 && z < 421)
  top(995, 365.4, 13.7)
  top(995, 408.3, 13.7)
  top(987.25, 384, 13.7)
  top(986.35, 374, 15.06)
  top(1004.1, 381, 8.2)
  top(996, 374, 6.82)
  for (const z of [382.68, 387, 391.36, 395.68, 400.04, 404.36]) {
    top(995.7, z, 12.16)
    top(997.2, z, 12.04)
  }
  for (let i = 0; i < 9; i++) top(989.55, 369.55 + i * 4.33, 8.02)
  // The raised head overlaps the third hood in plan. Its stem must
  // leave the actual equipment clear at deck height.
  top(988.8, 378.05, 15.06)
  assert.ok(hit(988.8, 8.25, 378.05, 0, 1, 0) > 4.7)
})

test('west returns are square at grade, with clear setbacks between them', () => {
  for (const z of [388.7, 391.78, 394.86, 397.93]) {
    for (const dz of [-0.4, 0.4]) {
      assert.ok(hit(981, 2, z + dz, 1, 0, 0) < 5.35)
      assert.equal(walk.floor(986.05, z + dz), null)
    }
    assert.equal(walk.floor(986.05, z + 1.35), 0)
  }
  top(986.6, 394, 10.96)
})

function bothWays(points, drive) {
  for (const path of [points, points.toReversed()]) {
    assert.equal(trace({ mode: drive ? 'drive' : 'walk', points: path }, walk.floor, drive), null)
  }
}

test('all four closed service thresholds stop the walker and pull the camera forward', () => {
  for (const [x, z, dx, dz] of [
    [1001.6, 365.3, 0, -1],
    [1004.2, 396.5, 1, 0],
    [1004.2, 406.85, 1, 0],
    [988.9, 408.4, 0, 1],
  ]) {
    const a = x + dx * 0.85,
      b = z + dz * 0.85
    assert.equal(walk.floor(a, b), 0)
    assert.equal(walk.floor(x, z), null)
    const d = hit(a, 1.75, b, -dx, 0, -dz)
    assert.ok(d > 0.87 && d < 1.05)
    assert.ok(walk.cameraDistance({ x: a, z: b, y: 0 }, Math.atan2(dx, dz), 5, 2.6) < 1)
  }
  bothWays([
    [980, 365],
    [985.2, 363.65],
    [1001.6, 363.65],
    [1001.6, 364.45],
  ])
  bothWays([
    [1009, 410],
    [1003, 409.4],
    [988.9, 409.4],
    [988.9, 409.15],
  ])
  assert.equal(walk.floor(987.1, 415), null)
  assert.equal(walk.floor(997, 420.35), null)
  assert.equal(walk.floor(990.72, 415.9), null)
  assert.equal(walk.floor(998.56, 411.16), 0)
})

test('two return levels clear the southeast door but the foot of the stair is solid', () => {
  top(1005.75, 401.92, 5.19)
  top(1004.95, 407.2, 7.15)
  top(1006, 407.2, 3.44)
  assert.equal(walk.floor(1006.2, 404.6), null)
  assert.equal(walk.floor(1005.2, 402), null)
  assert.ok(hit(1005.1, 0.3, 407, 0, 1, 0) > 2.8)
  bothWays([
    [1012, 422],
    [1009, 413],
    [1008, 407],
    [1005.2, 407],
  ])
  bothWays([
    [1008, 381],
    [1005.2, 376],
    [1005, 363.6],
    [1001.6, 363.6],
    [1001.6, 364.46],
  ])
})

test('the swept boulevard turn, service aisle and CU1 parking approach clear CU2', () => {
  function drive(x, z, y, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const dx of [-carWidth / 2, 0, carWidth / 2])
      for (const dz of [-carLength / 2, 0, carLength / 2]) {
        const u = x + dx * c + dz * s,
          v = z - dx * s + dz * c
        if (!onStreet(u, v)) return null
        if (u >= stair.inside && u <= stair.outside && v >= stair.start && v <= stair.end) return null
      }
    return nearby(x, z, false, 2.25) ? null : y
  }
  bothWays(
    [
      [966, 351],
      [967, 405],
      [969, 411],
      [976, 418],
    ],
    drive,
  )
  const sweepEnd = 379
  bothWays(
    [
      [1004, 444],
      [1007, 436],
      [1010, 429],
      [1012, 422],
      [1012, sweepEnd],
    ],
    drive,
  )
  // The mask already reserves bumper space at the north gate. Check the
  // last two metres by car center and the northbound bumper against the gate.
  const stopZ = 377,
    gateFaceZ = 374.16
  bothWays(
    [
      [1012, sweepEnd],
      [1012, stopZ],
    ],
    (x, z, y) => (onStreet(x, z) && !nearby(x, z, false, 2.25) ? y : null),
  )
  assert.ok(stopZ - carLength / 2 > gateFaceZ, 'Front bumper must clear the compound gate')
  const bay = lotSpaces.find((b) => b.x > 1018 && b.x < 1023 && b.z > 377 && b.z < 420 && b.open && !b.use)
  assert.ok(bay)
  bothWays(
    [
      [1012, bay.z],
      [bay.x, bay.z],
    ],
    drive,
  )
  const exit = walk.exit({ x: 1014, z: bay.z, y: 0, angle: Math.PI })
  assert.ok(exit)
  bothWays([
    [exit.x, exit.z],
    [1009, bay.z],
    [1008, 396.5],
    [1005.15, 396.5],
  ])
  bothWays([
    [977.15, 368],
    [977.7, 400],
    [977.85, 411],
  ])
})
