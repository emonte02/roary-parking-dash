import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import walks from '../data/walks.json' with { type: 'json' }
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { walks as canopies } from '../src/passages.js'
import { nearby } from '../src/route.js'
import edges from '../src/sites/006-OE/edges.json' with { type: 'json' }
import { OE, view } from '../src/sites/006-OE/plan.js'
import { clearVerge, labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const near = (actual, expected, tolerance = 0.05) =>
  assert.ok(Math.abs(actual - expected) < tolerance, 'Expected ' + expected + ', got ' + actual)

// The GL approach is cut from a larger shared polygon. Intersect both
// edges at the join instead of assuming that its nearest vertices line up.
function walkEdges(x) {
  const cuts = []
  for (const rings of walks)
    for (const ring of rings) {
      let [a, b] = ring.at(-1)
      for (const [u, v] of ring) {
        if (a > x !== u > x) cuts.push(b + ((v - b) * (x - a)) / (u - a))
        a = u
        b = v
      }
    }
  return cuts.sort((a, b) => a - b)
}

test('Owa Ehan, its garden passages and shared approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { owaEhan } = await import('../src/sites/006-OE/model.js')
  const { passages } = await import('../src/architecture.js')
  const scene = new Group(),
    oe = new Group(),
    spans = new Group(),
    plants = []
  scene.add(oe, spans)
  owaEhan(oe, (...plant) => plants.push(plant))
  passages(spans, scene)
  batch(oe)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const hit = (start, dir, root = oe) =>
    new Raycaster(new Vector3(...start), new Vector3(...dir).normalize(), 0, 105).intersectObject(
      root,
      true,
    )[0]?.distance ?? Infinity
  const height = (x, z) => 30 - hit([x, 30, z], [0, -1, 0])
  function cross(...path) {
    for (const points of [path, path.slice().reverse()]) {
      assert.equal(trace({ points, mode: 'walk' }, walk.floor), null, 'Blocked on ' + JSON.stringify(points))
    }
  }

  await t.test('Stepped wings flank a strip of open sky and a single stair landing', () => {
    assert.equal(groundPlans.OE, OE)
    for (const ring of OE) {
      const x = ring[0][0] + 0.6,
        z = ring[0][1] + 0.6
      assert.equal(walk.floor(x, z), null)
    }
    near(height(1246, 386), 8.75)
    near(height(1263, 386), 8.75)
    near(height(1282, 416), 12.95)
    near(height(1291, 434), 12.85)
    near(height(1254, 338), 8.55)
    for (const z of [369, 381, 394, 419]) assert.ok(height(1256, z) < 0.15)
    near(height(1256, 400), 4.05)
    assert.equal(walk.floor(1256, 405), null)
    for (const z of [354, 433.5]) {
      near(hit([1255, 1, z], [0, 1, 0]), 2.69)
      near(height(1255, z), 8.75)
      for (const y of [1.7, 2.6]) assert.ok(hit([1240, y, z], [1, 0, 0]) > 46)
    }
    for (const y of [2.73, 6.78, 10.83]) {
      near(hit([1296, y, 388], [-1, 0, 0]), 9.645)
      assert.ok(hit([1296, y, 394], [-1, 0, 0]) < 8.3)
    }
    assert.ok(plants.every(([, x]) => x >= 1238 && x < 1298))
    for (const side of [-1, 1])
      assert.ok(plants.some(([kind, x, z]) => kind === 0 && x > 1253 && x < 1259 && (z - 400) * side > 0))
  })

  await t.test('Both galleries, the four court doors, end thresholds and step returns are clear', () => {
    for (const x of [1251.4, 1260.5]) {
      cross([1255.9, 452], [1255.9, 430], [x, 427], [x, 354])
      for (const z of [365, 425]) {
        const dir = x < 1255 ? -1 : 1
        const wall = dir < 0 ? 1249.8 : 1262.2
        cross([x, z], [wall - dir * 0.85, z])
        assert.equal(walk.floor(wall, z), null)
        near(hit([x, 1.7, z + 0.46], [dir, 0, 0]), Math.abs(x - wall) - 0.19)
      }
    }
    for (const x of [1252.1, 1264]) {
      cross([x, 354], [x, 352.7])
      assert.equal(walk.floor(x, 351.85), null)
    }
    for (const x of [1246.2, 1274]) {
      cross([x, 434], [x, 432.4])
      assert.equal(walk.floor(x, 431.6), null)
    }
    cross([1281, 359], [1281, 361.1])
    assert.equal(walk.floor(1281, 362), null)
    const steps = [
      [1290.95, 429],
      [1290.95, 430.95],
    ]
    assert.equal(trace({ points: steps, mode: 'walk' }, walk.floor), null)
    assert.equal(trace({ points: steps.slice().reverse(), mode: 'walk', y: 0.64 }, walk.floor), null)
    near(walk.floor(1290.95, 430.95, 0.48), 0.64)
    assert.equal(walk.floor(1290.95, 431.85, 0.64), null)
    cross([1251.4, 433.45], [1286.85, 433.45], [1287, 429], [1296, 429])
    cross([1242, 288], [1243, 317], [1242.4, 329], [1241, 345], [1239.4, 354], [1251.4, 354])
    for (const z of [354, 433.45])
      for (const x of [1243, 1252, 1256, 1267, 1282]) {
        near(hit([x, 1, z], [0, -1, 0]), 0.973)
      }
  })

  await t.test('The GL walk and CP canopy meet the two open passages without duplicate floors', () => {
    const [gl, cp] = edges
    assert.deepEqual(gl, {
      id: 'gl-oe',
      kind: 'sidewalk',
      point: [1229, 0, 431.12],
      width: 5.34,
      heading: 270,
      owner: '005-GL',
    })
    assert.deepEqual(cp, {
      id: 'oe-cp',
      kind: 'sidewalk',
      point: [1298, 0, 359],
      width: 4.12,
      heading: 90,
      owner: '006-OE',
    })
    const [x, , z] = gl.point,
      [u, , v] = cp.point
    const ends = walkEdges(x)
    near(
      ends.findLast((q) => q < z),
      z - gl.width / 2,
    )
    near(
      ends.find((q) => q > z),
      z + gl.width / 2,
    )
    for (const [a, b] of canopies[4]) {
      near(Math.abs(a - u), 5)
      near(b, v)
    }
    for (const side of [-1, 1]) {
      near(hit([u, 0.03, v + side * 4], [0, 0, -side], spans), 4 - cp.width / 2)
      cross(
        [x - 3, z + side * 1.8],
        [x + 3, z + side * 1.8],
        [1237, z],
        [1240, 433.45],
        [1251.4, 433.45],
        [1251.4, 420],
      )
      cross([u + 2, v + side * 0.9], [u - 6, v + side * 0.9], [1287, v], [1284, 354], [1239, 354])
    }
    for (const [a, b] of [
      [x, z],
      [u, v],
    ])
      assert.equal(hit([a, 1, b], [0, -1, 0]), Infinity)
    near(hit([u, 1.7, v], [0, 1, 0], spans), 2.01)
    near(hit([1291, 1, v], [0, -1, 0]), 0.973)
    for (let x = 1288.4; x < u; x += 0.2) near(hit([x, 1.7, v], [0, 1, 0], scene), 2.01)
    for (const offset of [-0.85, 0, 0.85]) {
      cross([1291, 359 + offset], [1286.7, 359 + offset], [1284, 354 + offset], [1269, 354 + offset])
      cross(
        [1275, 433.45 + offset],
        [1287.15, 433.45 + offset],
        [1287.15, 429 + offset],
        [1294, 429 + offset],
      )
    }
  })

  await t.test('The service turn clears both mirrors and the available parking bay stays reachable', () => {
    // Include the full angled nose of the dock, even where a car taking
    // the center of the turn would comfortably miss the wall.
    const dock = OE[2]
    for (const [i, [x, z]] of dock.entries()) {
      const [u, v] = dock[(i + 1) % dock.length]
      const n = Math.ceil(10 * Math.hypot(u - x, v - z))
      for (let j = 0; j < n; j++) assert.ok(clearVerge(x + ((u - x) * j) / n, z + ((v - z) * j) / n, 0))
    }
    function drive(x, z, y, angle) {
      for (const side of [-carWidth / 2, 0, carWidth / 2]) {
        const u = x + side * Math.cos(angle),
          v = z - side * Math.sin(angle)
        if (floorAt(u, v, y) === null || nearby(u, v, false, 1.5)) return null
        assert.ok(hit([u, 1.1, v], [Math.sin(angle), 0, Math.cos(angle)]) > carLength / 2)
      }
      return 0
    }
    for (const route of [
      [
        [1279, 285],
        [1277.5, 294],
        [1278, 307],
        [1277, 312],
        [1270, 321],
        [1268, 326],
        [1268, 330],
      ],
      [
        [1278, 286],
        [1268, 292],
        [1257, 304],
        [1254, 307],
      ],
      [
        [1277, 285],
        [1297, 285],
        [1304, 282.16],
        [1309.5, 282.16],
      ],
    ]) {
      for (const points of [route, route.slice().reverse()])
        assert.equal(trace({ points, mode: 'drive' }, null, drive), null)
    }
    const bay = nearby(1309.5, 282.16, true, 1)
    assert.ok(bay && walk.exit(bay))
  })

  await t.test('Named arrival faces the canopy with a clear portrait and landscape camera', () => {
    const [, name, u, v] = labels.find(([code]) => code === 'OE')
    const pin = point([u, v])
    assert.deepEqual(landingAt(...pin, name).view, view)
    const p = walk.landing(...pin, undefined, name)
    near(p.x, 1255.9)
    near(p.z, 453)
    near(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    for (const aspect of [390 / 844, 844 / 390]) {
      const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
      camera.position.set(...view.slice(0, 3))
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      const sign = new Vector3(1256.17, 4.59, 435.23)
      const screen = sign.clone().project(camera)
      assert.ok(Math.abs(screen.x) < 1 && Math.abs(screen.y) < 1)
      const dir = sign.sub(camera.position)
      near(hit(view.slice(0, 3), dir.toArray(), scene), dir.length())
    }
  })
})
