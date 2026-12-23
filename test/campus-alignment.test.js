import assert from 'node:assert/strict'
import test from 'node:test'
import alignment from '../scripts/campus-alignment.json' with { type: 'json' }
import { lotSpaces } from '../src/route.js'
import { corridors, lanes, onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'

test('Adjusted parking positions and headings reach the playable map', () => {
  const spaces = new Map(lotSpaces.map((b) => [[b.x, b.z].join(), b]))
  for (const [, , x, z, angle] of alignment.spaces) {
    const bay = spaces.get([x, z].join())
    assert.equal(bay?.angle, angle, 'Missing aligned space at ' + [x, z])
  }
})

test('Every surface space fits the car and has a paved way out', () => {
  for (const { x, z, angle } of lotSpaces) {
    const u = Math.sin(angle),
      v = Math.cos(angle)
    function clear(direction) {
      for (let i = 0; i <= 40; i++) {
        const d = direction * ((i * (carLength + 5)) / 40 - carLength / 2)
        for (const w of [-carWidth / 2, 0, carWidth / 2])
          if (!onStreet(x + d * u + w * v, z + d * v - w * u)) return false
      }
      return true
    }
    assert.ok(clear(1) || clear(-1), 'Curb blocks bay at ' + [x, z])
  }
})

test('Adjusted road paint follows the corresponding traffic path between junctions', () => {
  const stations = new Map(corridors.flatMap(([name, , line]) => line.map((p) => [p.join(), name])))
  for (const row of alignment.paint) {
    const point = row.slice(4)
    const name = stations.get(point.join())
    assert.ok(name !== undefined, 'Missing paint at ' + point)
    const [x, z] = point
    // A continuous paint run can cross a street name change. Check its geometry.
    const aligned = lanes.some(([, , , , path]) =>
      path.some(([a, b], i) => {
        if (!i) return false
        const [u, v] = path[i - 1]
        const dx = a - u,
          dz = b - v
        const t = Math.max(0, Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)))
        return Math.hypot(x - u - t * dx, z - v - t * dz) < 0.02
      }),
    )
    assert.ok(aligned, name + ' paint off route at ' + [x, z])
  }
})

test('Athletics service drive keeps a straight verge and two open parking entrances', () => {
  for (let z = 1052; z <= 1270; z++) {
    const west = 288 + ((z - 1048) * 4.18) / 230.2
    assert.ok(!onStreet(west - 0.5, z))
    for (let x = west + 0.4; x < west + 6.3; x += 0.4) assert.ok(onStreet(x, z), 'Narrow drive at ' + [x, z])
    if ((z >= 1083 && z <= 1165) || (z >= 1183 && z <= 1268))
      assert.ok(!onStreet(west + 7.1, z), 'Missing divider at ' + z)
  }
  for (const z of [1072, 1174])
    for (let x = 293; x <= 306; x += 0.25) assert.ok(onStreet(x, z), 'Blocked entrance at ' + [x, z])
})
