import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch, group } from '../src/art.js'
import { garages, fitsGarage, floorAt, garageBays, openGarageBay } from '../src/garages.js'
import edges from '../src/sites/PG5-PG5/edges.json' with { type: 'json' }
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'

const g = garages.find(({ name }) => name === 'PG5')
const [link] = edges
const rise = 3.82
const H = 19.57

function near(actual, expected, tolerance = 0.03) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`)
}

function distance(root, from, direction, far = 40) {
  return (
    new Raycaster(new Vector3(...from), new Vector3(...direction), 0, far).intersectObject(root, true)[0]
      ?.distance ?? Infinity
  )
}

test('Market Station facade, covered walk and L2 transfer', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, ...canvasPaths, fillText() {}, fillRect() {} }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { garageFacade } = await import('../src/garage-facades.js')
  const { marketGrounds } = await import('../src/sites/PG5-PG5/model.js')
  function build(garage) {
    const scene = new Group()
    const roof = group(scene, garage.cx, rise, garage.cz)
    const grounds = group(scene)
    garageFacade(roof, garage, H, rise)
    marketGrounds(grounds, null, garage)
    batch(roof)
    batch(grounds)
    scene.updateMatrixWorld(true)
    return { scene, roof, grounds }
  }
  const { scene, roof, grounds } = build(g)
  const walk = walkingMap(grounds)
  const top = (x, z) => 36 - distance(roof, [x, 36, z], [0, -1, 0])

  await t.test('Four stepped crowns, paired lifts and five projecting stair shades', () => {
    for (const side of [-1, 1]) {
      const x = g.cx + (side * g.w) / 2
      near(top(x, g.top + 2), 28.33)
      near(top(x, g.bottom - 2), 28.33)
      const face = (z, y) => distance(roof, [x + 5 * side, y, z], [-side, 0, 0])
      for (const z of [g.bottom - 0.99, g.bottom - 3.91])
        assert.ok(face(z, 14) < face(g.bottom - 2.45, 14) - 0.18)
      for (let i = 1; i <= 5; i++) {
        const shade = (y) => distance(roof, [x - side * 7.83, y, g.bottom + 5], [0, 0, -1])
        const y = rise + (i * H) / 5
        assert.ok(shade(y) + 1.2 < shade(y - 0.55))
      }
    }
    assert.equal(top(g.cx, g.cz), -Infinity, 'leave the slab to the garage')
    near(top(g.cx, g.bottom), 24.25)
  })

  await t.test('The ramp screen stays centered while every ground opening stays clear', () => {
    for (const gate of g.gates) {
      const { x, z, width, dx } = gate
      for (const inset of [-width / 2 + 0.1, 0, width / 2 - 0.1]) {
        for (const y of [0.3, 1.5, 3.3])
          assert.equal(distance(scene, [x - 6 * dx, y, z + inset], [dx, 0, 0], 8), Infinity)
      }
      for (const s of [-1, 1]) {
        assert.ok(fitsGarage(x, z + gate.offset * s, Math.PI / 2, 0))
        assert.equal(fitsGarage(x, z + s * (width / 2 - 0.6), Math.PI / 2, 0), false)
        assert.equal(floorAt(x, z + s * (width / 2 + 0.2), 0), null)
      }
      if (gate.flow !== 'ramp') continue
      for (const i of [1, 3, 4]) {
        const ray = (offset) =>
          distance(roof, [x - 6 * dx, rise + ((i + 0.525) * H) / 5, z + offset], [dx, 0, 0])
        for (const j of [-1, 0, 1]) {
          const d = j * 3.193
          near(ray(d), 5.055)
          assert.ok(ray(d + 0.37) > ray(d) + 0.7)
        }
      }
    }
    const bay = garageBays(g).find((b) => b.target)
    assert.equal(openGarageBay(g, { x: bay.aimX, z: bay.aimZ, y: g.y }), bay)
    assert.equal(openGarageBay(g, { x: bay.aimX, z: bay.aimZ, y: 0 }), null)
  })

  await t.test('Canopy clearance, collision at piers and doors, and travel under both returns', () => {
    const z = g.bottom
    const line = [
      [g.left - 2, z + 2.1],
      [g.right + 2, z + 2.1],
    ]
    for (const points of [line, line.slice().reverse()])
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null)
    for (let i = 0; i <= 11; i++) {
      const x = g.left + (i * g.w) / 11
      assert.equal(walk.floor(x, z + 4.05), null)
      assert.ok(distance(grounds, [x, 2, z + 6], [0, 0, -1]) < 1.7)
      assert.equal(walk.floor(x, z + 2.1), 0)
      near(distance(roof, [x, 0, z + 2.1], [0, 1, 0]), 3.655)
    }
    for (const i of [0, 3, 4, 5, 6, 7, 8, 9]) {
      const x = g.left + ((i + 0.5) * g.w) / 11
      assert.equal(
        trace(
          {
            mode: 'walk',
            points: [
              [x, z + 5.1],
              [x, z + 1.05],
            ],
          },
          walk.floor,
        ),
        null,
      )
      assert.equal(walk.floor(x, z + 0.82), null)
      assert.ok(distance(roof, [x, 1.3, z + 1.1], [0, 0, -1]) < 0.6)
    }
    for (const side of [-1, 1]) {
      const x = g.cx + side * (g.w / 2 + 2)
      assert.equal(
        trace(
          {
            mode: 'walk',
            points: [
              [x, z + 2],
              [x, z - 12],
            ],
          },
          walk.floor,
        ),
        null,
      )
      assert.equal(walk.floor(x - side * 1.25, z - 3), null)
    }
  })

  await t.test('The north frame accepts the clinic bridge after the garage moves', () => {
    const [x, y, z] = link.point
    assert.deepEqual(
      [link.id, link.kind, link.heading, link.owner],
      ['acc-pg5', 'covered-walk', 0, '044-ACC'],
    )
    assert.equal(y, g.y)
    // Exercise the same opening even in the isolated checkout with the old north wall.
    const shifted = { ...g, top: z, h: g.bottom - z, cz: (z + g.bottom) / 2 }
    const face = build(shifted).roof
    const probe = (a, h) => distance(face, [a, h, z - 2], [0, 0, 1], 3)
    for (const side of [-1, 1]) {
      const edge = x + (side * link.width) / 2
      for (const h of [y + 0.08, y + 1.7, y + 2.99]) {
        assert.equal(probe(edge - side * 0.04, h), Infinity)
        assert.ok(probe(edge + side * 0.06, h) < 2)
      }
    }
    assert.ok(probe(x, y + 3.18) < 2)
    if (g.top === z) {
      for (const a of [x - 0.92, x, x + 0.92]) {
        const line = [
          [a, z - 6.4],
          [a, z + 11],
        ]
        for (const points of [line, line.slice().reverse()])
          assert.equal(trace({ mode: 'walk', points, y }, walk.floor), null)
      }
    }
  })
})
