import assert from 'node:assert/strict'
import test from 'node:test'
import { floorAt } from '../src/garages.js'
import { onStreet } from '../src/streets.js'
import { lotSpaces, nearby } from '../src/route.js'
import { carWidth } from '../src/vehicle.js'

test('All six Cejas workshop bays open onto the curved aisle without driving over a curb', () => {
  const row = lotSpaces.filter((b) => b.x > 1111 && b.x < 1116 && b.z > 264 && b.z < 282)
  assert.equal(row.length, 6)
  assert.equal(row.filter((b) => b.open).length, 2)
  for (const { x, z, open } of row) {
    for (let u = x; u <= 1121; u += 0.1) {
      for (const offset of [-carWidth / 2, 0, carWidth / 2]) assert.equal(floorAt(u, z + offset, 0), 0)
      if (open) assert.equal(nearby(u, z, false, 2.25), null)
    }
  }
  for (const z of [264.2, 282.3]) assert.equal(onStreet(1116.5, z), false)
})
