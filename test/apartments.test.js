import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { apartmentArrivals, apartmentHatch } from '../src/apartments-site.js'
import { namedPlaces, point, onStreet } from '../src/streets.js'
import { inCrossing } from '../src/markings.js'
import { landingAt } from '../src/teleport.js'
import { nearby, lotSpaces } from '../src/route.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { showBayBanner } from '../src/parking-art.js'
import { drive } from './drive.js'
import { apartmentDrives } from './apartments-drives.js'

test('All seven courts and the main apartments pin land in a clear aisle within parking range', () => {
  for (const [code, [x, z, a]] of Object.entries(apartmentArrivals)) {
    const [, name, u, v] = namedPlaces.find(([id]) => id === code)
    const stop = landingAt(...point([u, v]), name)
    assert.deepEqual([stop.x, stop.z, stop.angle], [x, z, a], code)
    assert.ok(nearby(x, z, true, 8), code)
    for (let i = 0; i <= 11; i += 0.1)
      assert.equal(drive(x + i * Math.sin(a), z + i * Math.cos(a), 0, a), 0, code)
  }
})

test('Both ends of the Loop connect to Lot 14 and the turn behind East 1', () => {
  for (const [id, path] of Object.entries(apartmentDrives))
    for (const points of [path, path.toReversed()]) {
      assert.equal(trace({ mode: 'drive', points }, null, drive), null, id)
    }
  assert.ok(!onStreet(1688.5, 401.92))
  for (const [x, z] of [
    [1489.41, 390.08],
    [1518.7, 388.88],
    [1600.25, 356.25],
  ])
    assert.ok(inCrossing(x, z))
})

test('Every Lot 14 bay fits the sedan and every striped aisle stays open', () => {
  const bays = lotSpaces.filter(({ x, z }) => x > 1490 && x < 1714 && z > 364 && z < 510)
  assert.equal(bays.length, 171)
  assert.equal(bays.filter((b) => apartmentHatch(b) !== undefined).length, 6)
  for (const bay of bays) {
    const { x, z, angle } = bay,
      s = Math.sin(angle),
      c = Math.cos(angle)
    for (let d = -carLength / 2; d <= 5.75; d += 0.1)
      for (const w of [-carWidth / 2, 0, carWidth / 2])
        assert.ok(onStreet(x + d * s + w * c, z + d * c - w * s), 'no approach at ' + [x, z, d])
    assert.ok(bays.every((b) => b === bay || Math.hypot(b.x - x, b.z - z) > 2.57))
    if (!bay.use) continue
    const h = apartmentHatch(bay) * (bay.width / 2 + 0.85)
    assert.equal(nearby(x, z, true, 0.5), null)
    assert.equal(nearby(x + c * h, z - s * h, false, 2.25), null)
    assert.ok(onStreet(x + c * h, z - s * h))
  }
})

test('D chase keeps the lane visible on pull-away and shows the sign from above or alongside', () => {
  const bay = { x: 1633.72, y: 0, z: 437.13 }
  for (const x of [1640, 1641, 1642, 1643]) {
    const car = { x, z: 437.38 }
    const chase = { x: x - 10.36, y: 3.81, z: 437.58 }
    assert.equal(showBayBanner(chase, car, bay), false)
    assert.equal(showBayBanner({ ...chase, x: x - 14, y: 12.47 }, car, bay), true)
    assert.equal(showBayBanner(chase, car, { ...bay, z: 443 }), true)
    assert.equal(showBayBanner(chase, car, { ...bay, x: x + 5 }), true)
  }
})
