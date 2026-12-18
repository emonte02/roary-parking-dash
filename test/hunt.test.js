import test from 'node:test'
import assert from 'node:assert/strict'
import { lotSpaces, nearby, drivable } from '../src/route.js'
import { areas } from '../src/streets.js'
import { hideout, warmth, bearing, foundRadius } from '../src/hunt.js'

const gate = areas.find((a) => a.code === 'GATE')

test('Kat parks in an open, unreserved surface space away from the start', () => {
  for (let i = 0; i < 200; i++) {
    const bay = hideout(lotSpaces, gate, () => i / 200)
    assert.ok(bay.open && !bay.use)
    assert.ok(Math.hypot(bay.x - gate.x, bay.z - gate.z) >= 320)
  }
})
test('Every hiding space has pavement within the found radius', () => {
  const free = lotSpaces.filter((bay) => bay.open && !bay.use)
  const stranded = free.filter((bay) => {
    for (let a = 0; a < 16; a++) {
      const x = bay.x + Math.sin((a * Math.PI) / 8) * (foundRadius - 1.5),
        z = bay.z + Math.cos((a * Math.PI) / 8) * (foundRadius - 1.5)
      if (drivable(x, z) && !nearby(x, z, false, 2.25)) return false
    }
    return true
  })
  assert.deepEqual(stranded, [])
})
test('Kat’s car blocks its space only while it is hidden there', () => {
  const bay = hideout(lotSpaces, gate, () => 0.5)
  assert.equal(nearby(bay.x, bay.z, false, 2.25), null)
  bay.open = false
  assert.equal(nearby(bay.x, bay.z, false, 2.25), bay)
  bay.open = true
})
test('The meter warms up and the bells ring faster near the car', () => {
  const far = warmth(1400),
    mid = warmth(400),
    near = warmth(40)
  assert.equal(far.name, 'Freezing')
  assert.equal(mid.name, 'Cool')
  assert.equal(near.name, 'Burning')
  assert.ok(far.level < mid.level && mid.level < near.level)
  assert.ok(far.interval > mid.interval && mid.interval > near.interval && near.interval > 0.25)
})
test('The bearing puts a target on the correct side of the heading', () => {
  const from = { x: 0, z: 0 }
  // A heading of 0 points to +z. A right turn decreases the angle, so -x is on the right.
  assert.ok(bearing(from, 0, { x: -10, z: 0 }).right > 0.99)
  assert.ok(bearing(from, 0, { x: 0, z: 10 }).ahead > 0.99)
  assert.ok(bearing(from, Math.PI / 2, { x: 10, z: 0 }).ahead > 0.99)
  assert.equal(bearing(from, 0, { x: 3, z: 4 }).distance, 5)
})
