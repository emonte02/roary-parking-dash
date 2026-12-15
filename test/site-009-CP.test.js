import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt } from '../src/garages.js'
import { bridges, walks } from '../src/passages.js'
import { nearby } from '../src/route.js'
import edges from '../src/sites/009-CP/edges.json' with { type: 'json' }
import { CP, view } from '../src/sites/009-CP/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function near(value, target, tolerance = 0.04) {
  assert.ok(Math.abs(value - target) < tolerance, `Expected ${target}, got ${value}`)
}

test('Chemistry & Physics exterior and approaches', async (t) => {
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
  const { chemistryPhysics } = await import('../src/sites/009-CP/model.js')
  const { passages } = await import('../src/architecture.js')
  const { garden } = await import('../src/landscape.js')
  const scene = new Group(),
    cp = new Group(),
    shared = new Group(),
    plants = garden(),
    locations = []
  scene.add(cp, shared)
  chemistryPhysics(cp, (...args) => {
    locations.push(args)
    plants.surveyed(...args)
  })
  passages(shared, scene)
  batch(cp)
  plants.install(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const hit = (start, dir, root = cp) =>
    new Raycaster(new Vector3(...start), new Vector3(...dir).normalize(), 0, 110).intersectObject(
      root,
      true,
    )[0]?.distance ?? Infinity
  const height = (x, z) => 35 - hit([x, 35, z], [0, -1, 0])
  function cross(...route) {
    for (const points of [route, route.slice().reverse()]) {
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null, JSON.stringify(points))
    }
  }
  await t.test('Upper lab footprints, court and crown leave different clearances at grade', () => {
    assert.equal(groundPlans.CP, CP)
    near(height(1305, 307), 15.61)
    near(height(1338.25, 359), 19.26)
    near(height(1317.3, 300), 18.06)
    near(height(1363.9, 371), 18.02)
    for (const y of [6.88, 11.6, 16.32]) {
      near(hit([1363.9, y, 380], [0, 0, -1]), 7.185)
    }
    near(height(1341, 339), 0.041)
    near(height(1338.25, 335.2), 2.685)
    near(hit([1380, 2.9, 341], [-1, 0, 0]), 8.15)
    for (const [x, z] of [
      [1320, 301],
      [1311, 350],
      [1355, 349],
      [1370, 367],
      [1338.25, 335.2],
      [1338.25, 357.46],
      [1334.35, 333.55],
    ]) {
      assert.equal(walk.floor(x, z), null, `${x},${z}`)
    }
    assert.equal(locations.filter(([kind, x]) => kind === 0 && x === 1335.15).length, 6)
    assert.ok(locations.every(([, x, z]) => x > 1298 && x < 1381 && z >= 296 && z <= 385))
  })
  await t.test('Each tiled opening has two jambs, a lintel and a path through to the arcade', () => {
    for (const x of [1335.05, 1338.25, 1341.45]) {
      near(hit([x, 1.6, 371.55], [0, 1, 0]), 1.72)
      for (const s of [-1, 1]) {
        near(hit([x, 1.6, 372.1], [s, 0, 0]), 0.92, 0.01)
        near(hit([x, 1.6, 371.55], [s, 0, 0]), 0.91, 0.01)
        assert.equal(walk.floor(x + 1.05 * s, 371.55), null)
        const u = x + s * 0.35
        cross([1338.25, 389], [1338.25, 378], [u, 374], [u, 365], [1338.25, 359])
      }
      assert.ok(hit([x, 2.7, 379], [0, 0, -1]) > 15)
    }
    // The bowed middle panes stand proud of the two outside lights.
    const distances = [-2.45, -1.47, -0.49, 0.49, 1.47, 2.45].map((x) =>
      hit([1338.25 + x, 11.1, 375], [0, 0, -1]),
    )
    for (let i = 0; i < 3; i++) near(distances[i], distances[5 - i])
    assert.ok(distances[0] > distances[1] && distances[1] > distances[2])
    for (const x of [1312.6, 1321.7, 1354.9, 1364]) {
      const z = x < 1338 ? 364.3 : 364.45
      near(hit([x + 0.55, 1.7, 359], [0, 0, 1]), z - 359 - 0.18)
      cross([x, 359], [x, z - 0.85])
      assert.equal(walk.floor(x, z), null)
      assert.ok(hit([x, 1, z - 1], [0, -1, 0]) < 1)
    }
  })
  await t.test('CW5 meets one continuous paved arcade to the east path', () => {
    assert.deepEqual(edges, [
      { id: 'oe-cp', kind: 'sidewalk', point: [1298, 0, 359], width: 4.12, owner: '006-OE', heading: 270 },
    ])
    const [[u, z], [v]] = walks[4]
    near((u + v) / 2, 1298)
    near(z, 359)
    near(hit([1298, 0.03, 355], [0, 0, 1], shared), 4 - edges[0].width / 2)
    assert.equal(hit([1298, 1, 359], [0, -1, 0]), Infinity)
    near(hit([1298, 1, 359], [0, 1, 0], shared), 2.71)
    near(hit([v + 0.2, 1, 359], [0, -1, 0], shared), 0.932)
    const join = [v + 0.225, 1, 359]
    assert.ok(Math.min(hit(join, [0, -1, 0]), hit(join, [0, -1, 0], shared)) < 1)
    near(hit([v + 0.25, 1, 359], [0, -1, 0]), 0.959)
    for (let x = 1303.3; x < 1381; x += 0.45) {
      assert.ok(hit([x, 1, 359], [0, -1, 0]) < 1, String(x))
      if (x < 1377.5) assert.ok(hit([x, 1.7, 359], [0, 1, 0]) < 3)
    }
    cross([1290, 359], [1385, 359])
    for (const s of [-1, 1]) {
      cross(
        [1290, 359 + s * 0.85],
        [1329, 359 + s * 0.85],
        [1335, 360 + s * 0.8],
        [1341, 360 + s * 0.8],
        [1347, 359 + s * 0.85],
        [1381, 359 + s * 0.85],
      )
    }
    for (const x of [1306.36, 1317.2, 1326.8, 1349.7, 1359.25]) {
      cross([x, 359], [x, 356.95])
      assert.equal(walk.floor(x, 355.9), null)
    }
  })
  await t.test('Bridge lands on an upper wall, both sides of the sculpture reach parking', () => {
    const [[x], [u, z]] = bridges[2]
    near(x, 1315)
    near(u, x)
    near(z, 302)
    near(hit([x, 7, 290], [0, 0, 1]), 6.65)
    near(hit([x, 1, 292], [0, 1, 0], scene), 4.245)
    cross([1306, 295.6], [1328, 295.6])
    cross([1317.3, 295], [1317.3, 299.65])
    for (let z = 296.2; z < 323; z += 0.46) assert.ok(hit([1340, 1, z], [0, -1, 0]) < 1)
    cross([1340, 322], [1349.25, 323.8], [1349.25, 327])
    for (const x of [1336.35, 1340.15]) {
      cross(
        [1310, 282.16],
        [1316, 282.16],
        [1316, 295],
        [1327, 295.4],
        [1340, 298],
        [1340, 318],
        [1338.25, 324],
        [1338.25, 329],
        [x, 331],
        [x, 342],
        [1338.25, 345],
        [1338.25, 352],
        [x, 355],
        [x, 359],
      )
      const side = x < 1338 ? -1 : 1
      for (const z of [331, 340.45, 348.75, 364.6]) {
        cross([x, z], [1338.25 + side * 5, z])
        assert.equal(walk.floor(1338.25 + side * 6.1, z), null)
      }
    }
  })
  await t.test('Both driving approaches clear the mirrors and nose, with a usable parking exit', () => {
    const drive = (x, z, y, a) => {
      if (!fitsGarage(x, z, a, y) || nearby(x, z, false, 2.25)) return null
      for (const offset of [-carWidth / 2, 0, carWidth / 2]) {
        const u = x + offset * Math.cos(a),
          v = z - offset * Math.sin(a)
        if (floorAt(u, v, y) === null || nearby(u, v, false, 1.5)) return null
        assert.ok(hit([u, 1.1, v], [Math.sin(a), 0, Math.cos(a)]) > carLength / 2)
      }
      return 0
    }
    for (const path of [
      [
        [1277, 285],
        [1297, 285],
        [1304, 282.16],
        [1309.5, 282.16],
      ],
      [
        [1278, 287],
        [1278, 302],
        [1280, 307],
        [1284, 311.5],
        [1295, 315],
        [1298, 315],
      ],
    ]) {
      for (const points of [path, path.slice().reverse()])
        assert.equal(trace({ points, mode: 'drive' }, null, drive), null)
    }
    const space = nearby(1309.5, 282.16, true, 1)
    assert.ok(space && walk.exit(space))
    assert.equal(floorAt(1304, 315, 0), null)
  })
  await t.test('Named arrival frames the lettering in portrait and landscape', () => {
    const [, name, x, z] = labels.find(([code]) => code === 'CP')
    const pin = point([x, z])
    assert.deepEqual(landingAt(...pin, name).view, view)
    const p = walk.landing(...pin, undefined, name)
    near(p.x, 1338.25)
    near(p.z, 393.7)
    near(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    // Check the fixed survey camera and the offset used at the start
    // of the Free Drive reveal before the camera moves to the road.
    for (const aspect of [390 / 844, 844 / 390])
      for (const reveal of [0, 1.18]) {
        const from = [view[0] - 2 * reveal, view[1] + reveal, view[2]]
        const fov = 52 + (reveal ? Math.max(0, (1.1 - aspect) * 65) : 0)
        const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
        camera.position.set(...from)
        camera.lookAt(...view.slice(3))
        camera.updateMatrixWorld()
        for (const x of [1336.25, 1338.25, 1340.25]) {
          const sign = new Vector3(x, 4.86, 372.148)
          const screen = sign.clone().project(camera)
          assert.ok(Math.abs(screen.x) < 1 && Math.abs(screen.y) < 1)
          const d = sign.sub(camera.position)
          // Even the full billboard rectangles must clear the name.
          near(hit(from, d.toArray(), scene), d.length())
        }
      }
  })
})
