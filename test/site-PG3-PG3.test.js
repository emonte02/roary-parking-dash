import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, group } from '../src/art.js'
import { fitsGarage, floorAt, garages, openGarageBay } from '../src/garages.js'
import { driveRoute, nearby, route, walkRoute } from '../src/route.js'
import { front, roofProfile, upper } from '../src/sites/PG3-PG3/model.js'
import { stalls } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'

const garage = garages.find((g) => g.name === 'PG3')
const close = (a, b, epsilon = 0.015) => assert.ok(Math.abs(a - b) < epsilon, `${a} vs ${b}`)
const west = [-1, 0, 0]
function cast(root, from, dir, far = 45) {
  return (
    new Raycaster(new Vector3(...from), new Vector3(...dir), 0, far).intersectObject(root, true)[0]
      ?.distance ?? Infinity
  )
}

test('PG3 exterior, open parking deck and three east thresholds', async (t) => {
  const scene = new Group(),
    base = group(scene),
    shell = group(scene)
  const rise = 3.82,
    roof = group(scene, garage.cx, rise, garage.cz)
  const paint = upper(roof, garage, rise)
  const signs = []
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        fillRect() {},
        fillText(text) {
          signs.push(text)
        },
      }),
    }),
  }
  try {
    front(base, shell, garage)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  for (const layer of [base, shell, roof]) batch(layer)
  scene.updateMatrixWorld(true)
  const height = (x, z) => 32 - cast(roof, [x, 32, z], [0, -1, 0])

  await t.test('Three stair caps, taller southeast corner and three raised parapets', () => {
    for (const [x, z, h] of [
      [528, 300, 20.52],
      [624, 300, 20.52],
      [528, 377, 20.52],
      [621, 376, 21.82],
      [576, 298.1, 18.76],
      [576, 379.9, 18.76],
      [626.9, 329, 18.76],
      [525.1, 339, 18],
      [626.9, 351, 18],
      [568, 311, 16.25],
    ])
      close(height(x, z), h)
    close(rise + paint - height(568, 311), 0.03)
    assert.equal(roofProfile(568, 311), undefined)
    for (const [z, high, low] of [
      [326, 540, 604],
      [353, 613, 549],
    ]) {
      assert.ok(height(high, z) > height(low, z) + 2.8)
      for (const x of [low, 575, high]) {
        const [dy, slope] = roofProfile(x, z)
        close(height(x, z), 16.25 + dy)
        close(height(x + 1, z) - height(x, z), slope, 0.001)
      }
    }
  })

  await t.test('Three by three recessed openings over one arch, four rows on each flank', () => {
    const depth = (z, y) => cast(scene, [630, y, z], west)
    for (const y of [8.5, 11.65, 14.8]) {
      for (const z of [325.36, 329, 332.64]) close(depth(z, y), 3.365)
      for (const z of [327.18, 330.82]) assert.ok(depth(z, y) < 2.92)
    }
    for (const y of [5.35, 8.5, 11.65, 14.8]) {
      for (const z of [322.47, 335.53]) close(depth(z, y), 3.48)
    }
    // Probe the front of the curved reveal, clear of the recessed sign board.
    close(cast(shell, [627.53, 3.5, 329], [0, 1, 0]), 3.02)
    for (const z of [325, 333]) assert.ok(cast(shell, [627.53, 3.5, z], [0, 1, 0]) < 1.8)
    assert.equal(signs.filter((s) => s === 'PANTHER PARKING GARAGE').length, 1)
    assert.ok(signs.includes('PG3   ENTRANCE') && signs.includes('PG3   EXIT ONLY'))
  })

  await t.test('Jamb faces, lintels and barrier geometry match the game before and after cutaway', () => {
    assert.deepEqual(
      garage.gates.map(({ face, z, width, flow }) => [face, z, width, flow]),
      [
        ['E', 307, 5, 'in'],
        ['E', 329, 10, 'both'],
        ['E', 370, 5, 'out'],
      ],
    )
    for (const { z, width } of garage.gates) {
      const edge = width / 2
      for (const offset of [-edge + 0.005, 0, edge - 0.005]) {
        for (const h of [0.25, 1.7, 3.44]) assert.equal(cast(scene, [631, h, z + offset], west, 14), Infinity)
        close(cast(scene, [627.1, 1, z + offset], [0, 1, 0]), 2.45)
      }
      for (const side of [-1, 1]) {
        // At the edge of the 40 cm walking buffer the player must still
        // be outside the pier, including at the two arch shoulders.
        for (const y of [0.4, 1.65, 2.05])
          assert.ok(cast(shell, [629, y, z + side * (edge + 0.2)], west) > 1.6)
        close(cast(shell, [626.98, 1.65, z], [0, 0, side]), edge, 0.002)
        assert.ok(cast(base, [631, 0.6, z + side * (edge + 0.05)], west, 5) < 5)
        assert.equal(cast(base, [631, 0.6, z + side * (edge - 0.05)], west, 5), Infinity)
        assert.equal(floorAt(627, z + side * (edge + 0.05)), null)
        assert.equal(fitsGarage(627, z + side * (edge - 0.8), Math.PI / 2, 0), false)
      }
    }
    for (const [x, z, dx, dz] of [
      [523, 339, 1, 0],
      [576, 295, 0, 1],
      [576, 383, 0, -1],
      [631, 314, -1, 0],
      [631, 348, -1, 0],
    ])
      for (const layer of [base, shell]) {
        assert.ok(cast(layer, [x, layer === base ? 0.6 : 1.6, z], [dx, 0, dz], 5) < 5)
      }
  })
})

