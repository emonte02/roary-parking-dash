import assert from 'node:assert/strict'
import test from 'node:test'
import { Group } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { inCrossing } from '../src/markings.js'
import { clearForProp, lotSpaces, nearby } from '../src/route.js'
import { southGrounds } from '../src/south-grounds.js'
import { southArrivals } from '../src/south-site.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { southDrives } from './south-drives.js'

function drive(x, z, y, angle) {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  if (nearby(x, z, false, 2.25)) return null
  for (const a of [-carLength / 2, 0, carLength / 2])
    for (const b of [-carWidth / 2, 0, carWidth / 2])
      if (!onStreet(x + s * a + c * b, z + c * a - s * b)) return null
  return 0
}

test('South arrivals point down the public drive with room for the whole car', () => {
  for (const [code, [x, z, angle]] of Object.entries(southArrivals)) {
    const [, name, u, v] = namedPlaces.find((row) => row[0] === code)
    const stop = landingAt(...point([u, v]), name)
    assert.deepEqual([stop.x, stop.z, stop.angle], [x, z, angle], code)
    for (let i = 0; i <= 10; i += 0.2)
      assert.equal(drive(x + i * Math.sin(angle), z + i * Math.cos(angle), 0, angle), 0, code)
  }
  for (const [id, route] of Object.entries(southDrives))
    for (const points of [route, route.toReversed()])
      assert.equal(trace({ mode: 'drive', points }, null, drive), null, id)
})

test('Accessible spaces, striped aisles, islands and porches stay out of ordinary play', () => {
  for (const [x, z] of [
    [1328.92, 948.67],
    [1333.13, 951.8],
    [431.08, 926.9],
    [436.32, 926.9],
    [441.12, 969.04],
    [198.98, 831.47],
    [204.22, 831.47],
  ]) {
    const bay = lotSpaces.find((b) => b.x === x && b.z === z)
    assert.equal(bay?.use, 'accessible')
    assert.equal(bay.width, 3.58)
    assert.equal(nearby(x, z, true, 2), null)
  }
  for (const [x, z] of [
    [1331, 950.25],
    [433.7, 926.9],
    [443.74, 969],
    [201.6, 831.45],
  ]) {
    assert.ok(onStreet(x, z))
    assert.ok(lotSpaces.every((b) => Math.hypot(b.x - x, b.z - z) > (b.width ?? 2.74) / 2 + 0.76))
  }
  for (const [x, z] of [
    [1362.34, 977.63],
    [439.48, 926.9],
    [446, 969.04],
    [216.4, 831.3],
    [205.17, 843.19],
    [1636.84, 762.51],
  ])
    assert.ok(nearby(x, z, true, 0.05))
  for (const [x, z] of [
    [1623.5, 689],
    [1605.9, 680],
    [1623.5, 712],
    [176.54, 837.7],
    [209, 830],
    [441, 942],
    [445, 950],
    [1294, 930],
  ])
    assert.ok(!onStreet(x, z), String([x, z]))
  for (const [x, z] of [
    [1293.6, 936.73],
    [1368.79, 941.53],
    [435.08, 965],
    [1572.24, 651.18],
  ])
    assert.ok(inCrossing(x, z))
  southGrounds(new Group(), (kind, x, z) => {
    assert.ok(clearForProp(x, z, 0) && !onStreet(x, z), String([kind, x, z]))
  })
})
