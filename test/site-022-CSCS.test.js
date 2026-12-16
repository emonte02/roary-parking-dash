import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, group } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { cscPoint, site } from '../src/csc-site.js'
import { lotSpaces, nearby } from '../src/route.js'
import { CSCS, view } from '../src/sites/022-CSCS/plan.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

const name = 'Campus Support Complex Shops'
const world = ([x, z]) => cscPoint(x, z)
function close(actual, expected, tolerance = 0.035) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)
}
function both(points, floor) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: floor ? 'walk' : 'drive', points: path.map(world) }, floor, drive)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('022 · Lot 26 arrival, scoring and approach lanes clear the full car', () => {
  const arrival = landingAt(...cscPoint(-26, -27), name)
  assert.equal(arrival.view, view)
  assert.equal(coreViews.CSCS, view)
  assert.deepEqual([arrival.x, arrival.z], cscPoint(-45, 2.44))
  close(arrival.angle, Math.PI / 2 + site.angle)
  both([
    [-62, 2.44],
    [-20, 2.44],
  ])
  both([
    [-62, -66.4],
    [-41.34, -66.4],
    [-41.34, -80],
  ])
  both([
    [87, -8.74],
    [72, -8.74],
    [72, 13.9],
  ])
  both([
    [-25, -63],
    [15, -63],
  ])

  // Find a playable stall in the row facing the two hoods. Occupancy is
  // seeded globally and can change when another lot is regenerated.
  const row = lotSpaces.filter((b) => b.open && !b.use && b.x > 253 && b.x < 281 && b.z > 787 && b.z < 790)
  assert.ok(row.length)
  const bay = row[0]
  const aisle = [bay.x + 6.46 * Math.sin(site.angle), bay.z + 6.46 * Math.cos(site.angle)]
  assert.equal(nearby(...aisle, true, 8), bay)
  assert.equal(trace({ mode: 'drive', points: [aisle, [bay.x, bay.z]] }, null, drive), null)
})

