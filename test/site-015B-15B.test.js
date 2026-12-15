import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { baseballStorage } from '../src/sites/015B-15B/model.js'
import { baseballStoragePlan } from '../src/sites/015B-15B/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const shed = new Group()
baseballStorage(shed, () => assert.fail('Leave the turf clear to the gate'))
batch(shed)
shed.updateMatrixWorld(true)
const walk = walkingMap(shed)
const near = (actual, expected, tolerance = 0.005) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' vs ' + expected)
function hit(from, direction) {
  const ray = new Raycaster(new Vector3(...from), new Vector3(...direction).normalize())
  return ray.intersectObject(shed, true)[0]?.point
}
const down = (x, z, y = 6) => hit([x, y, z], [0, -1, 0])?.y
const front = (x, y = 1.3) => hit([x, y, 837], [0, 0, 1])?.z

test('15B occupies one small north-south solid inside the first-base fence, without a pin', () => {
  assert.equal(groundPlans['15B'], baseballStoragePlan)
  assert.equal(coreViews['15B'], undefined)
  assert.ok(!namedPlaces.some(([code]) => code === '15B'))
  assert.equal(baseballStoragePlan.length, 1)
  assert.equal(baseballStoragePlan[0].length, 4)
  const west = hit([503, 1, 841], [1, 0, 0]).x
  const east = hit([514, 1, 841], [-1, 0, 0]).x
  const north = front(508.4)
  const south = hit([508.4, 1, 848], [0, 0, -1]).z
  near((east - west) * (south - north), 121 * 0.3048 ** 2, 0.08)
  near((east + west) / 2, 509.65)
  near((north + south) / 2, 842.53)
  assert.ok(south - north > east - west)
  for (const [x, z] of baseballStoragePlan[0]) {
    near(Math.min(Math.abs(x - west), Math.abs(x - east)), 0)
    near(Math.min(Math.abs(z - north), Math.abs(z - south)), 0)
    assert.equal(onStreet(x, z), false)
  }
  for (const z of [840.54, 842.5, 844.5]) {
    near(down(509.65, z), 3.115)
    for (const s of [-1, 1]) {
      near(down(509.65 + s * 1.68, z), 2.529)
      assert.equal(down(509.65 + s * 1.76, z), undefined)
    }
  }
  assert.equal(down(509.65, 844.65), undefined)
  assert.equal(shed.children.length, 1)
  assert.ok(shed.children[0].geometry.index.count / 3 <= 130)
  assert.equal(shed.children[0].material.map, null)
})

test('field-facing double door has a shaded head, short sill and closed collision at shoulder distance', () => {
  near(hit([509.65, 1, 840.65], [0, 1, 0]).y, 2.1)
  near(down(509.65, 840.65, 2.4), 2.175)
  near(down(509.65, 840.25, 1), 0.026)
  assert.equal(down(509.65, 840.15, 1), undefined)
  near(front(509.65), 840.697)
  for (const s of [-1, 1]) {
    near(front(509.65 + s * 0.88), 840.685)
    near(front(509.65 + s * 0.95), 840.615)
    near(front(509.65 + s * 1.1), 840.685)
    for (const x of [509.65, 509.65 + s * 0.85, 509.65 + s * 1.14]) {
      assert.equal(walk.floor(x, 840.27), 0)
      assert.equal(walk.floor(x, 840.3), null)
    }
    assert.equal(walk.floor(509.65 + s * 1.9, 842.5), null)
    assert.equal(walk.floor(509.65 + s * 1.95, 842.5), 0)
  }
  assert.equal(walk.floor(509.65, 844.76), null)
  assert.equal(walk.floor(509.65, 842.53), null)
  const tap = walk.landing(509.65, 842.53)
  assert.ok(tap && walk.floor(tap.x, tap.z) === 0)
  assert.ok(Math.hypot(tap.x - 509.65, tap.z - 842.53) < 6)
})

test('Lot 26 exit and south service gate reach the doors across grass, clear both ways', () => {
  const bay = nearby(377.67, 839.29, true, 0.5)
  assert.ok(bay && onStreet(bay.x, bay.z))
  const exit = walk.exit(bay)
  assert.ok(exit)
  function both(points) {
    for (const path of [points, points.toReversed()]) {
      const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, bay))
      assert.equal(blocked, null, 'Obstructed at ' + blocked)
    }
  }
  both([
    [exit.x, exit.z],
    [383, 837],
    [389, 837],
    [398, 837],
    [400, 836.5],
    [413, 837],
    [418, 845],
    [419, 848],
    [432, 849],
    [476, 849],
    [494.7, 849.8],
  ])
  both([
    [494.7, 849.8],
    [498.3, 850.8],
    [516, 850.55],
    [530, 850.42],
  ])
  for (const offset of [-0.56, 0, 0.56]) {
    both([
      [494.7, 849.8],
      [495 + offset, 845.8],
      [495 + offset, 838 + offset],
      [509.65 + offset, 838 + offset],
      [509.65 + offset, 840.05],
    ])
  }
})

test('swept car stays on the bend into the service apron, clear of the bullpen', () => {
  const approach = route([
    [413, 865.9],
    [424, 867.1],
    [436, 869.8],
    [445, 873],
    [458, 879],
    [467, 883.4],
    [469.5, 883.8],
    [471, 883.55],
    [472.8, 882.58],
    [475.5, 878.6],
    [479, 873.3],
    [483, 869.2],
    [488, 864.2],
    [490.5, 861],
    [492.4, 856.5],
    [493.35, 853],
    // The car stops before the apron. The gate and the bullpen are on foot.
    [493.7, 851.6],
  ])
  assert.equal(onStreet(495, 845.6), false)
  assert.equal(onStreet(495, 838), false)
  for (let d = 0; d < approach.length + 0.15; d += 0.15) {
    const { x, z, angle } = approach.sample(Math.min(d, approach.length))
    const c = Math.cos(angle),
      s = Math.sin(angle)
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2]) {
        assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c), 'Wheel or corner off pavement at ' + d)
      }
  }
})

test('both phone cameras frame the closed bay and retract before crossing the gable', () => {
  const p = { x: 509.65, y: 0, z: 840.25 }
  for (const [distance, height] of [
    [5.65, 2.55],
    [8, 5.6],
  ]) {
    assert.ok(walk.cameraDistance(p, Math.PI, distance, height) < 1)
    assert.equal(walk.cameraDistance(p, 0, distance, height), distance)
    for (const aspect of [390 / 844, 844 / 390]) {
      const cam = new PerspectiveCamera(52, aspect, 0.18, 420)
      cam.position.set(p.x, height, p.z - distance)
      cam.lookAt(p.x, 1.35, p.z + distance * 0.3)
      cam.updateMatrixWorld()
      for (const x of [508.66, 510.64])
        for (const y of [0.105, 2.175]) {
          const pt = new Vector3(x, y, 840.615).project(cam)
          assert.ok(Math.abs(pt.x) < 0.95 && Math.abs(pt.y) < 0.95 && pt.z < 1)
        }
    }
  }
})
