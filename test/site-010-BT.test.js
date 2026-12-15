import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { walkingMap } from '../src/walking.js'
import { stair, tenFloor, walks, BT } from '../src/sites/010-BT/plan.js'
import { groundPlans } from '../src/core-plans.js'
import { onStreet } from '../src/streets.js'
import { trace } from '../scripts/sites/checks.mjs'

test('Building Ten keeps a separate passage beneath the upstairs entrance', () => {
  const x = 992.44
  assert.equal(tenFloor(x, 353.1, 0, 0.4), 0)
  assert.equal(tenFloor(x, 353.1, 3.45, 0.4), 3.45)
  assert.equal(tenFloor(x, 353.1, 1.66, 0.4), null)
  assert.equal(tenFloor(990, 353.1, 0, 0.4), null)
  assert.equal(tenFloor(990, 353.75, 2, 0.4), null)
  assert.equal(tenFloor(993.18, 353.1, 0, 0.4), null)
  assert.equal(groundPlans.BT, BT)
  for (const ring of walks) for (const [east, south] of ring) assert.ok(!onStreet(east, south))
})

test('The west flight matches the treads in both directions and the lower doors stay accessible', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { buildingTen } = await import('../src/sites/010-BT/model.js')
  const root = new Group()
  buildingTen(root, () => {})
  batch(root)
  root.updateMatrixWorld(true)
  const map = walkingMap(root, new Group())
  const { toe, run, z, top, steps } = stair
  for (let i = 0; i < steps; i++) {
    const x = toe + ((i + 0.5) * run) / steps
    const h = (top * (i + 1)) / steps
    const ray = new Raycaster(new Vector3(x, 5, z), new Vector3(0, -1, 0))
    assert.ok(Math.abs(5 - ray.intersectObject(root)[0].distance - h) < 0.025)
    assert.ok(Math.abs(map.floor(x, z, h) - h) <= 0.11)
  }
  const climb = [
    [976, z],
    [992.72, z],
  ]
  for (const [points, y] of [
    [climb, 0],
    [climb.toReversed(), top],
    [
      [
        [990, 355],
        [992.52, 355],
        [992.52, 351.1],
      ],
      0,
    ],
  ])
    assert.equal(trace({ mode: 'walk', points, y }, map.floor), null)
})
