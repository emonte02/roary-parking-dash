import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, cyl } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt, openGarageBay } from '../src/garages.js'
import { garages, nearby, route, walkRoute } from '../src/route.js'
import { WC, view } from '../src/sites/006A-WC/plan.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function near(actual, expected, tolerance = 0.06) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`)
}

test('Wertheim Conservatory and the two sides of the palm court', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { conservatory } = await import('../src/sites/006A-WC/model.js')
  const { eastWalk } = await import('../src/sites/006A-WC/garden.js')
  const model = new Group(),
    trunks = new Group()
  conservatory(model, (kind, x, z, h) => {
    assert.ok(x >= 1220 && x <= 1282 && z >= 225 && z <= 310)
    assert.equal(onStreet(x, z), false)
    // Match garden.install's two collision radii without using sprite textures.
    if (kind < 2) cyl(trunks, 0, x, h / 2, z, kind === 0 ? 0.19 : 0.32, h)
  })
  batch(model)
  model.updateMatrixWorld(true)
  trunks.updateMatrixWorld(true)
  const walk = walkingMap(model, trunks)
  const ray = (p, d, root = model) =>
    new Raycaster(new Vector3(...p), new Vector3(...d).normalize()).intersectObject(root, true)[0]
      ?.distance ?? Infinity
  const height = (x, z, from = 20) => from - ray([x, from, z], [0, -1, 0])
  function cross(points) {
    for (const path of [points, points.slice().reverse()]) {
      const blocked = trace({ mode: 'walk', points: path }, walk.floor)
      assert.equal(blocked, null, 'Obstruction at ' + blocked)
    }
  }

  await t.test('Three widening, rising glass sections and a separate low south ridge', () => {
    assert.equal(groundPlans.WC, WC)
    for (const [x, z, top, east] of [
      [1254.65, 240, 11.24, 1260.85],
      [1255.55, 246, 12.55, 1262.65],
      [1256.47, 253, 13.6, 1264.5],
      [1254, 280, 5.24, 1259.6],
    ]) {
      near(height(x, z), top)
      for (const side of [-1, 1]) assert.ok(height(x + side * 2, z) < top - 0.4)
      assert.equal(walk.floor(x, z), null)
      assert.equal(walk.floor(east - 0.2, z), null)
      assert.equal(walk.floor(east + 0.83, z), 0)
      near(ray([east + 1.5, 1.43, z], [-1, 0, 0]), 1.5, 0.11)
    }
    near(height(1238.8, 264), 7.61)
    assert.ok(height(1238.45, 264) - height(1239.15, 264) > 0.6)
    near(height(1254, 262), 4.185)
    assert.ok(height(1254, 258) < 0.1, 'sky between the ranges')
    assert.equal(walk.floor(1232.5, 271), 0, 'cut corner of the garden')
    assert.equal(walk.floor(1237, 271), null)
  })

  await t.test('Each west sash projects in two rows, clear of the lamp and the paired doors', () => {
    for (const z of [240.4, 245.1, 249.8, 254.5]) {
      const wall = ray([1246.65, 4, z], [1, 0, 0])
      near(wall, 1.8, 0.14)
      for (const y of [2.58, 7.14]) {
        const vent = ray([1246.65, y, z], [1, 0, 0])
        assert.ok(vent > 1 && wall - vent > 0.3)
      }
    }
    // At the west lamp, the pole must end before the hopper begins.
    const start = [1246.8, 2.58, 243.2]
    const hits = new Raycaster(new Vector3(...start), new Vector3(1, 0, 0)).intersectObject(model, true)
    near(hits[0].distance, 0.46)
    assert.ok(hits.find((hit) => hit.distance > 0.7).distance > 1.02)
    for (const [x, z, dx, dz] of [
      [1244.9, 259.5, 0, -1],
      [1248.45, 255.26, -1, 0],
      [1232.45, 268.05, -1, 0],
      [1259.6, 262, 1, 0],
    ]) {
      const u = x + dx,
        v = z + dz
      assert.equal(walk.floor(u, v), 0)
      assert.equal(walk.floor(x, z), null)
      near(ray([u, 1.4, v], [-dx, 0, -dz]), 0.77)
    }
    assert.equal(walk.floor(1242.94, 254.04), null)
    assert.equal(walk.floor(1248.16, 254.04), null)
    near(ray([1245, 1, 256], [0, 1, 0]), 1.995)
    cross([
      [1245, 251],
      [1245, 255.2],
      [1247.6, 255.2],
    ])
    cross([
      [1224.8, 254],
      [1224.8, 268],
      [1231.55, 268],
    ])
  })

  await t.test('Paving meets CASE, crosses under the hip and continues to the parking bend', () => {
    for (const offset of [-0.6, 0, 0.6]) {
      cross([
        [1217, 255.2 + offset],
        [1225, 255.2 + offset],
        [1245, 255.2 + offset],
        [1245, 258.7],
      ])
      cross([
        [1245, 258 + offset],
        [1269, 258 + offset],
      ])
    }
    cross(eastWalk)
    // Keep the OE approach clear between the south crowns and the pot garden.
    for (const offset of [-0.6, 0, 0.6]) {
      cross([
        [1243.2 + offset, 311],
        [1243.2 + offset, 304],
        [1242.08 + offset, 290.38],
        [1241.8 + offset, 287.2],
      ])
    }
    cross([
      [1257, 304],
      [1251.8, 296.4],
      [1265.6, 287.6],
      [1268, 272],
      [1269, 258],
      [1245, 258],
    ])
    cross([
      [1268.4, 262],
      [1260.5, 262],
    ])
    // Walking accepts grass. Ray-test the actual surface beneath the route too.
    for (const [x, z] of [
      [1220.1, 255.2],
      [1231, 245],
      [1246, 253],
      [1245, 258],
      [1254, 258],
      [1264, 258],
      [1266, 262],
      [1253, 298.1],
      [1258, 227.4],
    ]) {
      const y = height(x, z, 0.145)
      assert.ok(y > 0 && y < 0.06, `Missing paving at ${x},${z}`)
    }
    for (let i = 1; i < eastWalk.length; i++) {
      const [x, z] = eastWalk[i - 1],
        [u, v] = eastWalk[i]
      const length = Math.hypot(u - x, v - z)
      for (let d = 0.2; d < length - 0.2; d += 0.35)
        for (const edge of [-0.72, 0.72]) {
          const a = x + ((u - x) * d + (v - z) * edge) / length
          const b = z + ((v - z) * d - (u - x) * edge) / length
          near(height(a, b, 0.145), 0.0215, 0.003)
          assert.equal(onStreet(a, b), false)
        }
    }
    for (const [x, z] of [
      [1238.9, 276.35],
      [1228.45, 238.1],
      [1235.35, 244.1],
      [1232.45, 278],
    ])
      assert.equal(walk.floor(x, z), null)
  })

  await t.test('A parked player can leave Red Garage, cross University Drive and reach WC', () => {
    const red = garages.find((g) => g.number === 4)
    const bay = openGarageBay(red, { x: 1254.28, z: 179, y: 0 })
    assert.ok(bay?.open)
    const car = { x: bay.x, z: bay.z, y: 0, angle: bay.angle }
    const exit = walk.exit(car)
    assert.ok(exit)
    const points = [
      [exit.x, exit.z],
      [bay.aimX, bay.aimZ],
      [1299, 179],
      [1302, 196],
      [1311.25, 208],
      [1311.25, 225],
      [1295, 228.4],
      [1282, 226.6],
      [1267, 226.7],
      [1248, 228],
      [1232.5, 229],
      [1232, 237],
      [1233.5, 244.5],
      [1234, 249.5],
      [1235.6, 255.2],
      [1245, 255.2],
      [1244.9, 258.75],
    ]
    assert.equal(
      trace({ mode: 'walk', points }, (x, z, y) => walk.floor(x, z, y, car)),
      null,
    )
    const sprint = walkRoute(
      red,
      garages.find((g) => g.number === 5),
    )
    for (let m = 0; m < sprint.length; m += 0.18) {
      const { x, z } = sprint.sample(m)
      if (x >= 1220 && x <= 1282) assert.equal(walk.floor(x, z), 0, 'Shared class sprint')
    }
  })
  await t.test('Named stop and both driving cameras keep sightlines clear', () => {
    const [, name, x, z] = labels.find(([id]) => id === 'WC')
    const arrival = landingAt(...point([x, z]), name)
    assert.equal(arrival.view, view)
    const p = walk.landing(arrival.x, arrival.z, undefined, name)
    assert.equal(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    cross([
      [p.x, p.z],
      [1232, 237],
      [1233.5, 244.5],
      [1234, 249.5],
      [1235.6, 255.2],
      [1245, 255.2],
    ])
    for (const [aspect, fov] of [
      [390 / 844, 93.44],
      [844 / 390, 52],
    ]) {
      const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
      camera.position.fromArray(view)
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      for (const anchor of [
        [1245, 2, 259.5],
        [1248.5, 7.4, 249],
        [1239, 3.8, 259.5],
      ]) {
        const q = new Vector3(...anchor).project(camera)
        assert.ok(Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && q.z < 1)
      }
    }
    const drive = route([
      [1230, 216],
      [1262, 217],
      [1271, 218],
      [1275, 220],
      [1277.3, 224],
      [1277.5, 243],
      [1277.5, 272],
      [1278, 280],
      [1275.5, 286],
      [1269, 291],
      [1256, 302],
    ])
    for (let m = 0; m <= drive.length; m += 0.2) {
      const { x, z, angle } = drive.sample(m)
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      assert.ok(fitsGarage(x, z, angle, 0))
      for (const l of [-carLength / 2, 0, carLength / 2])
        for (const w of [-carWidth / 2, carWidth / 2]) {
          assert.equal(floorAt(x + dx * l + dz * w, z + dz * l - dx * w, 0), 0, `Swept corner at ${m}`)
        }
      for (const [d, h] of [
        [21.06, 18.71],
        [11.81, 4.34],
      ]) {
        const sight = [dx * d, 1 - h, dz * d]
        assert.ok(ray([x - dx * d, h, z - dz * d], sight) > Math.hypot(...sight))
      }
    }
  })
})