test('022 · shops in the rotated CSC assembly', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { shops } = await import('../src/sites/022-CSCS/model.js')
  const root = new Group()
  const local = group(root, site.origin[0], 0, site.origin[1])
  local.rotation.y = site.angle
  shops(local)
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  const floor = (x, z) => walk.floor(...cscPoint(x, z))
  const point = ([x, y, z]) => {
    const [u, v] = cscPoint(x, z)
    return new Vector3(u, y, v)
  }
  function ray(a, b) {
    const start = point(a),
      dir = point(b).sub(start),
      far = dir.length()
    return new Raycaster(start, dir.normalize(), 0, far).intersectObject(root, true)[0]?.distance
  }
  await t.test('County roof fields step down over the court, with an open garden and low links', () => {
    assert.equal(groundPlans.CSCS, CSCS)
    assert.ok(CSCS.flat().every(([x, z]) => x > 250 && x < 380 && z > 735 && z < 786))
    for (const [x, z, y] of [
      [-37, -32, 6.84],
      [12, -32, 5.54],
      [64, -28, 6.82],
      [-19, -52, 6.84],
      [32.7, -6, 4.19],
      [45.05, -7, 4.19],
      [38.9, -2.5, 4.19],
      [19, -18, 4.19],
      [50, -13, 4.19],
      [-14.5, -40, 7.605],
      [25, -45.5, 6.305],
      [59, -34, 7.815],
    ])
      close(15 - ray([x, 15, z], [x, 0, z]), y)
    assert.equal(ray([38.9, 15, -10], [38.9, 0, -10]), undefined)
    for (const x of [32.7, 45.05]) close(ray([x, 1.7, -11], [x, 6, -11]), 1.97)
    assert.equal(floor(52, -9), null)
    assert.equal(floor(68.65, -15.66), null)
  })
  await t.test('The loading roof stops short of the vans and walkable aprons end at solid shutters', () => {
    for (const [x, edge, wall] of [
      [-22.3, -53.9, -48.9],
      [1, -53.9, -50.1],
      [32.5, -51.75, -51.3],
      [54, -47.7, -45.55],
    ]) {
      close(ray([x, 5, -60], [x, 5, -40]), 60 + edge, 0.17)
      close(ray([x, 1.6, -56], [x, 1.6, -40]), 56 + wall - 0.325, 0.05)
      assert.equal(floor(x, wall - 0.95), 0)
      assert.equal(floor(x, wall - 0.3), null)
      assert.equal(floor(x, wall + 0.5), null)
    }
    both(
      [
        [-27, -55],
        [-27, -50],
        [-9, -50],
      ],
      walk.floor,
    )
    both(
      [
        [50, -55.6],
        [50, -46.6],
        [65, -46.6],
      ],
      walk.floor,
    )
    assert.equal(ray([-18, 5, -58], [-18, 5, -54.3]), undefined)
  })
  await t.test('Both garden passages and the east link reach the two recessed closed doors', () => {
    for (const [x, door] of [
      [32.7, 15.75],
      [45.05, 25.7],
    ]) {
      both(
        [
          [x, -0.75],
          [x, -18.56],
          [door, -18.56],
          [door, -19.48],
        ],
        walk.floor,
      )
      assert.equal(ray([x, 2, -0.75], [x, 2, -19.4]), undefined)
      assert.equal(floor(x - 1.57, -6.76), null)
      assert.equal(floor(door, -20.1), null)
      assert.ok(ray([door, 1.6, -19], [door, 1.6, -21]) > 1.23)
      close(ray([door + 2, 1.6, -19], [door + 2, 1.6, -21]), 1.13)
    }
    both(
      [
        [59, -2.65],
        [32.7, -2.65],
        [19, -2.65],
      ],
      walk.floor,
    )
    both(
      [
        [-8, 1.9],
        [-3.2, -3.7],
        [1.25, -7.4],
        [1.25, -14.9],
        [1.5, -18.6],
        [15.75, -18.6],
      ],
      walk.floor,
    )
  })
  await t.test('The shops wall meets the first pier between the two nearest windows', () => {
    const z = site.shops[0][1]
    close(ray([-13.58, 1.72, -7], [-13.58, 1.72, -10]), -7 - z - 0.026)
    for (const x of [-14.98, -10.73, -7.55, -4.48]) {
      close(ray([x, 4, -9.14], [x, 0.4, -9.14]), 3.005)
      close(ray([x, 1.7, -6], [x, 1.7, -10]), 3.22)
    }
    assert.ok(ray([-11.28, 2.92, -5], [-11.28, 2.92, -10]) > 4.2)
  })
  await t.test('Gallery roofs cover a clear walkway behind the curved openings', () => {
    const up = (x, z) => ray([x, 1.7, z], [x, 5, z])
    // One short end bay and ten full bays along the north walk.
    const pitch = (31.13 + 0.25) / 10
    for (const x of [-1.625, ...Array.from({ length: 10 }, (_, j) => -0.25 + (j + 0.5) * pitch)]) {
      close(up(x, -16.71), 1.74)
      assert.ok(up(x + 0.84, -16.71) < 1.5)
      assert.equal(floor(x, -16.71), 0)
    }
    for (const x of [31.13, 34.27, 43.48, 46.62]) {
      close(up(x, -1.915), 1.74)
      assert.ok(up(x, -0.96) < 1.45)
    }
    for (const z of [-16.71, -3.53]) {
      close(up(38.875, z), 1.74)
      assert.ok(up(37.94, z) < 1.45)
    }
    close(up(38.875, -18.5), 1.97)
    both(
      [
        [1.5, -18.55],
        [45.05, -18.55],
      ],
      walk.floor,
    )
  })
  await t.test('The lot and west sidewalk reach the service leaves with the hoods overhead', () => {
    both(
      [
        [-53.95, 2.44],
        [-53.95, -7.5],
        [-41.87, -7.5],
        [-41.87, -8.45],
      ],
      walk.floor,
    )
    both(
      [
        [-18, 2.44],
        [-18, -7.45],
        [-41.87, -7.45],
      ],
      walk.floor,
    )
    both(
      [
        [-12.9, 2.44],
        [-9.9, -3.5],
        [-9.9, -7.55],
        [-11.28, -8.46],
      ],
      walk.floor,
    )
    both(
      [
        [-50.9, -7.6],
        [-50.9, -46],
      ],
      walk.floor,
    )
    both(
      [
        [-18, 2.44],
        [-18, -7.55],
        [-20.1, -7.55],
        [-20.1, -8.45],
      ],
      walk.floor,
    )
    // The green canopy sits directly behind the accessible stall.
    // The old door position is one of the three court-side windows.
    const [, start, , , pitch] = site.rows[26].find(([side, , z, , w]) => side === 'N' && z < 0 && w > 3.5)
    assert.ok(-20.1 > start && -20.1 < start + pitch)
    close(ray([-20.1, 1.7, -7.6], [-20.1, 4, -7.6]), 0.48)
    close(ray([-20.1, 5, -7.6], [-20.1, 0, -7.6]), 1.88)
    close(ray([-20.1, 2.92, -5], [-20.1, 2.92, -10]), 2.04)
    close(ray([-41.87, 2.92, -5], [-41.87, 2.92, -10]), 3.13)
    for (const x of [-41.87, -20.1]) {
      close(ray([x, 1.7, -5], [x, 1.7, -10]), 4.145)
      assert.equal(floor(x, -9.1), null)
    }
    for (const z of [-19, -11.9]) {
      close(ray([-53, 1.6, z], [-49, 1.6, z]), 2.845)
      assert.equal(floor(-50.1, z), null)
    }
    assert.equal(floor(-53.6, -21.21), null)
    for (const x of [-54.61, -53.57, -52.53]) assert.equal(floor(x, -17.21), null)
    const stop = walk.landing(...cscPoint(-26, -27), landingAt(...cscPoint(-26, -27), name), name)
    close(stop.x, view[0])
    close(stop.z, view[2])
    assert.equal(walk.cameraDistance(stop, stop.angle, 4, 2.6), 4)
    close(ray([-37.7, 2.42, 2.44], [-41.87, 3.18, -9.35]), 11.25, 0.1)
  })
})
