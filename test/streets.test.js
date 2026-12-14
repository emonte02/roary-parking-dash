import test from 'node:test'
import assert from 'node:assert/strict'
import { areas, coastAngle, lanes, onStreet, traffic } from '../src/streets.js'
import { clearForProp, lotSpaces, nearby, route } from '../src/route.js'

test('Each street stays paved and protected from landscaping across its full length', () => {
  for (const [name, , , , path, width] of lanes) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [X, Z] = path[i]
      const length = Math.hypot(X - x, Z - z)
      const dx = (X - x) / length,
        dz = (Z - z) / length
      for (let d = 0; d < length; d += 0.5) {
        for (const off of [0, width - 0.65, 0.65 - width]) {
          const u = x + dx * d - dz * off,
            v = z + dz * d + dx * off
          assert.ok(onStreet(u, v), name + ' pavement gap at ' + u + ', ' + v)
          assert.ok(!clearForProp(u, v, 1.15))
        }
      }
    }
  }
})

test('Surface parking footprints stay on pavement and outside traffic lanes', () => {
  // Sample the car corners on the grid. Check stripe clearance against the
  // continuous roadway using the distance to each nearby road segment.
  for (const { x, z, angle } of lotSpaces) {
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    for (const a of [-2.2, 0, 2.2])
      for (const b of [-1.1, 0, 1.1]) {
        assert.ok(onStreet(x + dx * a + dz * b, z + dz * a - dx * b), 'Unpaved stall at ' + x + ', ' + z)
      }
  }
  for (const [name, , , , path, width] of lanes) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      const minX = Math.min(x, u) - width - 3.1,
        maxX = Math.max(x, u) + width + 3.1
      const minZ = Math.min(z, v) - width - 3.1,
        maxZ = Math.max(z, v) + width + 3.1
      const dx = u - x,
        dz = v - z,
        len2 = dx * dx + dz * dz
      for (const bay of lotSpaces) {
        if (bay.x < minX || bay.x > maxX || bay.z < minZ || bay.z > maxZ) continue
        // No lane sample can pass through the centre without also crossing a
        // boundary, so test the full perimeter at 20 cm spacing.
        const s = Math.sin(bay.angle),
          c = Math.cos(bay.angle)
        for (let j = -14; j <= 14; j++)
          for (let k = -7; k <= 7; k++) {
            if (Math.abs(j) !== 14 && Math.abs(k) !== 7) continue
            const a = bay.x - x + (2.68 * s * j) / 14 + (1.39 * c * k) / 7
            const b = bay.z - z + (2.68 * c * j) / 14 - (1.39 * s * k) / 7
            const t = Math.max(0, Math.min(1, (a * dx + b * dz) / len2))
            assert.ok(
              (a - t * dx) ** 2 + (b - t * dz) ** 2 > width * width,
              name + ' stall intrusion at ' + bay.x + ', ' + bay.z,
            )
          }
      }
    }
  }
})

test('Ambient traffic follows pavement in both directions without hitting parked cars', () => {
  assert.ok(traffic.length > 0)
  for (const street of traffic) {
    const path = route(street, true)
    for (let d = 0; d < path.length; d += 0.5)
      for (const side of [-1.66, 1.66]) {
        const { x, z } = path.sample(d, side)
        assert.ok(onStreet(x, z))
        assert.equal(nearby(x, z, false, 2.25), null)
      }
  }
})

test('Every Free Drive start has clear road ahead, including the stadium bend', () => {
  for (const area of areas) {
    const p = { ...area }
    const distance = area.code === 'PBST' ? 210 : 25
    for (let i = 0; i < distance * 5; i++) {
      p.angle = coastAngle(p, 1 / 60)
      p.x += 0.2 * Math.sin(p.angle)
      p.z += 0.2 * Math.cos(p.angle)
      assert.ok(onStreet(p.x, p.z), area.name + ' leaves road at ' + i / 5)
      assert.equal(nearby(p.x, p.z, false, 2.25), null, area.name)
    }
  }
})
