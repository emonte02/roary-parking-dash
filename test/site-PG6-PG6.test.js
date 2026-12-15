import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, group } from '../src/art.js'
import { deckRise, fitsGarage, floorAt, garages, openGarageBay } from '../src/garages.js'
import { stalls } from '../src/streets.js'
import { walkCamera } from '../src/sites/PG6-PG6/plan.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'

const g = garages.find(({ number }) => number === 6)
const down = [0, -1, 0]

function distance(root, from, direction, far = 40) {
  const ray = new Raycaster(new Vector3(...from), new Vector3(...direction), 0, far)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}

function near(actual, expected, tolerance = 0.005) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`)
}

test('Tech Station exterior in the garage assembly frame', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillText() {}, fillRect() {} }) }),
  }
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  const { upper, front, roofProfile } = await import('../src/sites/PG6-PG6/model.js')
  const scene = new Group()
  const rise = 3.82
  const roof = group(scene, g.cx, rise, g.cz)
  const base = group(scene)
  const shell = group(scene)
  const paint = rise + upper(roof, g, rise)
  front(base, shell, g)
  for (const part of [roof, base, shell]) batch(part)
  scene.updateMatrixWorld(true)
  const height = (x, z) => 36 - distance(roof, [x, 36, z], down)

  await t.test('Unequal stair returns, alternating sand crowns and blue ventilation screens', () => {
    near(height(1108, 169), 23.22)
    for (const x of [1052, 1157]) {
      near(height(x, 100), 28)
      near(height(x, 188), 28)
    }
    near(height(1058, 188), 28)
    near(height(1058, 100), 23.22)
    near(height(1092, 191.12), 26)
    near(height(1118, 97.88), 26)
    near(height(1048.15, 162), 26)
    near(height(1160.88, 117), 26)
    near(height(1118, 191.12), 24.5)
    const south = (x, y) => distance(roof, [x, y, 196], [0, 0, -1])
    for (const y of [7.55, 11.83, 15.12, 18.39, 21.67]) {
      assert.ok(south(1100, y) > south(1100, y - 0.8) + 0.65)
    }
    assert.ok(south(1096, 8.8) + 0.3 < south(1086, 8.8))
  })

  await t.test('Two opposite slopes support each whole painted pair with no flat cover', () => {
    near(paint, 23.254)
    assert.equal(roofProfile(1100, 170), undefined)
    assert.ok(roofProfile(1100, 125)[1] > 0)
    assert.ok(roofProfile(1100, 146)[1] < 0)
    near(height(1075, 125), 20.5, 0.1)
    near(height(1130, 146), 20.55, 0.1)
    let inclined = 0
    for (const [x, z, a, n] of stalls) {
      if (n !== g.number) continue
      const s = Math.sin(a),
        c = Math.cos(a)
      const [dy, sx, sz] = roofProfile(x, z) ?? [0, 0, 0]
      if (dy < 0) inclined++
      // Use the rendered 10.5 cm by 5.35 m stripe corners, including
      // the surveyed stall rotation. Compare with the actual upper mesh.
      for (const side of [-1, 1]) {
        const u = x + side * 1.335 * c,
          v = z - side * 1.335 * s
        const [paintOffset, dx, dz] = roofProfile(u, v) ?? [0, 0, 0]
        near(paintOffset, dy + (u - x) * sx + (v - z) * sz)
        for (const edge of [-0.0525, 0.0525])
          for (const end of [-2.675, 2.675]) {
            const ex = edge * c + end * s,
              ez = end * c - edge * s
            near(paint + paintOffset + dx * ex + dz * ez - height(u + ex, v + ez), 0.034)
          }
      }
    }
    assert.ok(inclined > 80)
  })

  await t.test('Five portal volumes, both jambs and the one-way outlet agree with the driving mask', () => {
    const outlet = g.gates.filter((gate) => gate.flow === 'out')
    assert.deepEqual(
      outlet.map(({ x, z, width }) => [x, z, width]),
      [[1161, 147.5, 4.6]],
    )
    for (const { x, z, dx, width, offset } of g.gates) {
      const face = (at, y) => distance(scene, [x - dx * 4, y, at], [dx, 0, 0], 6)
      for (const sign of [-1, 1]) {
        for (const y of [0.32, 1.7, 3.32]) {
          assert.equal(face(z + sign * (width / 2 - 0.06), y), Infinity)
          assert.ok(face(z + sign * (width / 2 + 0.16), y) < 5)
        }
        assert.ok(fitsGarage(x, z + sign * offset, Math.PI / 2, 0))
        assert.equal(floorAt(x, z + sign * (width / 2 + 0.16), 0), null)
      }
      assert.equal(face(z, 2), Infinity)
      assert.ok(face(z, 4.2) < 4)
      assert.equal(distance(base, [x - dx * 4, 4.2, z], [dx, 0, 0], 6), Infinity)
    }
    for (const [x, z, dx] of [
      [1048, 127, 1],
      [1161, 143.1, -1],
    ]) {
      const ray = (y) => distance(roof, [x - dx * 4, y, z], [dx, 0, 0])
      assert.ok(ray(8.88) + 0.6 < ray(8))
    }
  })

  await t.test('Both inclined approaches and the sweep to the signed exit clear the car', () => {
    const drive = (x, z, y, a) => {
      const next = floorAt(x, z, y)
      return next !== null && fitsGarage(x, z, a, next) ? next : null
    }
    for (const r of g.ramps) {
      const points = [
        [r.x - r.dx * 5, r.z],
        [r.end + r.dx * 3, r.z],
      ]
      for (const mode of ['drive', 'walk']) {
        const walk = walkingMap(new Group()).floor
        assert.equal(trace({ mode, points }, walk, drive), null)
        assert.equal(trace({ mode, points: points.toReversed(), y: deckRise }, walk, drive), null)
      }
    }
    const bend = Array.from({ length: 9 }, (_, i) => {
      const a = (i * Math.PI) / 16
      return [1106 - 5 * Math.cos(a), 142.5 + 5 * Math.sin(a)]
    })
    assert.equal(
      trace({ mode: 'drive', points: [[1101, 114], ...bend, [1161, 147.5], [1176, 149]] }, null, drive),
      null,
    )
    assert.equal(openGarageBay(g, g)?.target, true)
    assert.equal(openGarageBay(g, { ...g, y: 0 }), null)
  })

  await t.test('Eye-height camera follows the covered walk and both returns only', () => {
    const walk = walkingMap(new Group())
    for (const z of [194.34, 194.85, 195.36]) {
      const points = [
        [g.left, z],
        [g.right, z],
      ]
      for (const path of [points, points.toReversed()])
        assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null)
      for (let x = g.left + 0.25; x < g.right; x += 0.5) {
        assert.ok(walkCamera(x, z))
        near(height(x, z), 5.14)
        near(1 - distance(base, [x, 1, z], down), 0.09)
      }
      assert.equal(distance(roof, [1047, 1.72, z], [1, 0, 0], 115), Infinity)
    }
    for (const [a, b] of [
      [137, 1046],
      [153, 1163],
    ]) {
      for (const z of [a + 0.05, 167, 190.95]) {
        assert.ok(walkCamera(b, z))
        near(height(b, z), 5.14)
      }
      assert.ok(!walkCamera(b, a - 0.05))
      assert.ok(!walkCamera(b, 191.05))
    }
    for (const [x, z] of [
      [1044.86, 144],
      [1164.14, 174],
      [1157, 196.01],
      [1102, 190.99],
      [1102, 99],
      [1151, 152],
    ])
      assert.ok(!walkCamera(x, z))
  })

  await t.test('Covered public walk between the southwest corner, lobby and fixed bridge', () => {
    const walk = walkingMap(new Group())
    for (const x of [1055, 1077, 1102, 1124, 1146, 1157]) {
      near(height(x, 194), 5.14)
      near(1 - distance(base, [x, 1, 194], down), 0.09)
      assert.equal(walk.floor(x, 191.64, 0), 0)
      assert.equal(walk.floor(x, 191, 0), null)
      near(distance(roof, [x, 1.65, 195], [0, 0, -1]), 3.885)
    }
    for (const x of [1046.9, 1162.4]) near(height(x, 169), 5.14)
    for (const points of [
      [
        [1046, 193],
        [1163, 193],
      ],
      [
        [1157, 226],
        [1157, 191.64],
      ],
      [
        [1102, 210],
        [1102, 191.64],
      ],
    ]) {
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null)
      assert.equal(trace({ mode: 'walk', points: points.toReversed() }, walk.floor), null)
    }
    near(distance(roof, [1157, 8.5, 196], [0, 0, -1]), 4.125)
  })
})
