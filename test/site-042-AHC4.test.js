import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { garages, garageBays, fitsGarage, floorAt } from '../src/garages.js'
import { bridges, bridgeDeck } from '../src/passages.js'
import { driveRoute, nearby, walkRoute } from '../src/route.js'
import { AHC4, ahc4Floor, levels, view } from '../src/sites/042-AHC4/plan.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'

function near(actual, expected, delta = 0.04) {
  assert.ok(Math.abs(actual - expected) < delta, `Expected ${expected}, got ${actual}`)
}

test('AHC4 from Market Station to the Chemistry and AHC3 links', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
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
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { ahc4 } = await import('../src/sites/042-AHC4/model.js')
  const { passages } = await import('../src/architecture.js')
  const { garden } = await import('../src/landscape.js')
  const scene = new Group(),
    local = new Group(),
    shared = new Group()
  const plants = garden(),
    palms = []
  scene.add(local, shared)
  ahc4(local, (kind, x, z, h) => {
    if (kind === 0) palms.push([x, z, h])
    plants.plant(kind, x, z, h)
  })
  passages(shared, shared)
  batch(local)
  plants.install(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const hit = (start, dir, root = local) =>
    new Raycaster(new Vector3(...start), new Vector3(...dir).normalize(), 0, 48).intersectObject(
      root,
      true,
    )[0]?.distance ?? Infinity
  const top = (x, z) => 42 - hit([x, 42, z], [0, -1, 0])
  const ground = (x, z) => 1 - hit([x, 1, z], [0, -1, 0])
  function cross(...points) {
    for (const line of [points, [...points].reverse()])
      assert.equal(trace({ points: line, mode: 'walk' }, walk.floor), null, JSON.stringify(line))
  }
  await t.test(
    'The roof steps down behind the tall enclosure. The shade turns over a recessed window.',
    () => {
      assert.equal(groundPlans.AHC4, AHC4)
      assert.equal(coreViews.AHC4, view)
      near(top(1292, 238.85), 33.29)
      for (const x of [1287, 1330, 1365]) near(top(x, 262), 22.99)
      // Cast at aperture centres, then at the web to the left.
      for (const [start, z, span, n, dir] of [
        [1284.85, 268, 99.1, 60, -1],
        [1292.39, 236, 19.38, 12, 1],
      ]) {
        for (let i = 0; i < n; i++) {
          const x = start + (i * span) / n
          const pane = hit([x + span / n / 2, 6, z], [0, 0, dir])
          const web = hit([x, 6, z], [0, 0, dir])
          assert.ok(pane - web > 0.36 && pane - web < 1.1, `missing return at ${x}`)
        }
      }
      for (let i = 0; i < 14; i++) {
        const y = 5.22 + (i * 17.34) / 14
        assert.ok(hit([1285.65, y + 0.6, 268], [0, 0, -1]) > hit([1285.65, y, 268], [0, 0, -1]) + 0.4)
      }
      const lip = hit([1326.2, 21.21, 268], [0, 0, -1])
      assert.ok(lip < 2.8, 'a projecting shade should be closer than the flat grid')
      near(hit([1321, 1, 243], [0, 1, 0]), 18.93)
    },
  )
  await t.test(
    'The three separate ground volumes leave both walks and the recessed lecture doors open',
    () => {
      for (const x of [1318.9, 1320.3]) cross([x, 226], [x, 266], [1318.7, 272], [1318.6, 295.6])
      cross([1354.4, 236], [1354.4, 266])
      cross([1388, 227], [1388, 267])
      cross([1319, 247], [1325.1, 247])
      cross([1319, 254], [1313, 254])
      cross([1319, 261], [1335, 261], [1335, 259.2])
      cross([1354.4, 260], [1355.5, 260])
      for (const [x, z] of [
        [1312, 254],
        [1326.45, 247],
        [1335, 258.1],
        [1356.5, 260],
        [1386.4, 252],
        [1324.36, 239.55],
        [1322.28, 271.76],
        [1303, 253],
      ])
        assert.equal(walk.floor(x, z), null, `open wall or prop ${x},${z}`)
      near(hit([1317, 1.7, 254], [-1, 0, 0]), 4.71)
      near(hit([1354, 1.6, 260], [1, 0, 0]), 2.17)
      assert.ok(hit([1324, 1.55, 247], [1, 0, 0]) > 1.8)
      assert.ok(walk.cameraDistance({ x: 1319, y: 0, z: 254 }, Math.PI, 4, 2.7) > 3.6)
    },
  )
  await t.test(
    'The angled stair and return gallery support ascent and descent without lifting walkers below',
    () => {
      // Exercise the site hook in the same position it will occupy in walkingMap.
      const floor = (x, z, y) => {
        const step = ahc4Floor(x, z, y, 0.4)
        return step === undefined ? walk.floor(x, z, y) : step
      }
      const climb = [
        [1313.4, 251.45],
        [1315.45, 245.55],
        [1315.45, 243.85],
        [1314.1, 240.1],
        [1314.1, 239.25],
      ]
      const path = [[1313.4, 252.6]]
      for (let i = 1; i < levels.length; i++) {
        path.push(...climb)
        if (i < levels.length - 1) path.push([1317.73, 239.25], [1317.73, 252.38], [1313.4, 252.38])
      }
      for (const [points, y] of [
        [path, 0],
        [[...path].reverse(), levels.at(-1)],
      ])
        assert.equal(trace({ mode: 'walk', points, y }, floor), null)
      near(floor(1314.1, 239.25, 5.45), 5.45)
      assert.equal(floor(1314.1, 239.25, 0), 0)
      assert.equal(floor(1317.73, 245, 0), 0)
      assert.equal(floor(1317.73, 245, 11.25), 11.25)
      assert.equal(floor(1318.36, 245, 11.25), null)
      assert.equal(floor(1314, 246, 2.9), null)
      assert.equal(floor(1314.35, 248.9, 0), null)
      near(2 - hit([1313.4, 2, 251.36], [0, -1, 0]), 5.45 / 32)
    },
  )
  await t.test('Both shared decks meet the upper building while the path crosses under each', () => {
    // Check the installed spans as well as the county diagonal awaiting
    // AHC3's transition. The opposite end is owned by the integrator.
    const diagonal = [
      [1366, 263],
      [1389, 286],
    ]
    for (const span of [bridges[1], bridges[2], diagonal]) {
      const [[x, z], [u, v]] = span
      const length = Math.hypot(u - x, v - z)
      const dx = (u - x) / length,
        dz = (v - z) / length
      if (span !== diagonal) near(1 + hit([x + dx * 4, 1, z + dz * 4], [0, 1, 0], shared), bridgeDeck - 0.205)
      near(1 + hit([x, 1, z], [0, 1, 0]), 5.1, 0.18)
      for (const offset of [-1.8, 0, 1.8]) {
        const a = x + offset * dz,
          b = z - offset * dx
        assert.ok(hit([a, 1, b], [0, 1, 0]) < 4.4)
        assert.ok(hit([a + dx * 6, 7, b + dz * 6], [-dx, 0, -dz]) < 6, 'gap at the raised connector')
      }
    }
    cross([1365, 269], [1374, 269])
    cross([1369.5, 266.5], [1384, 281])
    cross([1307, 269], [1322, 269])
    cross([1374, 269], [1386, 269])
    cross([1374.6, 266.5], [1389.6, 283.4])
    for (const z of [274, 280, 287]) assert.ok(ground(1322.3, z) > 0.13)
  })
  await t.test(
    'Both class approaches are paved past the palms, with a clear camera and an unchanged finish',
    () => {
      const dest = garages.find((g) => g.number === 5)
      assert.equal(dest.dest, 'AHC4')
      assert.equal(palms.filter(([x]) => x > 1326).length, 17)
      for (const g of garages.filter((g) => [4, 5].includes(g.number))) {
        const run = walkRoute(g, dest)
        for (let d = 0; d <= 12; d += 0.2) {
          const { x, z } = run.sample(run.length - d)
          assert.equal(walk.floor(x, z), 0)
          assert.ok(ground(x, z) > 0.01, `missing paving ${x},${z}`)
        }
        const last = run.sample(run.length)
        near(last.x, dest.finish[0])
        near(last.z, dest.finish[1])
      }
      const [, name, ...pin] = labels.find(([id]) => id === 'AHC4')
      const stop = walk.landing(...point(pin), null, name)
      assert.ok(stop && walk.cameraDistance(stop, stop.angle, 4, 2.6) > 3.6)
      const drive = landingAt(...point(pin), name)
      assert.ok(onStreet(drive.x, drive.z))
    },
  )
  await t.test('PG5 turn, parking aisle and the west approach remain drivable', () => {
    const g = garages.find((g) => g.number === 5)
    const road = driveRoute(g, 'class')
    for (let m = 0; m < road.length; m += 0.5) {
      const p = road.sample(m)
      if (p.x < 1278) continue
      assert.ok(floorAt(p.x, p.z, p.y) !== null && fitsGarage(p.x, p.z, p.angle, p.y))
      assert.ok(!nearby(p.x, p.z, false, 2.25))
    }
    assert.ok(garageBays(g).some((b) => b.open))
    for (let z = 232; z < 277; z += 0.2) for (const x of [1276.5, 1278.5]) assert.ok(onStreet(x, z))
  })
})
