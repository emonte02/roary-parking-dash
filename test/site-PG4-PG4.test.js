import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import stalls from '../data/stalls.json' with { type: 'json' }
import { batch, group } from '../src/art.js'
import { fitsGarage, floorAt, garages, openGarageBay } from '../src/garages.js'
import { front, roofProfile, upper } from '../src/sites/PG4-PG4/model.js'
import { walkingMap } from '../src/walking.js'

const g = garages.find(({ number }) => number === 4)
const near = (a, b, tolerance = 0.03) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`)

function ray(root, origin, direction, length) {
  return new Raycaster(
    new Vector3(...origin),
    new Vector3(...direction).normalize(),
    0,
    length,
  ).intersectObject(root, true)[0]
}

test('PG4 has a lower open deck, unequal stair roofs, and an offset lift clear of the exit', () => {
  const roof = new Group()
  roof.position.set(g.cx, 3.82, g.cz)
  const paint = upper(roof, g, 3.82)
  batch(roof)
  roof.updateMatrixWorld(true)
  const height = (x, z) => ray(roof, [x, 30, z], [0, -1, 0], 25)?.point.y
  near(height(1224, 119), 16.45)
  near(3.82 + paint, 16.484)
  near(height(1236, 107.18), 18.2)
  near(height(1246, 188.83), 18.95)
  for (const z of [108.8, 187.3]) near(height(1198.8, z), 20.67)
  near(height(1293.7, 108.4), 21.99)
  near(height(1291.2, 185.6), 21.9)
  // Sample just inside the two high ends and across the short east return.
  for (const [x, z] of [
    [1206.504, 136],
    [1287.896, 155],
    [1286, 144.7],
    [1286, 144.3],
  ]) {
    near(height(x, z), 16.45 + (roofProfile(x, z)?.[0] ?? 0), 0.002)
  }
  // The blind arches on the south walk keep all three rows above each one.
  for (const x of [1222, 1270]) {
    for (const u of [-2.42, 0, 2.42])
      for (const y of [8.8, 12, 15.2]) assert.ok(ray(roof, [x + u, y, 192], [0, 0, -1], 5).point.z < 188.7)
    assert.equal(floorAt(x, 189, 0), null)
  }
  for (const [x, z, y] of [
    [1215, 136, 16.06],
    [1271, 136, 13.65],
    [1278, 155, 16.04],
    [1221, 155, 13.65],
  ]) {
    near(height(x, z), y, 0.1)
    assert.equal(floorAt(x, z, y), null)
  }
})

test('PG4 stripe pairs follow the same plane, with support at both ends on the scenic inclines', () => {
  const roof = new Group()
  roof.position.set(g.cx, 3.82, g.cz)
  const level = 3.82 + upper(roof, g, 3.82)
  roof.updateMatrixWorld(true)
  const planes = []
  roof.traverse((o) => {
    if (o.isMesh && o.scale.x > 10 && o.rotation.z !== 0) planes.push(o)
  })
  let pairs = 0
  for (const [x, z, a, num] of stalls) {
    if (num !== 4) continue
    const c = Math.cos(a),
      s = Math.sin(a)
    const profiles = [-1.335, 1.335].map((side) => roofProfile(x + side * c, z - side * s))
    assert.equal(profiles[0]?.[1], profiles[1]?.[1])
    if (!profiles[0]) continue
    pairs++
    for (const [i, side] of [-1.335, 1.335].entries()) {
      const [dy, sx, sz] = profiles[i]
      for (const along of [-2.675, 0, 2.675])
        for (const edge of [-0.0525, 0.0525]) {
          const dx = along * s + edge * c,
            dz = along * c - edge * s
          const point = new Vector3(x + side * c + dx, level + dy + dx * sx + dz * sz, z - side * s + dz)
          const hits = new Raycaster(point, new Vector3(0, -1, 0), 0, 0.05).intersectObjects(planes)
          near(hits[0]?.distance, 0.034, 0.002)
        }
    }
  }
  assert.equal(pairs, 79)
})

test('PG4 wall, gate direction signs, headroom and cutaway agree at all four approaches', (t) => {
  const old = globalThis.document
  globalThis.document = {
    createElement: () => {
      const canvas = {
        getContext: () => ({
          fillRect() {},
          scale() {},
          fillText(text) {
            canvas.text = text
          },
        }),
      }
      return canvas
    },
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const root = new Group(),
    base = group(root),
    shell = group(root),
    roof = group(root, g.cx, 3.82, g.cz)
  front(base, shell, g)
  upper(roof, g, 3.82)
  for (const part of [base, shell, roof]) batch(part)
  root.updateMatrixWorld(true)
  const walk = walkingMap()
  assert.deepEqual(
    g.gates.map(({ x, z, width, flow }) => [x, z, width, flow]),
    [
      [1196, 158, 10, 'both'],
      [1296, 116, 5, 'in'],
      [1296, 138, 10, 'both'],
      [1296, 179, 5, 'out'],
    ],
  )
  for (const { x, z, dx, width, flow } of g.gates) {
    const half = width / 2
    for (const side of [-1, 1]) {
      for (const y of [0.6, 1.7, 3.32]) {
        const start = [x - dx * 2, y, z + side * (half - 0.06)]
        assert.equal(ray(root, start, [dx, 0, 0], 6), undefined)
        start[2] += side * 0.18
        assert.ok(ray(root, start, [dx, 0, 0], 3))
      }
      near(ray(base, [x + dx * 0.15, 0.65, z], [0, 0, side], half + 1).distance, half)
      assert.equal(walk.floor(x, z + side * (half + 0.3)), null)
      const lane = z + side * (half - 1.4)
      for (let i = -20; i <= 30; i++) {
        const u = x + (dx * i) / 5
        assert.equal(walk.floor(u, lane), 0)
        for (const a of [-Math.PI / 2, Math.PI / 2]) assert.ok(fitsGarage(u, lane, a, 0))
      }
      // Check the edges of the one-way signs from both heights, including
      // the letter nearest the projecting southeast lift.
      const u = flow === 'both' ? side * 2.26 : side * 2.36
      const text =
        flow === 'both' ? (side < 0 ? 'EXIT' : 'ENTER') : flow === 'out' ? 'PG4   EXIT ONLY' : 'PG4   ENTER'
      for (const eye of [3.8, 12.47]) {
        const hit = ray(root, [x - 18 * dx, eye, z], [dx * (18 - 0.675), 4.24 - eye, dx * u], 24)
        assert.equal(hit?.object.material.map?.image.text, text)
      }
    }
    near(ray(root, [x, 0.25, z], [0, 1, 0], 6).point.y, 3.45)
    assert.equal(ray(base, [x, 0.25, z], [0, 1, 0], 6), undefined)
  }
  for (const z of [107, 189]) {
    assert.equal(walk.floor(1246, z), null)
    assert.ok(ray(base, [1246, 0.7, z + (z === 107 ? -2 : 2)], [0, 0, z === 107 ? 1 : -1], 3))
  }
  // Swept turns from the northeast gate to the westbound parking aisle.
  for (let i = 0; i <= 40; i++) {
    const t = (i * Math.PI) / 80
    assert.ok(fitsGarage(1290 - 4 * Math.sin(t), 120 - 4 * Math.cos(t), t - Math.PI / 2, 0))
    assert.ok(fitsGarage(1282 + 4 * Math.cos(t), 154 + 4 * Math.sin(t), -t, 0))
  }
  assert.ok(openGarageBay(g, g).target)
  assert.equal(walk.floor(g.bayX, g.bayZ), 0)
})
