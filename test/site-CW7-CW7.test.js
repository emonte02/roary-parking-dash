import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { garages, floorAt } from '../src/garages.js'
import { walks } from '../src/passages.js'
import edges from '../src/sites/CW7-CW7/edges.json' with { type: 'json' }
import { goldArcade } from '../src/sites/CW7-CW7/model.js'
import { goldWalk } from '../src/sites/CW7-CW7/plan.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
goldArcade(root, goldWalk)
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)

function vertical(x, z, y = 9, direction = -1) {
  return new Raycaster(new Vector3(x, y, z), new Vector3(0, direction, 0)).intersectObject(root)[0]?.point.y
}

function near(value, target, tolerance = 0.05) {
  assert.ok(Math.abs(value - target) < tolerance, `${value} vs ${target}`)
}

function both(points) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ points: path, mode: 'walk' }, walk.floor)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('CW7 wraps the PC court and rises above the Avenue of the Arts', () => {
  assert.ok(walks.includes(goldWalk))
  assert.equal(vertical(1218, 706), undefined)
  assert.equal(vertical(1243, 703), undefined)
  for (const [x, z] of [
    [1218, 702],
    [1215, 706],
    [1221, 706],
    [1243, 710],
    [1297, 710],
  ]) {
    near(vertical(x, z), 3.22)
    near(vertical(x, z, 1, 1), 2.91)
  }
  for (const x of [1269.5, 1272.8, 1276]) near(vertical(x, 710), 5.11)
  near(vertical(1272.8, 707.7), 6.32)
  near(vertical(1255, 711.85), 3.72)
  for (const z of [707.65, 712.35]) {
    near(vertical(1272.8, z, 1, 1), 4.03)
    for (const x of [1269.1, 1276.5]) assert.equal(walk.floor(x, z), null)
  }
  for (const x of [1271.5, 1272.8, 1274.1])
    both([
      [x, 696],
      [x, 723],
    ])
})

test('Both colonnades have solid posts, curved open bays and a continuous walking surface', () => {
  for (const [start, n] of [
    [1224.74, 15],
    [1278.84, 9],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = start + i * 3.01
      for (const z of [708.35, 711.65]) {
        assert.equal(walk.floor(x, z), null)
        if (i + 1 < n) {
          near(vertical(x + 1.505, z, 1, 1), 2.78)
          assert.ok(vertical(x + 0.44, z, 1, 1) < 2.46)
        }
      }
      if (i + 1 < n)
        both([
          [x + 1.505, 706],
          [x + 1.505, 714],
        ])
    }
  }
  for (const z of [709.1, 710, 710.9]) {
    both([
      [1214.8, z],
      [1305.9, z],
    ])
    for (let x = 1215; x < 1305; x += 0.5) {
      near(vertical(x, z, 1), 0.062, 0.01)
      assert.ok(vertical(x, z, 1, 1) > 2.7)
    }
  }
  for (const x of [1214.8, 1220.8])
    both([
      [1213.5, 702],
      [x, 702],
      [x, 710],
    ])
  both([
    [1213.5, 702],
    [1214.8, 703],
    [1305, 703],
  ])
})

test('PC threshold has an end arch, continuous shelter and a clear branch to the east lobby', () => {
  near(vertical(1213.15, 702, 1, 1), 2.78)
  near(vertical(1213.15, 710, 1, 1), 2.78)
  for (let x = 1212.85; x < 1215; x += 0.1) {
    assert.ok(vertical(x, 702, 1, 1) > 2.7)
    near(vertical(x, 702.5, 1), 0.062, 0.012)
  }
  both([
    [1213.5, 702],
    [1220.8, 702],
    [1220.8, 688],
  ])
  both([
    [1212.4, 715],
    [1214.8, 712],
    [1214.8, 710],
  ])
})

test('The Gold pedestrian join ends on the cross walk, clear of both driving portals', () => {
  const [edge] = edges
  const [x, y, z] = edge.point
  const garage = garages.find((g) => g.number === 1)
  assert.deepEqual(goldWalk.at(-1), [garage.left, z])
  assert.deepEqual([edge.id, edge.kind, edge.owner], ['gold-arcade', 'sidewalk', 'CW7-CW7'])
  assert.deepEqual([x, y, z, edge.heading], [1305, 0, 710, 90])
  const clearance = [-1, 1].map(
    (side) =>
      new Raycaster(new Vector3(1302.92, 1, z), new Vector3(0, 0, side)).intersectObject(root)[0].distance,
  )
  near(clearance[0] + clearance[1], edge.width)
  for (const offset of [-1.1, 0, 1.1]) {
    near(vertical(x - 0.02, z + offset), 3.22)
    assert.equal(vertical(x + 0.02, z + offset), undefined)
    both([
      [x - 4, z + offset],
      [x + 1.3, z + offset],
    ])
  }
  both([
    [x, 697],
    [x, 723],
  ])
  assert.equal(floorAt(garage.left, z, 0), null)
  for (const [u, v] of [
    [1320, 778],
    [1386, 712],
    [1397, 730.5],
  ])
    assert.equal(floorAt(u, v, 0), 0)
})

test('Both walking cameras see the player through the turn, side arches and raised bay', () => {
  for (const x of [1214.8, 1220.8, 1253.35, 1272.8, 1280.35]) {
    const p = { x, y: 0, z: 710 }
    for (const [reach, height] of [
      [8, 5.6],
      [5.65, 2.55],
    ]) {
      for (let i = 0; i < 24; i++) {
        const angle = (i * Math.PI) / 12
        const d = walk.cameraDistance(p, angle, reach, height)
        if (i === 6 || i === 18) assert.ok(d > 2.15)
        if (d <= 2.15) continue // Game switches to eye level in tight corners.
        const delta = new Vector3(-Math.sin(angle) * d, ((height - 1.3) * d) / reach, -Math.cos(angle) * d)
        const ray = new Raycaster(new Vector3(x, 1.3, 710), delta.clone().normalize(), 0, delta.length())
        assert.equal(ray.intersectObject(root).length, 0, `hidden from ${x} at ${angle}`)
      }
    }
  }
})
