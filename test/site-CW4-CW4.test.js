import { canvasPaths } from './textures.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { nearby } from '../src/route.js'
import { grahamWalk } from '../src/sites/CW4-CW4/plan.js'
import { walkingMap } from '../src/walking.js'

// Measure the built surface along the public aerial bearing, independently
// of the path array. Positive offsets face the south library lawn.
function station(along, across = 0) {
  return [1194.78 + (along - across) * Math.SQRT1_2, 539.04 + (along + across) * Math.SQRT1_2]
}

async function buildArcade(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { grahamArcade } = await import('../src/sites/CW4-CW4/model.js')
  const arcade = new Group()
  grahamArcade(arcade, grahamWalk)
  batch(arcade)
  arcade.updateMatrixWorld(true)
  const hit = ([x, z], y, dy) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(0, dy, 0)).intersectObject(arcade)[0]?.point.y
  return { arcade, hit, walk: walkingMap(arcade) }
}

function crossing(map, points) {
  for (const path of [points, points.toReversed()]) {
    assert.equal(trace({ mode: 'walk', points: path }, map.floor), null)
  }
}

test('CW4 cuts back to the GL wall, finishing square under the GC gallery', async (t) => {
  const { arcade, hit, walk } = await buildArcade(t)
  for (const v of [-1.8, 0, 1.8]) {
    assert.equal(hit(station(v - 0.25, v), 5, -1), undefined)
    for (const u of [v + 0.35, 9, 21.95]) {
      assert.ok(Math.abs(hit(station(u, v), 5, -1) - 2.68) < 0.08)
    }
    assert.equal(hit(station(22.15, v), 5, -1), undefined)
  }
  for (const side of [-1, 1]) {
    assert.ok(hit(station(10, side * 2), 5, -1) > 2.6)
    assert.equal(hit(station(10, side * 2.17), 5, -1), undefined)
    for (const u of [5.85, 11.48, 16.73, 21.78]) {
      const pier = station(u, side * 1.58)
      assert.equal(walk.floor(...pier), null)
      const [x, z] = station(u)
      const ray = new Raycaster(new Vector3(x, 1.3, z), new Vector3(-side, 0, side).normalize())
      const face = ray.intersectObject(arcade)[0]
      assert.ok(Math.abs(face.distance - 1.445) < 0.015)
    }
  }
  for (const u of [3.5, 8.6, 14.1, 19.2]) crossing(walk, [station(u, -2.5), station(u, 2.5)])
})

test('Both shoulders stay paved and covered, including through the camera transition at GL', async (t) => {
  const { arcade, hit, walk } = await buildArcade(t)
  for (const v of [-0.86, 0, 0.86]) {
    crossing(walk, [station(1.1, v), station(22, v)])
    for (let i = 0; i <= 104; i++) {
      const u = 1.1 + i * 0.2
      const p = station(u, v)
      assert.ok(Math.abs(hit(p, 1, -1) - 0.05) < 0.01)
      const overhead = hit(p, 1, 1)
      assert.ok(overhead > 2.3 && overhead < 2.6)
    }
    for (const direction of [-1, 1]) {
      const angle = direction > 0 ? Math.PI / 4 : (-3 * Math.PI) / 4
      for (const blend of [0, 0.5, 1]) {
        const dist = 8 - blend * 2.35,
          height = 5.6 - blend * 3.05
        for (let i = -10; i <= 124; i++) {
          const [x, z] = station(i * 0.2, v)
          const d = walk.cameraDistance({ x, y: 0, z }, angle, dist, height)
          if (i > 40 && i < 90) {
            if (!blend) assert.ok(d <= 2.15)
            if (blend === 1) assert.ok(d > 2.15 && d < dist)
          }
          if (d <= 2.15) continue // game switches to eye level
          const sight = new Vector3(-Math.sin(angle), (height - 1.3) / dist, -Math.cos(angle))
          const range = d * sight.length()
          const ray = new Raycaster(new Vector3(x, 1.3, z), sight.normalize(), 0, range)
          assert.equal(ray.intersectObject(arcade).length, 0, 'camera through roof at ' + [x, z])
        }
      }
    }
  }
})

test('Walk from west parking past the mall bench to GC and cross the last bay from the green', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        ...canvasPaths,
        fillText() {},
        fillRect() {},
        putImageData() {},
        createImageData: () => ({ data: new Uint8Array(256 * 256 * 4) }),
        createRadialGradient: () => ({ addColorStop() {} }),
      }),
    }),
  }
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  const { greenLibrary } = await import('../src/sites/005-GL/model.js')
  const { grahamCenter } = await import('../src/sites/003-GC/model.js')
  const { grahamArcade } = await import('../src/sites/CW4-CW4/model.js')
  const { garden } = await import('../src/landscape.js')
  const scene = new Group(),
    shell = new Group(),
    plants = garden()
  scene.add(shell)
  greenLibrary(shell, plants.plant)
  grahamCenter(shell, plants.plant)
  grahamArcade(shell, grahamWalk)
  const foliage = plants.install(scene)
  batch(shell)
  scene.updateMatrixWorld(true)
  const map = walkingMap(shell, foliage)
  const driver = map.exit(nearby(1121.53, 479.28, true, 0.1))
  crossing(map, [
    [driver.x, driver.z],
    [1125.7, driver.z],
    [1125.7, 509.6],
    [1193, 509.6],
    ...grahamWalk,
    [1214.5, 555.5],
  ])
  crossing(map, [
    [1193, 558.7],
    [1200.5, 559.45],
    [1207.5, 552.1],
    [1214, 545.9],
    [1226.5, 533.4],
  ])
  crossing(map, [
    [1193.5, 509.6],
    [1193.5, 526.6],
    [1193, 533],
    [1198, 538.2],
    [1203, 543.5],
    [1213, 554],
    [1214.5, 555.5],
  ])
  assert.equal(map.floor(1190.2, 516.94), null)
  assert.equal(map.floor(1215.4, 556.25), null)
})
