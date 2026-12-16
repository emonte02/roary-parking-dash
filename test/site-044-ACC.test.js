import { canvasPaths } from './textures.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Matrix4, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { garageAt, garageBays, floorAt, fitsGarage } from '../src/garages.js'
import { onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { ACC, island, link, stair, view } from '../src/sites/044-ACC/plan.js'
import edges from '../src/sites/044-ACC/edges.json' with { type: 'json' }

test('Ambulatory Care Center and Market Station arrival', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        ...canvasPaths,
        fillText() {},
        fillRect() {},
        beginPath() {},
        arc() {},
        fill() {},
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
        createLinearGradient: () => ({ addColorStop() {} }),
      }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { clinic } = await import('../src/sites/044-ACC/model.js')
  const { garden } = await import('../src/landscape.js')
  const root = new Group(),
    plants = garden(),
    scene = new Group()
  scene.add(root)
  clinic(root, plants.surveyed)
  const foliage = plants.install(scene)
  batch(root)
  scene.updateMatrixWorld(true)
  const { floor, cameraDistance } = walkingMap(root, foliage)
  const ray = (x, y, z, dx, dy, dz) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz)).intersectObject(root, true)[0]?.point
  function clear(points, y = 0) {
    for (const path of [points, points.toReversed()])
      assert.deepEqual(trace({ mode: 'walk', points: path, y }, floor), null)
  }

  await t.test('North overhang, west wall and curved east stair have separate ground solids', () => {
    assert.equal(groundPlans.ACC, ACC)
    assert.equal(coreViews.ACC, view)
    assert.equal(floor(stair.x, stair.z), null)
    assert.equal(floor(1376, 70), null)
    assert.equal(floor(1373.36, 72), 0)
    assert.ok(Math.abs(ray(1360, 3.45, 72, 1, 0, 0).x - 1374.5) < 0.6)
    assert.ok(Math.abs(ray(1360, 4, 72, 1, 0, 0).x - 1373.25) < 0.06)
    assert.ok(Math.abs(ray(1448, 5, stair.z, -1, 0, 0).x - stair.x - stair.radius) < 0.06)
    assert.ok(Math.abs(ray(1433, 30, 92.2, 0, -1, 0).y - 11.7) < 0.2)
    for (const [x, z, y] of [
      [1390, 78, 10.51],
      [1432, 85, 10.21],
      [1379, 95, 14.02],
    ])
      assert.ok(Math.abs(ray(x, 30, z, 0, -1, 0).y - y) < 0.12)
  })
  await t.test('Recessed doors are reachable from the crossing and the sheltered passage', () => {
    clear([
      [1462.1, 110],
      [1462.1, 97],
      [1438, 97],
      [1435.65, 89],
      [1435.65, 85],
      [1431.34, 85],
    ])
    clear([
      [1439, 85],
      [1431.34, 85],
    ])
    assert.ok(Math.abs(ray(1432.4, 1.45, 78.5, 0, 1, 0).y - 3.9) < 0.1)
    assert.equal(floor(1430.45, 85), null)
    assert.equal(cameraDistance({ x: 1432.4, z: 85, y: 0 }, -Math.PI / 2, 4, 2.6), 4)
  })
  await t.test('The clinic link reaches L2 without lifting people below it', () => {
    const { x, y, z, width } = link
    assert.deepEqual(edges[0].point, [x, y, z])
    const g = garageAt(x, z)
    assert.equal(g.name, 'PG5')
    assert.equal(g.y, y)
    assert.equal(edges[0].width, width)
    for (const offset of [-0.92, 0, 0.92]) {
      clear([
        [x + offset, 103],
        [x + offset, 78.7],
      ])
      clear(
        [
          [x + offset, 98.6],
          [x + offset, 116],
        ],
        y,
      )
      assert.ok(Math.abs(ray(x + offset, 1, 101, 0, 1, 0).y - 3.9) < 0.05)
      assert.ok(Math.abs(ray(x + offset, 5, 104.95, 0, -1, 0).y - y) < 0.05)
    }
    assert.equal(floor(x + 1.2, 101, y), null)
    assert.equal(floor(x, 97.5, y), null)
    assert.equal(floor(x, z, 0), null)
    assert.ok(!garageBays(g).some((b) => b.z < 116 && Math.abs(x - b.x) < b.rx + width / 2))
  })
  await t.test('The drop-off is a drivable circuit with a solid tree island', () => {
    const { x, z, radius } = island
    // Measure the actual installed tree, including the extra canopy height
    // used by the mobile renderer. A vertical ray misses a flat sprite.
    const tree = new Matrix4()
    const heights = []
    for (const mesh of foliage.children) {
      if (!mesh.userData.trunk) continue
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, tree)
        const e = tree.elements
        if (Math.hypot(e[12] - x, e[14] - z) > 0.2) continue
        assert.ok(Math.abs(e[13] - e[5] / 2) < 0.1)
        heights.push(e[13] + e[5] / 2)
      }
    }
    assert.equal(heights.length, 1)
    assert.ok(heights[0] > 5 && heights[0] < 8)
    assert.equal(floor(x, z), null)
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      const at = (r) => [x + Math.sin(a) * r, z + Math.cos(a) * r]
      assert.ok(!onStreet(...at(radius - 0.42)))
      assert.ok(onStreet(...at(radius + 0.42)))
      for (const s of [-1, 1])
        for (const d of [-2.2, 0, 2.2]) {
          const [u, v] = at(7.75 + s * 1.16)
          assert.equal(floorAt(u + d * Math.cos(a), v - d * Math.sin(a)), 0)
        }
    }
    const g = garageAt(1400, 110)
    for (const gate of g.gates)
      for (let i = -3; i < 3; i += 0.15) assert.ok(fitsGarage(gate.x + i, gate.z, Math.PI / 2, 0))
  })
})
