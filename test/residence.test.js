import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { landingAt } from '../src/teleport.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { lotSpaces, nearby } from '../src/route.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { inCrossing } from '../src/markings.js'
import { residenceArrivals, residenceHatch } from '../src/residence-site.js'
import { residenceDrives } from './residence-drives.js'
import { drive } from './drive.js'

test('Residence pins have a full-width release with ordinary parking in reach', () => {
  for (const [code, [x, z, angle]] of Object.entries(residenceArrivals)) {
    const [, name, u, v] = namedPlaces.find(([k]) => k === code)
    const arrival = landingAt(...point([u, v]), name)
    assert.deepEqual([arrival.x, arrival.z, arrival.angle], [x, z, angle])
    assert.ok(nearby(x, z, true, 8), code)
    for (let i = 0; i <= 11; i += 0.1)
      assert.equal(drive(x + i * Math.sin(angle), z + i * Math.cos(angle), 0, angle), 0, code)
  }
  const [, name, u, v] = namedPlaces.find(([k]) => k === 'UH')
  const towers = landingAt(...point([u, v]), name)
  assert.ok(Math.hypot(towers.x - 1036.02, towers.z - 715.59) < 0.15)
})

test('Both campus approaches to Everglades connect to the road, with room to turn at each hall', () => {
  for (const [id, path] of Object.entries(residenceDrives))
    for (const points of [path, path.toReversed()]) {
      assert.equal(trace({ mode: 'drive', points }, null, drive), null, id)
    }
  for (const [x, z] of [
    [1021.26, 893.83],
    [867.24, 888.37],
    [866.2, 914.6],
    [936, 713.25],
    [1035, 827],
    [960, 730.1],
  ])
    assert.equal(onStreet(x, z), false, [x, z].join(','))
})

test('Every housing bay has a full-width approach, and access aisles stay clear', () => {
  for (const [l, t, r, b, n, m] of [
    [880, 702, 900, 753, 23, 0],
    [910, 694, 979, 734, 72, 3],
    [1035, 844, 1055, 850, 7, 0],
    [1034, 896, 1046, 908, 3, 1],
  ]) {
    const bays = lotSpaces.filter(({ x, z }) => x > l && x < r && z > t && z < b)
    assert.equal(bays.length, n)
    assert.equal(bays.filter((b) => residenceHatch(b) !== undefined).length, m)
    for (const bay of bays) {
      const { x, z, angle } = bay,
        s = Math.sin(angle),
        c = Math.cos(angle)
      for (let d = -carLength / 2; d <= 5.75; d += 0.1)
        for (const u of [-carWidth / 2, 0, carWidth / 2])
          assert.ok(onStreet(x + d * s + u * c, z + d * c - u * s), 'stall at ' + [x, z, d])
      assert.ok(bays.every((other) => other === bay || Math.hypot(x - other.x, z - other.z) > 2.57))
      if (!bay.use) continue
      assert.equal(nearby(x, z, true, 0.5), null)
      const h = residenceHatch(bay) * (bay.width / 2 + 0.85)
      assert.equal(nearby(x + c * h, z - s * h, false, 2.25), null)
      assert.ok(onStreet(x + c * h, z - s * h))
    }
  }
  for (const [x, z] of [
    [1049.98, 921.98],
    [1087.23, 889.14],
    [1086.33, 922.16],
    [918.81, 692.51],
    [888.94, 697.5],
  ])
    assert.ok(inCrossing(x, z))
})
