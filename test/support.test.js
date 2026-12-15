import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { supportArrivals } from '../src/support-site.js'
import { namedPlaces, point } from '../src/streets.js'
import { inCrossing } from '../src/markings.js'
import { landingAt } from '../src/teleport.js'
import { nearby, lotSpaces } from '../src/route.js'
import { drive } from './drive.js'
import { supportDrives } from './support-drives.js'

test('Lot 1 and Lot 15 arrivals face down the aisle with a full lane of clearance', () => {
  for (const [code, [x, z, a]] of Object.entries(supportArrivals)) {
    const [, name, u, v] = namedPlaces.find(([id]) => id === code)
    const car = landingAt(...point([u, v]), name)
    assert.deepEqual([car.x, car.z, car.angle], [x, z, a], code)
    for (let d = 0; d <= 11; d += 0.1)
      assert.equal(drive(x + d * Math.sin(a), z + d * Math.cos(a), 0, a), 0, code)
  }
})
test('Lot 1 and Lot 15 offer ordinary stalls and keep reserved spaces clear of scoring', () => {
  for (const [key, bay] of [
    ['INV1', [1541.31, 179.07]],
    ['DC', [989.16, 619.04]],
  ]) {
    const [x, z] = supportArrivals[key]
    const target = nearby(x, z, true, 8)
    assert.deepEqual([target.x, target.z], bay)
  }
  const reserved = lotSpaces.filter(
    (b) => b.use === 'accessible' && b.x > 973 && b.x < 978 && b.z > 613 && b.z < 630,
  )
  assert.equal(reserved.length, 4)
  assert.ok(reserved.every((bay) => bay.open))
  for (const bay of reserved) assert.equal(nearby(bay.x, bay.z, true, 2), null)
  for (const [x, z] of [
    [987.4, 631.96],
    [987.25, 661],
  ])
    assert.ok(inCrossing(x, z))
})
for (const [name, points] of Object.entries(supportDrives))
  test('Full car clearance both ways on ' + name, () => {
    for (const route of [points, points.toReversed()])
      assert.equal(trace({ points: route, mode: 'drive' }, null, drive), null, name)
  })

import { bankHeight, innovationBank } from '../src/support-site.js'
test('The Innovation lawn meets the grade of the public passage and rises to the rendered crest', () => {
  const [peak, ...rim] = innovationBank
  assert.ok(Math.abs(bankHeight(peak[0], peak[2]) - peak[1]) < 1e-6)
  for (const [x, , z] of rim) assert.equal(bankHeight(x, z), 0)
  for (const [x, z] of [
    [1631.9, 133.9],
    [1650.4, 111.4],
    [1589.8, 63.5],
  ])
    assert.equal(bankHeight(x, z), 0)
})
