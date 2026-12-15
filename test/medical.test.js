import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { medicineBridge, obscuresPlayer } from '../src/passages.js'
import { eastWalk, medicalPaths } from '../src/medical-site.js'
import { onStreet } from '../src/streets.js'
import { trace } from '../scripts/sites/checks.mjs'
import { walkingMap } from '../src/walking.js'

test('The third-floor medicine bridge carries the rooftop walk above the east approach', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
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
  const { passages } = await import('../src/architecture.js')
  const scene = new Group(),
    piers = new Group()
  scene.add(piers)
  passages(piers, scene)
  batch(piers)
  scene.updateMatrixWorld(true)
  const hit = (from, dir, far = 20) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir), 0, far).intersectObject(scene, true)[0]
  for (const x of [1448.6, 1450.35, 1452.1]) {
    const soffit = hit([x, 1, 412.45], [0, 1, 0])
    const deck = hit([x, 16, 412.45], [0, -1, 0])
    assert.ok(Math.abs(soffit.point.y - 8.88) < 0.01)
    assert.ok(Math.abs(deck.point.y - 13.325) < 0.01)
  }
  const east = new Vector3(1450.35, 0, 413)
  assert.equal(obscuresPlayer(medicineBridge, new Vector3(1450.35, 7.4, 413), east), false)
  assert.equal(obscuresPlayer(medicineBridge, new Vector3(1450.35, 12, 413), east), true)
  const walking = walkingMap(piers)
  for (const z of [405.84, 410.3, 414.76, 419.22]) assert.equal(walking.floor(1452, z), null)
  for (const path of [
    [
      [1447.68, 412],
      [1447.68, 420],
    ],
    [
      [1444, 408],
      [1444, 419],
    ],
    [
      [1444, 412.45],
      [1469.2, 412.45],
    ],
    eastWalk,
  ]) {
    for (const points of [path, path.toReversed()])
      assert.deepEqual(trace({ mode: 'walk', points }, walking.floor), null)
  }
  for (const ring of medicalPaths) for (const [x, z] of ring) assert.ok(!onStreet(x, z))
})
