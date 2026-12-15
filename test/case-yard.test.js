import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Texture, TextureLoader } from 'three'
import { walkingMap } from '../src/walking.js'
import { groundPlans } from '../src/core-plans.js'
import { caseFloor } from '../src/sites/008-CASE/plan.js'

test('All three CASE stores have separate solids and reachable north thresholds', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillText() {}, fillRect() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { caseYard } = await import('../src/yard.js')
  const { computing } = await import('../src/sites/008-CASE/model.js')
  const { batch } = await import('../src/art.js')
  const scene = new Group()
  computing(scene, () => {})
  caseYard(scene, () => {})
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  let edge = 0
  for (const k of ['8A', '8B', '8C']) {
    const [[[x, z], , [u, v]]] = groundPlans[k]
    assert.ok(x > edge)
    edge = u
    assert.ok(Math.abs((u - x) * (v - z) - 13.2) < 0.2)
    const center = (x + u) / 2
    assert.equal(walk.floor(center, (z + v) / 2), null)
    for (let i = 247.6; i < z - 0.8; i += 0.15) assert.equal(walk.floor(center, i), 0)
  }
  for (let x = 1129.32; x < 1142.7; x += 0.15)
    for (const z of [250.19, 257.63]) {
      assert.equal(caseFloor(x, z, 0, 0.4), undefined)
      assert.equal(walk.floor(x, z), 0)
    }
})
