import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
import { bank, hall, yard, fanRows } from '../src/sites/004A-CU1/plan.js'

test('CU1 cooling bank, service bay and parking approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { centralUtilities } = await import('../src/sites/004A-CU1/model.js')
  const root = new Group()
  centralUtilities(root, () => {})
  batch(root)
  root.updateMatrixWorld()
  const map = walkingMap(root, new Group())
  function top(x, z) {
    const ray = new Raycaster(new Vector3(x, 20, z), new Vector3(0, -1, 0))
    return 20 - ray.intersectObject(root)[0].distance
  }
  assert.equal(fanRows.length, 4)
  for (const z of fanRows)
    for (const d of [-3.8, 0, 3.8]) {
      assert.ok(Math.abs(top(1027.96, z + d) - 9.175) < 0.05)
      assert.ok(top(1042, z + d) > 10)
    }
  assert.ok(top(1041, 437) < 3.1)
  assert.ok(top(1054, 379) < 6)
  for (const ring of [bank, hall, yard]) for (const [x, z] of ring) assert.equal(onStreet(x, z), false)
  for (const [x, z] of [
    [1029, 408],
    [1042, 382],
    [1055, 379],
    [1045, 439],
  ])
    assert.equal(map.floor(x, z), null)
  for (const path of [
    [
      [1050.62, 417.5],
      [1050.62, 384.36],
      [1057.72, 384.36],
      [1057.72, 373.5],
    ],
    [
      [1023.52, 412],
      [1023.52, 370],
    ],
    [
      [1032, 446.3],
      [1049, 446.3],
    ],
  ])
    for (const points of [path, path.toReversed()])
      assert.deepEqual(trace({ mode: 'walk', points }, map.floor), null)
})
