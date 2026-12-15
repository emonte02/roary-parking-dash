import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { inCrossing } from '../src/markings.js'
import { onStreet } from '../src/streets.js'
import { lotSpaces } from '../src/route.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'
import { utilitiesDrives } from './utilities-drives.js'

for (const [name, points] of Object.entries(utilitiesDrives))
  test('Full car clearance both ways on ' + name, () => {
    for (const route of [points, points.toReversed()])
      assert.equal(trace({ points: route, mode: 'drive' }, null, drive), null, name)
  })
test('Paired plants keep the CU1 row and protect the opposite stair and north screen', () => {
  const spaces = lotSpaces.filter((b) => b.x > 1018 && b.x < 1023 && b.z > 370 && b.z < 422)
  assert.equal(spaces.length, 15)
  assert.deepEqual(
    spaces
      .filter((b) => b.open)
      .map((b) => b.z)
      .sort(),
    [393.64, 405.85, 414.34],
  )
  for (let z = 401; z < 408; z += 0.5) assert.ok(!onStreet(1008.5, z))
  assert.ok(!onStreet(1011.5, 375))
})
test('Street-level crossings stay east of the bridge and serve both sides of SW 10th Terrace', () => {
  for (const [x, z] of [
    [1341, 27],
    [1341.4, 48],
    [1321.8, 59.54],
    [1335.8, 89.57],
    [1581.2, 220.8],
    [1669, 230.3],
  ])
    assert.ok(inCrossing(x, z))
  for (const z of [28, 46, 53]) assert.ok(!inCrossing(1281, z))
})
test('Canal water stops at both banks of the SW 109th road bridge', () => {
  const { floor } = walkingMap()
  for (const x of [1241, 1305, 1332, 1394]) assert.equal(floor(x, 5), null)
  assert.equal(floor(1319, 5), 0)
  assert.equal(floor(1281, 20.91), 0)
})
