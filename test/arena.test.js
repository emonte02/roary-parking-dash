import { carLength, carWidth } from '../src/vehicle.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { inCrossing } from '../src/markings.js'
import { clearForProp, lotSpaces, nearby } from '../src/route.js'
import { arenaGrounds } from '../src/arena-grounds.js'
import { arenaArrivals, athleticsSigns } from '../src/arena-site.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { arenaDrives } from './arena-drives.js'

import { drive } from './drive.js'

test('Athletic and school arrivals point down the public drive with room for the whole car', () => {
  for (const [code, [x, z, angle]] of Object.entries(arenaArrivals)) {
    const [, name, u, v] = namedPlaces.find((row) => row[0] === code)
    const stop = landingAt(...point([u, v]), name)
    assert.deepEqual([stop.x, stop.z, stop.angle], [x, z, angle], code)
    for (let i = 0; i <= 10; i += 0.2)
      assert.equal(drive(x + i * Math.sin(angle), z + i * Math.cos(angle), 0, angle), 0, code)
  }
  for (const [id, route] of Object.entries(arenaDrives))
    for (const points of [route, route.toReversed()])
      assert.equal(trace({ mode: 'drive', points }, null, drive), null, id)
})

test('Each new row has a full-width connection to its aisle', () => {
  const limits = [
    [549, 430, 614, 469, 21],
    [832, 633, 842, 639, 3],
    [342, 571, 382, 686, 82],
    [295, 245, 352, 306, 50],
  ]
  for (const [l, t, r, b, count] of limits) {
    const bays = lotSpaces.filter(({ x, z }) => x > l && x < r && z > t && z < b)
    assert.equal(bays.length, count)
    for (const bay of bays) {
      const { x, z, angle } = bay,
        s = Math.sin(angle),
        c = Math.cos(angle)
      for (let d = -carLength / 2; d <= 6.25; d += 0.1) {
        for (const u of [-carWidth / 2, 0, carWidth / 2])
          assert.ok(onStreet(x + d * s + u * c, z + d * c - u * s), 'Disconnected bay ' + [x, z, d])
      }
      assert.ok(bays.every((other) => other === bay || Math.hypot(x - other.x, z - other.z) > 2.57))
    }
  }
})

test('Arena and wellness thresholds, sidewalk gaps and parking prompts', () => {
  for (const [x, z] of [
    [319.65, 565.4],
    [378.1, 564.43],
    [385.92, 568.94],
    [516.2, 446.5],
    [538.22, 448.45],
    [844.92, 641.99],
    [604.51, 461.66],
  ])
    assert.ok(inCrossing(x, z), String([x, z]))
  for (const [x, z] of [
    [589.35, 464.9],
    [591.9, 466],
    [731, 595],
    [783, 644],
    [805, 646.5],
    [796.78, 692.75],
    [370, 226],
    [391.1, 246],
    [331.3, 576],
    [361.35, 581.14],
    [382, 614],
  ])
    assert.ok(!onStreet(x, z), String([x, z]))
  for (const [x, z] of [
    [551.84, 464.9],
    [556.31, 462.17],
    [560.78, 459.44],
    [369.06, 665.1],
    [369.15, 670.34],
  ]) {
    assert.equal(lotSpaces.find((p) => p.x === x && p.z === z)?.use, 'accessible')
    assert.equal(nearby(x, z, true, 2), null)
  }
  assert.equal(nearby(346.4, 582.75, false, 2.48), null)
  for (const [x, z] of Object.values(athleticsSigns)) {
    assert.ok(clearForProp(x, z, 1.35))
    assert.ok(!(x >= 352.5 && x <= 366.64 && z >= 639.84 && z <= 643.02))
  }
  const [x, z] = arenaArrivals.WRC
  const space = nearby(x, z, true, 8)
  assert.deepEqual([space.x, space.z], [837.12, 636.56])
  arenaGrounds(new Group(), (kind, x, z) =>
    assert.ok(clearForProp(x, z, 0) && !onStreet(x, z), String([kind, x, z])),
  )
})
