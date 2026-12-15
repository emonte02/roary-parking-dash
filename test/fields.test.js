import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { fieldDrives } from './fields-drives.js'
import { drive } from './drive.js'
import { lotSpaces, nearby } from '../src/route.js'
import { namedPlaces, point, onStreet } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { crossings } from '../src/markings.js'
import { water } from '../src/court-site.js'
import { carWidth, carLength } from '../src/vehicle.js'

test('Stadium loop, practice grounds, tennis and soccer parking clear the full car', () => {
  const blocked = []
  for (const [id, path] of Object.entries(fieldDrives)) {
    for (const points of [path, path.toReversed()]) {
      const hit = trace({ mode: 'drive', points }, null, drive)
      if (hit) blocked.push([id, hit])
    }
  }
  assert.deepEqual(blocked, [])
})
test('Named sports arrivals face down an aisle, with a tennis space in immediate reach', () => {
  for (const code of ['WSTC', 'FSB', 'PBST', 'FIUS']) {
    const [, name, u, v] = namedPlaces.find((r) => r[0] === code)
    const { x, z, angle } = landingAt(...point([u, v]), name)
    for (let d = 0; d <= 10; d += 0.1)
      assert.equal(drive(x + d * Math.sin(angle), z + d * Math.cos(angle), 0, angle), 0, code)
    if (code === 'WSTC') {
      assert.deepEqual([x, z, angle], [406, 482.5, Math.PI / 2])
      const bay = nearby(x, z, true, 8)
      assert.deepEqual([bay.x, bay.z], [407.48, 488.49])
    }
  }
})
test('East stadium parking faces the service aisle, clear of the gate promenade', () => {
  const bays = lotSpaces.filter((b) => b.x > 880 && b.x < 889 && b.z > 985 && b.z < 1037)
  assert.equal(bays.length, 18)
  for (const b of bays) {
    assert.equal(b.angle, Math.PI / 2)
    for (let x = b.x - carLength / 2; x < 892.4; x += 0.1)
      for (const s of [-1, 0, 1]) assert.ok(onStreet(x, b.z + (s * carWidth) / 2), String([x, b.z]))
  }
  assert.ok(!water.some(([ring]) => ring.some(([x, z]) => x > 680 && x < 700 && z > 949 && z < 1050)))
  for (const [x, z] of [
    [758.6, 910.48],
    [650.07, 941.43],
    [651.1, 951.27],
  ])
    assert.ok(crossings.some((c) => Math.hypot(x - c.x, z - c.z) < 0.1 && c.bars.length >= 6))
})
