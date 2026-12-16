import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { walkingMap } from '../src/walking.js'
import { libraryWalk } from '../src/sites/CW2-CW2/plan.js'
import { trace } from '../scripts/sites/checks.mjs'

const near = (n, target, epsilon = 0.02) =>
  assert.ok(Math.abs(n - target) < epsilon, 'Measured ' + n + ', expected ' + target + ' ± ' + epsilon)

// Metres towards the library from the south elbow, positive offset towards the court.
const diagonal = (d, offset = 0) => [1109.75 + (d + offset) * Math.SQRT1_2, 559 + (offset - d) * Math.SQRT1_2]

test('CW2 sheltered diagonal and exposed walk from DM to Green Library', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, fillRect() {}, ...canvasPaths, fillText() {} }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { libraryArcade } = await import('../src/sites/CW2-CW2/model.js')
  const { deuxiemeMaison } = await import('../src/sites/002-DM/model.js')
  const { greenLibrary } = await import('../src/sites/005-GL/model.js')
  const scene = new Group(),
    cover = new Group(),
    neighbors = new Group()
  scene.add(cover, neighbors)
  libraryArcade(cover, libraryWalk)
  deuxiemeMaison(neighbors, () => {})
  greenLibrary(neighbors, () => {})
  batch(cover)
  batch(neighbors)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const hit = ([x, z], y, dir) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(...dir).normalize(), 0, 10).intersectObject(
      cover,
      true,
    )[0]?.distance ?? Infinity
  const top = (point) => 7 - hit(point, 7, [0, -1, 0])
  const up = (point) => 1 + hit(point, 1, [0, 1, 0])
  function cross(...points) {
    for (const route of [points, points.slice().reverse()]) {
      const blocked = trace({ mode: 'walk', points: route }, walk.floor)
      assert.equal(blocked, null, 'Blocked at ' + blocked + ' on ' + JSON.stringify(route))
    }
  }
  await t.test(
    'Low roof and paving run through both elbows, with the northwest path left in daylight',
    () => {
      for (const point of [
        [1109.75, 561.67],
        [1109.75, 559],
        diagonal(22),
        [1140.85, 527.9],
        [1148.92, 527.9],
      ]) {
        near(top(point), 2.94)
        const surface = 1 - hit(point, 1, [0, -1, 0])
        near(surface, 0.055)
        assert.ok(up(point) - surface > 2.33)
      }
      for (const s of [-1, 1]) {
        near(top(diagonal(22, 1.71 * s)), 2.94)
        near(up(diagonal(22, 1.59 * s)), 2.38)
        assert.equal(up(diagonal(22, 1.76 * s)), Infinity)
      }
      assert.equal(up([1122, 542]), Infinity)
    },
  )
  await t.test('Twelve pairs of piers block shoulders and leave the gaps between bays open', () => {
    for (let i = 0; i < 12; i++) {
      const d = 2.13 + i * 3.6
      near(up(diagonal(d)), 2.41)
      for (const s of [-1, 1]) {
        near(hit(diagonal(d), 1, [s, 0, s]), 1.325)
        assert.equal(walk.floor(...diagonal(d, s * 1.45)), null)
      }
      if (i < 11) {
        near(up(diagonal(d + 1.8)), 2.65)
        cross(diagonal(d + 1.8, -1.85), diagonal(d + 1.8, 1.85))
      }
    }
    for (const x of [1108.25, 1111.25]) assert.equal(walk.floor(x, 560.4), null)
    for (const x of [1143.61, 1148.4]) for (const z of [526.4, 529.4]) assert.equal(walk.floor(x, z), null)
    assert.equal(walk.floor(1140.3, 526.4), null)
    cross([1140.3, 527.9], [1140.3, 529.4], [1142, 531])
  })
  await t.test('Both paths clear the DM bench, the GL return, parking exit and east mall connection', () => {
    assert.equal(walk.floor(1103.5, 565.58), null)
    cross([1096.2, 566], [1096.2, 564], [1109.75, 564], ...libraryWalk, [1151, 527.9], [1151, 550])
    cross(
      [1104.65, 564],
      [1104.65, 559.55],
      [1106, 558],
      [1112, 551.8],
      [1132, 530.8],
      [1136, 527],
      [1151, 527],
    )
    for (const k of [-0.46, 0.46])
      cross(
        [1109.75 + k, 563],
        [1109.75 + k, 559 + 0.414 * k],
        [1140.85 + 0.414 * k, 527.9 + k],
        [1151, 527.9 + k],
      )
    cross(
      [1123.5, 479.28],
      [1125.7, 479.28],
      [1125.7, 509.6],
      [1136.2, 509.6],
      [1136.2, 523.9],
      [1138, 527],
      [1142.2, 527.9],
    )
    cross([1151, 527.9], [1151, 509.6], [1172, 509.6], [1172, 501.4])
    cross([1151, 509.6], [1193.5, 509.6], [1193.5, 526.6], [1193, 533], [1203, 543.5])
  })
  await t.test('The follow camera retracts before crossing either mitred corner', () => {
    const [mx, mz] = diagonal(22)
    const mid = { x: mx, z: mz, y: 0 }
    const along = (3 * Math.PI) / 4
    assert.ok(walk.cameraDistance(mid, along, 8, 5.6) <= 2.15)
    assert.ok(walk.cameraDistance(mid, along, 5.65, 2.55) > 2.15)
    // With the crossheads missing, the high camera can slip between two
    // square beam ends on the court side. Include those glancing angles.
    for (const [x, z] of [diagonal(1.32, 0.65), diagonal(1.76), diagonal(22), diagonal(42.52, 0.65)]) {
      for (const [distance, height] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        for (let i = 0; i < 128; i++) {
          const yaw = (i * Math.PI) / 64
          const clear = walk.cameraDistance({ x, z, y: 0 }, yaw, distance, height)
          if (clear <= 2.15) continue // Eye level under the cover.
          const slope = (height - 1.3) / distance
          const obstacle = hit([x, z], 1.3, [-Math.sin(yaw), slope, -Math.cos(yaw)])
          assert.ok(obstacle > clear * Math.hypot(1, slope) + 0.08, 'Clipping at ' + [x, z, yaw])
        }
      }
    }
  })
})
