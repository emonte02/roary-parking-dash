import { fitsGarage } from '../src/garages.js'
import { parkviewCutaway } from '../src/housing-site.js'
import { parkviewBridge, deckHeight, obscuresPlayer } from '../src/passages.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { landingAt } from '../src/teleport.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { lotSpaces, nearby } from '../src/route.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { inCrossing } from '../src/markings.js'
import { housingArrivals, housingHatch } from '../src/housing-site.js'
import { housingDrives } from './housing-drives.js'
import { drive } from './drive.js'

test('Lakeview and Tamiami pins have a full-width release with ordinary parking in reach', () => {
  for (const [code, [x, z, angle]] of Object.entries(housingArrivals)) {
    const [, name, u, v] = namedPlaces.find(([k]) => k === code)
    const arrival = landingAt(...point([u, v]), name)
    assert.deepEqual([arrival.x, arrival.z, arrival.angle], [x, z, angle])
    assert.ok(nearby(x, z, true, 8), code)
    for (let i = 0; i <= 11; i += 0.1)
      assert.equal(drive(x + i * Math.sin(angle), z + i * Math.cos(angle), 0, angle), 0, code)
  }
})

test('Lakeview, Tamiami, the brick drive and both Parkview aisles clear a full sedan', () => {
  for (const [id, path] of Object.entries(housingDrives)) {
    for (const points of [path, path.toReversed()]) {
      const swept = (x, z, y, a) => (fitsGarage(x, z, a, y) ? drive(x, z, y, a) : null)
      assert.equal(trace({ mode: 'drive', points }, null, swept), null, id)
    }
  }
  for (const [x, z] of [
    [1142.86, 849.61],
    [1164.61, 765.84],
    [820, 740],
    [851.8, 826.5],
    [836, 735],
    [817.1, 780],
  ])
    assert.equal(onStreet(x, z), false, [x, z].join(','))
  // A center-only test would let either front corner clip the screen.
  for (const x of [840.91, 849.8]) {
    assert.ok(onStreet(x, 738.5))
    assert.equal(fitsGarage(x, 738.5, 0, 0), false)
  }
})

test('Parkview cuts away the parking slabs and the lounge independently', () => {
  const inside = { x: 845, z: 766, y: 0 }
  const north = { x: 845, z: 731, y: 0 }
  const above = { x: 845, z: 750, y: 13 }
  assert.ok(parkviewCutaway(above, inside))
  assert.ok(parkviewCutaway(above, north))
  assert.ok(!parkviewCutaway(above, above))
  assert.ok(!parkviewCutaway({ x: 846, y: 2.4, z: 761 }, inside))
  assert.ok(!parkviewCutaway({ x: 813, y: 14, z: 760 }, { x: 812, z: 778 }))
  assert.equal(deckHeight(parkviewBridge), 7.7)
  for (const z of [829.1, 833.1, 837.1]) {
    const driver = { x: 790, z }
    assert.ok(obscuresPlayer(parkviewBridge, { ...driver, y: 10 }, driver))
    assert.ok(!obscuresPlayer(parkviewBridge, { ...driver, y: 5 }, driver))
  }
})

test('All 136 spaces have a full-width approach and the four accessible bays retain their aisles', () => {
  for (const [l, t, r, b, n, m] of [
    [817, 740, 855, 828, 100, 0],
    [1121, 770, 1172, 880, 13, 2],
    [1096, 953, 1138, 973, 20, 2],
    [1000, 975, 1037, 981, 3, 0],
  ]) {
    const bays = lotSpaces.filter(({ x, z }) => x > l && x < r && z > t && z < b)
    assert.equal(bays.length, n)
    assert.equal(bays.filter((b) => housingHatch(b) !== undefined).length, m)
    for (const bay of bays) {
      const { x, z, angle } = bay,
        s = Math.sin(angle),
        c = Math.cos(angle)
      for (let d = -carLength / 2; d <= 5.75; d += 0.1)
        for (const u of [-carWidth / 2, 0, carWidth / 2])
          assert.ok(onStreet(x + d * s + u * c, z + d * c - u * s), 'stall at ' + [x, z, d])
      assert.ok(bays.every((other) => other === bay || Math.hypot(x - other.x, z - other.z) > 2.57))
      if (bay.open && !bay.use) {
        assert.equal(nearby(x, z, true, 0.5), bay)
        for (let d = 0; d <= 5.75; d += 0.1)
          assert.equal(nearby(x + d * s, z + d * c, false, 2.25), null, 'occupied neighbor of ' + [x, z])
      }
      if (!bay.use) continue
      assert.equal(nearby(x, z, true, 0.5), null)
      const h = housingHatch(bay) * (bay.width / 2 + 0.85)
      assert.equal(nearby(x + c * h, z - s * h, false, 2.25), null)
      assert.ok(onStreet(x + c * h, z - s * h))
    }
  }
  for (const [x, z] of [
    [845.3, 728.05],
    [1157.03, 863.61],
    [1086.91, 940.12],
    [1087.06, 972.2],
  ])
    assert.ok(inCrossing(x, z))
})
