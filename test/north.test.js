import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Texture, TextureLoader, Vector3 } from 'three'
import { water, paths } from '../src/court-site.js'
import { jets, isLibraryLake } from '../src/north-site.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { onStreet, roads, stalls } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { walks } from '../src/passages.js'
import chemistry from '../src/sites/009-CP/edges.json' with { type: 'json' }
import buildings from '../data/buildings.json' with { type: 'json' }

function inside(x, z, poly) {
  let odd = false
  for (const ring of poly) {
    let [a, b] = ring.at(-1)
    for (const [u, v] of ring) {
      if (z > b !== z > v && x < a + ((u - a) * (z - b)) / (v - b)) odd = !odd
      a = u
      b = v
    }
  }
  return odd
}

test('The CU1 bay ends before the first stall and leaves the east and west aisles usable', () => {
  const walls = buildings.filter(([code]) => code === 'CU1')
  assert.equal(walls.length, 1)
  const poly = walls[0][1]
  for (const p of [
    [1026, 390],
    [1042, 382],
    [1055.7, 379],
    [1038, 435],
  ]) {
    assert.ok(inside(...p, poly))
    assert.equal(onStreet(...p), false)
  }
  for (let z = 373.5; z < 384.5; z += 0.25) {
    assert.equal(onStreet(1056.5, z), false)
    assert.equal(onStreet(1060, z), true)
  }
  const row = stalls.filter(([x, z]) => x > 1053 && x < 1056 && z > 365 && z < 418)
  assert.equal(row.length, 11)
  for (const [x, z, a] of row)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        // Stripe ends follow the continuous mesh. Check the convertible
        // itself against the half-metre raster used for driving.
        const offset = (l, w) => [
          x + s * Math.sin(a) * l + t * Math.cos(a) * w,
          z + s * Math.cos(a) * l - t * Math.sin(a) * w,
        ]
        const [u, v] = offset(5.35 / 2, 1.335 + 0.105 / 2)
        assert.ok(!inside(u, v, poly))
        assert.ok(
          roads.some((rings) => inside(u, v, rings)),
          'paint over curb ' + [u, v],
        )
        assert.ok(onStreet(...offset(carLength / 2, carWidth / 2)))
      }
})

test('The wellness walk and the map meet the same curved bank, with three animated outlets', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { libraryLake } = await import('../src/library-lake.js')
  const lakes = water.filter(isLibraryLake)
  assert.equal(lakes.length, 1)
  const lake = lakes[0]
  const root = new Group(),
    trunks = []
  const update = libraryLake(root, (kind, x, z) => {
    if (kind < 2) trunks.push([x, z])
  })
  const frame = root.children.find((o) => o.isPoints)
  const offsets = frame.geometry.attributes.position
  const actual = new Set()
  for (let i = 0; i < offsets.count; i++)
    actual.add([offsets.getX(i), offsets.getZ(i)].map((v) => v.toFixed(2)).join(','))
  assert.equal(actual.size, 3)
  for (const [x, z] of jets) {
    assert.ok(inside(x, z, lake))
    assert.ok(actual.has([x, z].map((v) => v.toFixed(2)).join(',')))
  }
  update(new Vector3(1176, 2, 338), 1)
  assert.ok(frame.visible)
  update(new Vector3(1109, 2, 665), 2)
  assert.ok(!frame.visible)
  const floor = walkingMap().floor
  for (const [x, z] of lake[0]) {
    assert.equal(floor(x, z), null)
    assert.ok(!paths.some((r) => inside(x, z, r)), 'lake over walk ' + [x, z])
  }
  for (const [x, z] of trunks) {
    assert.equal(onStreet(x, z), false)
    assert.ok(!inside(x, z, lake))
    assert.ok(!paths.some((r) => inside(x, z, r)), 'tree on walk ' + [x, z])
  }
  // Verify paving as well as clearance. Roary can also walk on grass.
  for (const [x, z] of [
    [1106, 335.8],
    [1198, 335.8],
    [1156, 369],
    [1153.4, 386],
    [1236, 390],
    [1195, 432],
    [1257, 472],
    [1124, 447],
    [1114, 509.6],
    [1244, 509.6],
  ]) {
    assert.ok(
      paths.some((r) => inside(x, z, r)),
      'missing shared walk ' + [x, z],
    )
  }
})

test('Owa Ehan and Chemistry meet halfway under the existing covered walk', () => {
  const [a, b] = walks[4]
  const [entry] = chemistry
  assert.equal(entry.owner, '006-OE')
  assert.equal(entry.heading, 270)
  assert.equal(entry.width, 4.12)
  assert.deepEqual(entry.point, [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2])
})
