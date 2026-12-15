import test from 'node:test'
import assert from 'node:assert/strict'
import { lotSpaces, nearby } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carWidth, carLength, parkingPose } from '../src/vehicle.js'
import { yardHatch, yardArrivals } from '../src/yards-site.js'
import { craftArrivals } from '../src/crafts-site.js'
import { drive } from './drive.js'

test('West 7, West 10 and the porches start in the through lanes', () => {
  for (const [id, entry] of Object.entries(yardArrivals)) {
    const [, name, ...pin] = namedPlaces.find(([code]) => code === id)
    const { x, z, angle, view } = landingAt(...point(pin), name)
    assert.deepEqual([x, z, angle], entry)
    assert.ok(view)
    assert.equal(drive(x, z, 0, angle), 0)
  }
  for (const [x, z] of [
    [247.5, 578],
    [248.6, 614.96],
    [267.85, 614.78],
    [270.05, 614.98],
    [276, 623],
    [262.77, 631.23],
    [262.92, 637.22],
    [174.23, 496.33],
  ])
    assert.ok(!onStreet(x, z))
  for (const [x, z] of [
    [180.16, 520.64],
    [180.33, 523.8],
    [281.49, 543.87],
    [302, 552.83],
  ])
    assert.ok(nearby(x, z, true, 0.05))
  const reserved = lotSpaces.filter((b) => yardHatch(b) !== undefined)
  assert.equal(reserved.length, 6)
  assert.equal(reserved.filter(yardHatch).length, 3)
  for (const b of reserved) assert.ok(!nearby(b.x, b.z, true, 0.3))
})

// Separate the two oriented rectangles on at least one of their four axes.
// Include both mirrors in the sweep, even during the automated turn.
function clear(a, b) {
  const { sin, cos, abs, PI } = Math
  const span = (car, r) => (abs(cos(car.angle - r)) * carLength + abs(sin(car.angle - r)) * carWidth) / 2
  return [a.angle, b.angle, a.angle + PI / 2, b.angle + PI / 2].some(
    (r) => abs((a.x - b.x) * sin(r) + (a.z - b.z) * cos(r)) > span(a, r) + span(b, r),
  )
}
test('Surface Park lines up before entering the row, including a tap directly opposite the space', () => {
  const { PI } = Math
  for (const [x, z, angle] of [
    yardArrivals.W10,
    yardArrivals.W10A,
    yardArrivals.W10C,
    craftArrivals.W9,
    [296.8, 553, PI / 2],
    [186.1, 500.6, PI],
    [189.5, 500.63, PI / 2],
    [983.1, 619, 0.28],
    [916, 639, PI],
    [916, 639.75, 2.15],
  ]) {
    const bay = nearby(x, z, true, 12)
    assert.ok(bay)
    const neighbors = lotSpaces.filter((a) => !a.open && Math.hypot(x - a.x, z - a.z) < 18)
    const from = { x, z, angle }
    for (let i = 0; i <= 120; i++) {
      const p = parkingPose(from, bay, bay.angle, i / 120)
      assert.equal(drive(p.x, p.z, 0, p.angle), 0)
      for (const car of neighbors) assert.ok(clear(p, car), [x, z, i, car.x, car.z].join(','))
      if (i === 120) {
        assert.equal(p.x, bay.x)
        assert.equal(p.z, bay.z)
        assert.ok(Math.cos(p.angle - bay.angle) > 0.999999)
      }
    }
  }
})
