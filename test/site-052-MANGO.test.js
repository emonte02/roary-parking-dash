import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
import edges from '../src/sites/052-MANGO/edges.json' with { type: 'json' }
import { canopyMouth, eastWalk, MANGO } from '../src/sites/052-MANGO/plan.js'
import { groundPlans } from '../src/core-plans.js'

test('The east walk reaches both CBC and the south end of the covered link', () => {
  assert.equal(groundPlans.MANGO, MANGO)
  for (const [id, [x, z], width] of [
    ['cbc-mango', eastWalk.at(-1), 4],
    ['mango-cw8', canopyMouth, 2.79],
  ]) {
    const edge = edges.find((e) => e.id === id)
    assert.deepEqual(edge.point, [x, 0, z])
    assert.equal(edge.width, width)
  }
})
test('Retail remains walkable under the office wings and stops at the recessed doors', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { mango } = await import('../src/sites/052-MANGO/model.js')
  const root = new Group()
  mango(root, () => {})
  batch(root)
  root.updateMatrixWorld(true)
  const map = walkingMap(root, new Group())
  for (const path of [
    [[835, 476.6], [892.5, 476.6], [894.58, 476.6], canopyMouth],
    [
      [894.58, 470.5],
      [894.58, 476.62],
      [901, 476.62],
    ],
    [
      [883.55, 481],
      [840.6, 481],
    ],
    [
      [858.92, 481],
      [858.92, 475.08],
    ],
    eastWalk,
  ])
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, map.floor), null)
  assert.equal(map.floor(858.92, 474, 0), null)
  assert.equal(map.floor(880, 474.49, 0), null)
  for (const [x, z, height] of [
    [856, 459, 30.42],
    [840, 454, 25.63],
    [895, 445.72, 0],
    [877, 476.4, 25.63],
  ]) {
    const beam = new Raycaster(new Vector3(x, 38, z), new Vector3(0, -1, 0))
    const hit = beam.intersectObject(root)[0]
    assert.ok(Math.abs((hit?.point.y ?? 0) - height) < 0.11)
  }
})
