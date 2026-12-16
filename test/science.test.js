import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { healthBridge, obscuresPlayer } from '../src/passages.js'

test('AHC4 bridge joins the AHC3 gallery on both shoulders with room below', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        ...canvasPaths,
        fillText() {},
        fillRect() {},
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
      }),
    }),
  }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
  const { healthCenters } = await import('../src/health.js')
  const { passages } = await import('../src/architecture.js')
  const scene = new Group()
  const buildings = new Group()
  scene.add(buildings)
  healthCenters(buildings, () => {})
  batch(buildings)
  passages(new Group(), scene)
  scene.updateMatrixWorld(true)
  const axis = (s, offset, y) =>
    new Vector3(1366 + (s + offset) * Math.SQRT1_2, y, 263 + (s - offset) * Math.SQRT1_2)
  const up = new Vector3(0, 1, 0)
  const along = new Vector3(Math.SQRT1_2, 0, Math.SQRT1_2)
  for (const offset of [-1.6, 0, 1.6]) {
    let prev = 5.245
    for (let i = 50; i <= 355; i++) {
      const sample = axis(i / 10, offset, 3)
      const hit = new Raycaster(sample, up, 0, 3).intersectObject(scene, true)[0]
      const height = hit?.point.y
      assert.ok(
        height > 4.3 && Math.abs(height - prev) < 0.07,
        `Slab at ${i / 10}m, ${offset}m offset: ${height}`,
      )
      prev = height
    }
    assert.ok(Math.abs(prev - 4.31) < 0.02)
    const opening = new Raycaster(axis(5, offset, 6.8), along, 0, 30).intersectObject(scene, true)
    assert.equal(opening[0]?.distance, undefined, 'unobstructed gallery entrance')
  }
  assert.equal(obscuresPlayer(healthBridge, axis(31, 0, 4.7), axis(29, 0, 0)), true)
  assert.equal(obscuresPlayer(healthBridge, axis(31, 0, 2.6), axis(29, 0, 0)), false)
})
