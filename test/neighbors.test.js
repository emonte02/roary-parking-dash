import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { neighborArrivals } from '../src/neighbors-site.js'
import { namedPlaces, point } from '../src/streets.js'
import { inCrossing } from '../src/markings.js'
import { landingAt } from '../src/teleport.js'
import { nearby, lotSpaces } from '../src/route.js'
import { drive } from './drive.js'
import { neighborDrives } from './neighbors-drives.js'

test('Each named arrival faces out of the court with a full lane of clearance', () => {
  for (const [code, [x, z, a]] of Object.entries(neighborArrivals)) {
    const [, name, u, v] = namedPlaces.find(([id]) => id === code)
    const car = landingAt(...point([u, v]), name)
    assert.deepEqual([car.x, car.z, car.angle], [x, z, a], code)
    for (let d = 0; d <= 11; d += 0.1)
      assert.equal(drive(x + d * Math.sin(a), z + d * Math.cos(a), 0, a), 0, code)
  }
})
test('Greek Housing I is north of the diagonal Jelke building and Lot 23', () => {
  const location = (code) => point(namedPlaces.find(([id]) => id === code).slice(2))
  assert.deepEqual(location('GH1').map(Math.round), [1589, 847])
  assert.deepEqual(location('SPE').map(Math.round), [1566, 879])
  const bays = lotSpaces.filter((b) => b.x > 1555 && b.x < 1582 && b.z > 880 && b.z < 909)
  assert.equal(bays.length, 2)
  assert.equal(nearby(...neighborArrivals.SPE.slice(0, 2), true, 8)?.x, 1563.17)
  for (const b of bays) assert.equal(drive(b.x, b.z, 0, b.angle), 0)
})
test('Crosswalks reach the palm walk and childcare pickup lane', () => {
  for (const [x, z] of [
    [1584.14, 797.5],
    [1584.14, 810.36],
    [384.55, 551.59],
    [319.65, 565.4],
    [378.1, 564.43],
  ])
    assert.ok(inCrossing(x, z), String(x))
})
for (const [name, points] of Object.entries(neighborDrives))
  test('Full car clearance both ways on ' + name, () => {
    for (const route of [points, points.toReversed()])
      assert.equal(trace({ points: route, mode: 'drive' }, null, drive), null, name)
  })
