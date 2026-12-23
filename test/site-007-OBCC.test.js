import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, cyl } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt, fitsGarage } from '../src/garages.js'
import { nearby, lotSpaces } from '../src/route.js'
import { OBCC, view } from '../src/sites/007-OBCC/plan.js'
import { areas, namedPlaces, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { carLength, carWidth } from '../src/vehicle.js'

function near(value, expected, tolerance = 0.06) {
  assert.ok(Math.abs(value - expected) < tolerance, 'Expected ' + expected + ', got ' + value)
}

test('Ocean Bank Convocation Center and Panther Plaza', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const prev = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (prev === undefined) delete globalThis.document
    else globalThis.document = prev
  })
  const { convocationCenter } = await import('../src/sites/007-OBCC/model.js')
  const scene = new Group(),
    trees = new Group()
  const border = []
  convocationCenter(scene, (kind, x, z, h) => {
    if (kind === 0 && x > 652) border.push([x, z])
    if (kind < 2) cyl(trees, 0, x, h / 2, z, kind === 0 ? 0.19 : 0.32, h)
  })
  batch(scene)
  scene.updateMatrixWorld(true)
  trees.updateMatrixWorld(true)
  const map = walkingMap(scene, trees)
  const hit = (from, d) =>
    new Raycaster(new Vector3(...from), new Vector3(...d).normalize()).intersectObject(scene, true)[0]
      ?.distance ?? Infinity
  const top = (x, z) => 25 - hit([x, 25, z], [0, -1, 0])
  const walk = (points) => {
    for (const path of [points, points.slice().reverse()]) {
      const blocked = trace({ points: path, mode: 'walk' }, map.floor)
      assert.equal(blocked, null, 'Obstruction at ' + blocked + ' on ' + path.flat())
    }
  }
  const paved = (points) => {
    walk(points)
    const missed = trace({ points, mode: 'walk' }, (x, z) => (hit([x, 0.12, z], [0, -1, 0]) < 0.1 ? 0 : null))
    assert.equal(missed, null, 'Missing pavement at ' + missed)
  }
  await t.test('Panther Plaza keeps four planted paws and a hooked tail at every viewing distance', () => {
    const bronze = scene.getObjectByName('Panther Plaza bronze')
    const stone = scene.getObjectByName('Panther Plaza outcrop')
    assert.equal(bronze.levels.length, 3)
    let budget = 4000
    for (const { object } of bronze.levels) {
      const geo = object.geometry
      const triangles = geo.index.count / 3
      assert.ok(triangles > 0 && triangles < budget)
      budget = triangles
      geo.computeBoundingBox()
      near(geo.boundingBox.min.x, -1.68)
      near(geo.boundingBox.max.x, 1.74)
      near(geo.boundingBox.max.y, 2.26)
      for (const [x, z] of [
        [0.39, -0.48],
        [1.21, 0.37],
        [-1.1, -0.29],
        [-0.39, 0.34],
      ]) {
        const up = new Raycaster(object.localToWorld(new Vector3(x, -0.1, z)), new Vector3(0, 1, 0))
        const paw = up.intersectObject(object)[0].distance
        const ledge = up.intersectObject(stone).at(-1).distance
        assert.ok(paw <= ledge + 0.005 && paw >= ledge - 0.05, 'paw should rest on its ledge')
      }
    }
  })
  await t.test('The stepped high roof clears the wings and sheltered walks', () => {
    assert.equal(groundPlans.OBCC, OBCC)
    for (const [x, z, y] of [
      [600, 484, 15.62],
      [575, 513, 15.62],
      [620, 504, 15.62],
      [620, 490, 8.3],
      [624, 544, 8.3],
      [568, 515, 8.42],
      [516, 492, 9.11],
      [530, 514, 5.91],
      [550, 511, 7.61],
      [546, 479, 4.17],
      [546, 547, 4.17],
      [634, 511, 12.37],
    ]) {
      near(top(x, z), y)
      assert.equal(map.floor(x, z), null)
    }
    for (const z of [503.5, 523]) near(top(598, z), 17.47)
    for (const z of [474.4, 553.35]) {
      paved([
        [589, z],
        [607, z],
      ])
      near(hit([598, 1, z], [0, 1, 0]), 3.05)
    }
    for (const z of [472.4, 553.98]) assert.equal(map.floor(591.55, z), null)
    for (const z of [477.45, 552.55]) assert.equal(map.floor(598, z), null)
    walk([
      [598, 466],
      [598, 476.6],
    ])
    walk([
      [599, 560],
      [599, 553.5],
    ])
  })
  await t.test('Five two-tier screens, recessed portals, glass slot and three ticket windows', () => {
    const distance = (y, z) => hit([645, y, z], [-1, 0, 0])
    for (let i = 0; i < 5; i++) {
      const z = 497.9 + i * 6.8
      for (const y of [5.5, 8.4]) near(distance(y, z), 4.75)
      near(distance(7.04, z), 4.655)
      assert.equal(map.floor(639.73, z - 3.4), null)
    }
    for (const z of [496.65, 499.15, 517.05, 519.55, 532.66]) {
      near(distance(1.6, z), 6, 0.12)
      assert.equal(map.floor(639.1, z), null)
      paved([
        [644, z],
        [639.9, z],
      ])
    }
    near(distance(7, 532.75), 6.1)
    near(distance(7, 529.5), 4.8)
    for (const z of [503.66, 504.7, 505.74]) {
      near(distance(1.09, z), 4.07)
      assert.equal(map.floor(640.8, z), null)
      paved([
        [644, z],
        [641.5, z],
      ])
    }
    near(hit([640.85, 1, 512], [0, 1, 0]), 2.1)
    assert.equal(map.floor(641.68, 511.6), null)
  })
  await t.test('Park-side, east curb, south field and west court approaches stay connected', () => {
    assert.equal(border.length, 7)
    for (const [x, z] of border) assert.equal(map.floor(x, z), null)
    assert.equal(map.floor(660, 504.25), null)
    near(hit([665, 0.24, 504.25], [-1, 0, 0]), 2.29)
    for (const [z, door] of [
      [500.2, 498.3],
      [508.3, 518.4],
    ]) {
      walk([
        [671, z],
        [650, z],
        [644, door],
        [640, door],
      ])
      for (const dz of [-0.55, 0.55])
        paved([
          [660, z + dz],
          [649, z + dz],
        ])
    }
    paved([
      [660, 484.25],
      [646, 484.25],
      [646, 505],
      [641.5, 505],
    ])
    paved([
      [637, 470],
      [637, 472],
      [644, 482],
      [645, 493],
      [645, 498.3],
      [640, 498.3],
    ])
    paved([
      [656.5, 558],
      [648, 543],
      [644, 532.3],
      [640, 532.3],
    ])
    paved([
      [635, 558],
      [632, 554],
      [627, 547],
      [630.8, 541.7],
    ])
    paved([
      [551, 470],
      [551, 470.9],
      [536.2, 470.9],
      [531.9, 478.4],
      [531.6, 489],
      [533, 497],
      [533, 499],
    ])
    paved([
      [571, 470],
      [569, 478],
      [565, 482],
      [562, 483],
      [558.3, 480.5],
    ])
    walk([
      [506, 492],
      [508.9, 492],
    ])
    walk([
      [514.8, 484],
      [514.8, 486.1],
    ])
    paved([
      [637, 470],
      [637, 477],
      [631.3, 483.2],
    ])
    paved([
      [570, 558],
      [571, 551],
      [565, 544],
      [560.3, 545.9],
      [558.7, 545.2],
    ])
    for (const [z, stop] of [
      [470, 472.6],
      [558, 553.8],
    ])
      paved([
        [546.35, z],
        [546.35, stop],
      ])
  })
  await t.test('Both named arrival modes have a clear camera and preserve the PG3 scenic stop', () => {
    const [, name, x, z] = namedPlaces.find(([id]) => id === 'OBCC')
    const car = landingAt(...point([x, z]), name)
    assert.equal(car.view, view)
    assert.equal(coreViews.OBCC, view)
    assert.notDeepEqual(areas.find((a) => a.code === 'OBCC').view, view)
    const start = map.landing(car.x, car.z, car, name)
    assert.equal(map.cameraDistance(start, start.angle, 4, 2.6), 4)
    walk([
      [start.x, start.z],
      [647, 508.3],
      [644, 518.4],
      [640, 518.4],
    ])
    for (const [aspect, fov] of [
      [390 / 844, 93.46],
      [844 / 390, 52],
    ]) {
      const cam = new PerspectiveCamera(fov, aspect, 0.18, 420)
      cam.position.fromArray(view)
      cam.position.x -= 5.6
      cam.position.y += 2.8
      cam.lookAt(...view.slice(3))
      cam.updateMatrixWorld()
      for (const anchor of [
        [640, 11.38, 502],
        [640, 11.38, 521],
        [660, 0.46, 504.25],
        [639, 1.6, 518.4],
      ]) {
        const p = new Vector3(...anchor).project(cam)
        assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1)
      }
    }
  })
  await t.test('Both driving views, swept car corners and available surface parking', () => {
    for (const [x, z, angle, len] of [
      [555, 455.4, Math.PI / 2 + 0.548, 20],
      [678.9, 477, 0, 69],
      [681.9, 549, Math.PI, 70],
    ]) {
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      for (let i = 0; i <= len; i += 0.2) {
        const u = x + dx * i,
          v = z + dz * i
        assert.equal(nearby(u, v, false, 2.25), null)
        assert.ok(fitsGarage(u, v, angle, 0))
        for (const l of [-carLength / 2, 0, carLength / 2])
          for (const w of [-carWidth / 2, carWidth / 2])
            assert.equal(floorAt(u + dx * l + dz * w, v + dz * l - dx * w, 0), 0, 'Swept corner at ' + [u, v])
        for (const [d, h] of [
          [21.06, 18.71],
          [11.81, 4.34],
        ]) {
          const sight = [dx * d, 1 - h, dz * d]
          assert.ok(hit([u - dx * d, h, v - dz * d], sight) > Math.hypot(...sight))
        }
      }
    }
    const bay = lotSpaces.find((b) => b.open && b.x > 550 && b.x < 590 && b.z > 429 && b.z < 467)
    assert.ok(bay)
    assert.equal(floorAt(bay.x, bay.z, 0), 0)
    assert.ok(map.exit(bay))
  })
})
