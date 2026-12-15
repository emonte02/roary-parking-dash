import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { onStreet } from '../src/streets.js'
import { clearForProp, nearby } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
import { apartmentE } from '../src/sites/THE-UAE/model.js'
import {
  UAE,
  apartmentEFloor,
  contacts,
  court,
  rise,
  run,
  stairs,
  steps,
  view,
} from '../src/sites/THE-UAE/plan.js'

const root = new Group(),
  trees = new Group()
apartmentE(root, (species, x, z, height) => {
  if (species === 1 && clearForProp(x, z, 0))
    cyl(trees, 0x72513f, x, height / 2, z, 0.32, height).userData.trunk = 0.32
})
batch(root)
root.updateMatrixWorld(true)
trees.updateMatrixWorld(true)
const map = walkingMap(root, trees)
const name = 'University Apartments · E'

// Exercise the same hook order as exteriorFloors even while testing the
// site alone on the common base. A null (blocked) result must be final.
function floor(x, z, previous = 0) {
  const h = apartmentEFloor(x, z, previous, 0.4)
  return h === undefined ? map.floor(x, z, previous) : h
}

function surface([x, z], y) {
  const ray = new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0))
  return ray.intersectObject(root)[0]?.point.y
}
function close(a, b, tolerance = 0.01) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} expected near ${b}`)
}

test('E keeps the low service projection and three covered recesses out of the main roof datum', () => {
  assert.equal(groundPlans.UAE, UAE)
  assert.equal(coreViews.UAE, view)
  for (const [x, z] of [
    [3, 14],
    [10, 3],
    [11, 25],
    [19, 18],
    [33, 14],
  ]) {
    close(surface(court(x, z), 12), 5.85)
    assert.equal(map.floor(...court(x, z)), null)
  }
  close(surface(court(27, 5.5), 12), 2.98)
  assert.equal(map.floor(...court(27, 5.5)), null)
  for (const [x, z] of [
    [6.1, 10.6],
    [9.4, 21.7],
    [30.5, 11.2],
  ]) {
    close(surface(court(x, z), 4.6), 2.85)
    assert.equal(map.floor(...court(x, z)), 0)
  }
  // Stop at the threshold on both floors.
  for (const [x, z] of [
    [5.4, 11.6],
    [10.95, 22.45],
    [31.3, 11.25],
    [26.9, 7.15],
  ]) {
    assert.equal(floor(...court(x, z)), null)
    assert.equal(floor(...court(x, z), rise), null)
  }
})

test('each E stair matches its treads, blocks side entry and serves both ends of the upper walk', () => {
  assert.equal(stairs.length, 3)
  for (const { x, z, dx, dz, left, right, turn } of stairs) {
    const at = (t, v = 0) => court(x + dx * t - dz * v, z + dz * t + dx * v)
    for (let i = 1; i <= steps; i++) {
      const p = at(((i - 0.5) * run) / steps)
      const y = (rise * i) / steps
      close(surface(p, 4.5), y)
      close(floor(...p, y), y, 0.11)
    }
    assert.equal(floor(...at(1.5, 0.53), 1.4), null)
    assert.equal(floor(...at(1.5), 0), null)
    assert.equal(floor(...at(run + 0.7), 0), 0)
    assert.equal(floor(...at(run + 0.7), rise), rise)
    assert.equal(floor(...at(run + 0.1, 1.1), rise), null)
    const gallery = [at(run + 0.7, left + 0.68), at(run + 0.7, right - 0.68)]
    assert.equal(trace({ mode: 'walk', points: gallery }, map.floor), null)
    const trip = [at(-0.8), at(run + 0.7), ...gallery]
    if (turn) {
      const offset = (turn.edge + turn.end) / 2
      trip.push(at(run + 0.7, offset), at(run - 0.8, offset))
      close(surface(trip.at(-1), 4.5), rise)
      assert.equal(floor(...trip.at(-1), rise), rise)
      assert.equal(floor(...trip.at(-1)), 0)
    }
    assert.equal(trace({ mode: 'walk', points: trip }, floor), null)
    assert.equal(trace({ mode: 'walk', points: trip.toReversed(), y: rise }, floor), null)
  }
})

test('the E stop, all three shared contacts and the court doors have continuous paving', () => {
  const p = map.landing(1672, 462, undefined, name)
  close(p.x, view[0])
  close(p.z, view[2])
  assert.equal(map.cameraDistance(p, p.angle, 4, 2.6), 4)
  for (const [side, [x, z, width]] of Object.entries(contacts)) {
    const north = side === 'north'
    const inset = side === 'east' ? -0.07 : 0.07
    for (const fraction of [-0.46, 0, 0.46]) {
      const point = north ? [x + fraction * width, z + inset] : [x + inset, z + fraction * width]
      assert.ok(surface(point, 0.14) > 0.025)
      assert.equal(map.floor(...point), 0)
    }
  }
  const join = court(16, 9.65),
    fork = court(12.25, 11.15)
  const paths = [
    [
      [1651.31, 449.55],
      [1657, 449.55],
      [1657.4, 447.4],
      [1667.9, 446.94],
      [1669.6, 448.6],
      join,
      fork,
      court(10.6, 13.6),
      court(6.2, 13.6),
      court(6.2, 11.6),
    ],
    [
      [1675.6, 444.01],
      [1675.6, 447.1],
      court(22.55, 3.7),
      court(20, 9.65),
      court(24.9, 9.65),
      court(26.9, 8.55),
      court(26.9, 7.85),
    ],
    [
      [1692.99, 449],
      [1675.6, 449],
      court(22.55, 3.7),
      court(21.6, 9.65),
      court(25.5, 9.65),
      court(26.4, 12.93),
      court(28.9, 12.93),
      court(30.55, 12.71),
    ],
    [fork, court(12.25, 15.55), court(12.25, 21.64), court(11, 21.64)],
  ]
  for (const points of paths) {
    const paved = (x, z, y) => (surface([x, z], 0.14) > 0.025 ? map.floor(x, z, y) : null)
    assert.equal(trace({ mode: 'walk', points }, paved), null)
    assert.equal(trace({ mode: 'walk', points: points.toReversed() }, paved), null)
  }
})

test('E approaches keep the car width clear and the north aisle within reach of a usable bay', () => {
  const stop = landingAt(1672, 462, name)
  assert.equal(stop.view, view)
  assert.ok(onStreet(stop.x, stop.z))
  assert.ok(nearby(1669, 436.75, true, 8))
  for (const [x, z, angle] of [
    [1669, 436.75, -Math.PI / 2 + 0.04],
    [1703, 453, 0],
    [1678, 493, Math.PI / 2],
  ]) {
    for (let d = -2.2; d < 12; d += 0.18)
      for (const offset of [-1.1, 0, 1.1]) {
        const u = x + d * Math.sin(angle) + offset * Math.cos(angle),
          v = z + d * Math.cos(angle) - offset * Math.sin(angle)
        assert.ok(onStreet(u, v))
        assert.equal(nearby(u, v, false, 1.1), null)
      }
  }
})