test('Every stripe fits its plane, including all four corners across the two falls', () => {
  let flat = 0,
    sloped = 0
  for (const [x, z, a, id] of stalls) {
    if (id !== 3) continue
    const c = Math.cos(a),
      s = Math.sin(a)
    for (const side of [-1.335, 1.335]) {
      const u = x + c * side,
        v = z - s * side
      const [h, sx, sz] = roofProfile(u, v) ?? [0, 0, 0]
      if (h < 0) sloped++
      else flat++
      for (const i of [-0.0525, 0.0525])
        for (const j of [-2.675, 2.675]) {
          const dx = c * i + s * j,
            dz = c * j - s * i
          close(roofProfile(u + dx, v + dz)?.[0] ?? 0, h + sx * dx + sz * dz, 0.001)
        }
    }
  }
  assert.ok(flat > 0 && sloped > 0)
})

test('PG3 guided turn, free reverse, target bay and walks to shared connections', () => {
  const walk = walkingMap()
  const arrival = landingAt(574, 339, 'PG3 - Panther Garage')
  const target = openGarageBay(garage, arrival)
  assert.ok(target.target && target.open && walk.exit(arrival))
  assert.deepEqual([target.x, target.z], [575, 313.45])
  const inbound = driveRoute(garage, 'semester')
  const turns = [
    inbound,
    route([
      [600, 307],
      [612, 307],
      [616, 308],
      [617, 312],
      [617, 321],
      [619, 325],
      [624, 326.85],
      [640, 326.85],
    ]),
    route([
      [617, 339],
      [617, 362],
      [618, 367],
      [621, 369.5],
      [627, 370],
      [641, 370],
    ]),
  ]
  for (const path of turns) {
    for (let d = Math.max(0, (path.entry ?? 0) - 34); d <= path.length; d += 0.18) {
      const { x, z, angle } = path.sample(d)
      for (const heading of [angle, angle + Math.PI])
        assert.ok(fitsGarage(x, z, heading, 0), [x, z].join(','))
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
    }
  }
  const exit = walkRoute(garage, garage)
  for (let d = 0; d < 60; d += 0.18) {
    const p = exit.sample(d)
    assert.equal(walk.floor(p.x, p.z), 0)
  }
  for (const path of [
    [
      [575, 307],
      [629.6, 307],
      [629.6, 296],
      [522, 296],
      [522, 380],
    ],
    [
      [617, 329],
      [629.6, 329],
      [629.6, 284],
      [558.7, 284],
      [558.7, 269],
    ],
    [
      [617, 370],
      [629.6, 370],
      [629.6, 379],
      [626, 383],
      [626, 387],
      [530, 387],
    ],
  ])
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null)
  for (const [x, z] of [
    [525, 339],
    [576, 298],
    [576, 380],
    [627, 353],
  ])
    assert.equal(walk.floor(x, z), null)
})
