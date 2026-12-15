import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { observatory, terraceHeight, forecourt, ramp, view } from '../src/sites/038-ASTRO/plan.js'

test('Stocker stair and ramp meet the same raised landing without a cliff on either route', () => {
  const { x } = observatory
  const { rise, lip, tread } = forecourt
  assert.equal(terraceHeight(x, 418.5), rise)
  assert.equal(terraceHeight(x + 2, lip + 0.03), 0)
  for (let i = 0; i <= 3; i++) assert.equal(terraceHeight(x, lip + (i + 0.5) * tread), ((3 - i) * rise) / 4)
  for (const d of [-0.44, 0, 0.44]) {
    for (let i = 0; i <= 16; i++) {
      const u = ramp.start + (i * (ramp.end - ramp.start)) / 16
      assert.ok(Math.abs(terraceHeight(u, ramp.z + d) - (rise * i) / 16) < 1e-6)
    }
  }
  assert.ok(view[2] > lip && view[5] < lip)
})

test('Stocker has an open observing slot, separate door recess, west blade and clear north crossing', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const prev = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {} }) }) }
  t.after(() => {
    if (prev === undefined) delete globalThis.document
    else globalThis.document = prev
  })
  const { stocker } = await import('../src/sites/038-ASTRO/model.js')
  const scene = new Group()
  stocker(scene, () => {})
  scene.updateMatrixWorld(true)
  function depth(x, y, z, dx, dy, dz) {
    return (
      new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz)).intersectObject(scene, true)[0]
        ?.distance ?? Infinity
    )
  }
  const { x, z } = observatory
  const south = (u, y) => depth(u, y, 424, 0, 0, -1)
  assert.ok(south(x, 1.9) - south(x + 1.34, 1.9) > 0.19)
  assert.ok(south(x, 11) - south(x + 0.3, 11) > 0.06)
  assert.ok(south(x, 19.4) > south(x + 1.22, 19.4) + 0.04)
  assert.ok(depth(x - 1.7, 25, z, 0, -1, 0) < 4)
  assert.ok(depth(1298.52, 23, 405, 0, -1, 0) < 9)
  const clearance = depth(x, 0.12, 394.68, 0, 1, 0)
  assert.ok(clearance > 3 && clearance < 3.4)
  const surface = (u, v) => 10 - depth(u, 10, v, 0, -1, 0)
  for (const [u, v] of [
    [1306.26, 420.7],
    [1306.26, 422.69],
    [1297.05, 421.19],
    [1300.4, 421.19],
  ])
    assert.ok(Math.abs(surface(u, v) - terraceHeight(u, v)) < 0.012)
})
