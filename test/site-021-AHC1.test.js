import { canvasPaths } from './textures.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { trace } from '../scripts/sites/checks.mjs'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt } from '../src/garages.js'
import { nearby, clearForProp } from '../src/route.js'
import { AHC1, view, wing } from '../src/sites/021-AHC1/plan.js'
import edges from '../src/sites/021-AHC1/edges.json' with { type: 'json' }
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function near(value, target, tolerance = 0.035) {
  assert.ok(Math.abs(value - target) < tolerance, value + ' expected near ' + target)
}

test('AHC1 from the lot, bridge and loop road', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        fillRect() {},
        ...canvasPaths,
        fillText() {},
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData() {},
      }),
    }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { ahc1 } = await import('../src/sites/021-AHC1/model.js')
  const { garden } = await import('../src/landscape.js')
  const root = new Group(),
    gardenRoot = new Group(),
    trees = garden()
  const palms = []
  ahc1(root, (kind, x, z, h) => {
    if (kind === 0) {
      assert.ok(clearForProp(x, z, 2.6))
      if (x > 1457) palms.push([x, z])
    }
    trees.plant(kind, x, z, h)
  })
  batch(root)
  trees.install(gardenRoot)
  root.updateMatrixWorld(true)
  gardenRoot.updateMatrixWorld(true)
  const walk = walkingMap(root, gardenRoot)
  const ray = (from, dir, range = 50) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, range).intersectObject(
      root,
      true,
    )[0]?.distance ?? Infinity
  const top = (x, z) => 32 - ray([x, 32, z], [0, -1, 0])
  const paving = (x, z) => near(1 - ray([x, 1, z], [0, -1, 0]), 0.044, 0.015)
  function both(...path) {
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null, JSON.stringify(points))
  }

  await t.test('the lifted return accepts the full width of the third-floor bridge', () => {
    assert.equal(groundPlans.AHC1, AHC1)
    assert.equal(AHC1.length, 2)
    for (const ring of AHC1) for (const p of ring) assert.equal(onStreet(...p), false)
    near(top(1392, 429), 18.19)
    for (const x of [1399, 1417, 1439]) near(top(x, 433), 21.925)
    near(top(1442, 430), 18.17)
    near(top(1454, 452), 18.17)
    near(top(1446.4, 436.25), 23.885)
    // The integration span ends at z422. Sample both shoulders and
    // the centre against the actual solid at the deck and head.
    for (const x of [1448.36, 1450.35, 1452.34]) {
      for (const y of [9.1, 13.1]) near(ray([x, y, 418], [0, 0, 1]), 2.48, 0.18)
      near(1 + ray([x, 1, 421], [0, 1, 0]), 4.42)
    }
    for (const z of [426, 433, 440]) near(1 + ray([1447.68, 1, z], [0, 1, 0]), 4.42)
  })

  await t.test('each upper window is behind its jamb on both main walls and both street bearings', () => {
    for (const y of [6.8, 11.1, 15.4]) {
      for (const [z, dz] of [
        [450, -1],
        [419, 1],
      ]) {
        for (let i = -3; i <= 3; i++) {
          const x = 1414.94 + 6.46 * i
          const pane = ray([x + 0.5, y, z], [0, 0, dz])
          near(pane - ray([x + 2.59, y, z], [0, 0, dz]), 0.137)
        }
      }
    }
    for (const [i, offsets] of [
      [1, [1.83, 5.11, 8.38, 11.27]],
      [2, [2.82, 6.4, 9.79, 13.11, 16.45, 19.77]],
    ]) {
      const [x, z] = wing[i]
      const a = Math.atan2(wing[i + 1][1] - z, wing[i + 1][0] - x)
      const dx = Math.cos(a),
        dz = Math.sin(a)
      const depth = (u) => ray([x + dx * u + dz, 11, z + dz * u - dx], [-dz, 0, dx])
      for (const u of offsets) near(depth(u + 0.26) - depth(u - 1.17), 0.137)
    }
  })

  await t.test('paved seam and pier clearances through the arcade and angled passage', () => {
    const [edge] = edges
    assert.equal(edge.id, 'ahc1-ahc2')
    assert.deepEqual(edge.point, [1444, 0, 410.5])
    assert.equal(edge.heading, 0)
    assert.equal(edge.width, 8)
    assert.equal(edge.kind, 'sidewalk')
    assert.equal(edge.owner, '021-AHC1')
    for (const x of [1440.02, 1444, 1447.98]) {
      paving(x, 410.51)
      both([x, 408], [x, 419])
    }
    for (const x of [1447.61, 1447.95]) {
      both([x, 412], [x, 446], [1448.1, 457.85], [1448.1, 465.8])
      for (const z of [411, 420, 425, 434, 445, 451, 457.8]) paving(x, z)
      for (const y of [1.75, 2.6]) assert.equal(ray([x, y, 412], [0, 0, 1], 34), Infinity)
    }
    for (const z of [423.33, 424.7, 426.04]) paving(1377.01, z)
    for (const x of [1383.21, 1385.99]) paving(x, 455.99)
    both([1376, 424.7], [1384.6, 423.1], [1444.65, 423.1], [1444.65, 423.55])
    both([1387.55, 472.09], [1387.55, 469], [1384.6, 464], [1384.6, 423])
    for (const z of [425, 434, 447, 455.99]) paving(1384.6, z)
    for (const x of [1445.52, 1450.98]) paving(x, 457.89)
    assert.equal(walk.floor(1383.1, 428.5), null)
    assert.equal(walk.floor(1402.48, 422.02), null)
    assert.equal(palms.length, 4)
    for (const p of palms) assert.equal(walk.floor(...p), null)
    both([1464, 457.6], [1467.5, 442], [1468.65, 432.4], [1470.7, 425.4], [1469.2, 414], [1444, 414])
  })

  await t.test('the player can reach the handles but cannot pass through closed doors', () => {
    for (const [x, z, dx, dz] of [
      [1444, 443.28, 0, 1],
      [1444.65, 424.42, 0, -1],
      [1394.5, 424.24, 0, -1],
      [1414.94, 448.22, 0, 1],
      [1421.96, 448.22, 0, 1],
      [1386.9, 434.9, -1, 0],
      [1386.9, 438.8, -1, 0],
      [1386.9, 443.45, -1, 0],
      [1451.53, 425, -1, 0],
      [1450.15, 438.08, -1, 0],
    ]) {
      const u = x + dx * 0.86,
        v = z + dz * 0.86
      assert.equal(walk.floor(u, v), 0, [x, z].join())
      assert.equal(walk.floor(x, z), null)
      near(ray([u, 1.38, v], [-dx, 0, -dz]), 0.71, 0.1)
      paving(u, v)
    }
    both([1444, 444.2], [1444, 445], [1448.1, 447], [1448.1, 457.85])
    both([1422, 449.45], [1422, 450.7], [1415, 450.7], [1415, 449.45])
    both([1447.68, 425], [1450.25, 425])
    const [, name, u, v] = labels.find(([code]) => code === 'AHC1')
    assert.equal(coreViews.AHC1, view)
    const start = walk.landing(...point([u, v]), undefined, name)
    assert.equal(walk.cameraDistance(start, start.angle, 4, 2.6), 4)
    assert.equal(landingAt(...point([u, v]), name).view, view)
  })

  await t.test('swept service turn, both chase cameras and parking near the west walk', () => {
    function drive(x, z, a) {
      const s = Math.sin(a),
        c = Math.cos(a)
      assert.equal(floorAt(x, z, 0), 0)
      assert.ok(fitsGarage(x, z, a, 0))
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const f of [-carLength / 2, 0, carLength / 2])
        for (const w of [-carWidth / 2, carWidth / 2])
          assert.ok(onStreet(x + f * s - w * c, z + f * c + w * s))
      for (const [dist, h] of [
        [21.06, 18.71],
        [11.81, 4.34],
        [14.04, 12.47],
        [10.37, 3.81],
      ]) {
        const d = [-dist * s, h - 1, -dist * c]
        assert.equal(ray([x, 1, z], d, Math.hypot(...d)), Infinity)
      }
    }
    for (let z = 414; z < 455.5; z += 0.2) drive(1474 + (455.5 - z) * 0.215, z, -Math.atan(0.215))
    for (let i = 0; i <= 60; i++) {
      const a = (Math.PI * i) / 120
      drive(1468 + 6 * Math.cos(a), 455.5 + 6 * Math.sin(a), -a)
      drive(1391.55 - 4 * Math.sin(a), 474 + 4 * Math.cos(a), -Math.PI / 2 - a)
    }
    for (let x = 1468; x >= 1408; x -= 0.2) drive(x, 461.5, -Math.PI / 2)
    for (let x = 1428; x > 1391.55; x -= 0.2) drive(x, 478, -Math.PI / 2)
    for (let z = 474; z > 472; z -= 0.2) drive(1387.55, z, Math.PI)
    const bay = nearby(1387.55, 472.09, true, 0.2)
    assert.ok(bay)
    assert.ok(walk.exit(bay))
  })
})
