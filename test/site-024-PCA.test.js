import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { lotSpaces, nearby, route } from '../src/route.js'
import edges from '../src/sites/024-PCA/edges.json' with { type: 'json' }
import { PCA, view } from '../src/sites/024-PCA/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const near = (actual, expected, eps = 0.055) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} vs ${expected}`)

test('Cejas studio, galleries and public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { cejas } = await import('../src/sites/024-PCA/model.js')
  const root = new Group(),
    plants = []
  cejas(root, (...args) => plants.push(args))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  const hit = (from, dir) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, 110).intersectObject(
      root,
      true,
    )[0]?.distance ?? Infinity
  const height = (x, z) => 30 - hit([x, 30, z], [0, -1, 0])
  const cross = (...path) => {
    for (const points of [path, path.toReversed()]) {
      const at = trace({ points, mode: 'walk' }, walk.floor)
      assert.equal(at, null, `${points} blocked at ${at}`)
    }
  }

  await t.test(
    'The roof survey does not fill in the southern opening or the recess under the red bands',
    () => {
      assert.equal(groundPlans.PCA, PCA)
      for (const [x, z] of [
        [1005, 262],
        [1002, 274],
        [1052, 316],
        [1028, 312],
        [995, 295],
        [1037, 291],
        [1046.9, 287],
        [1005.35, 285.2],
      ])
        assert.equal(walk.floor(x, z), null)
      for (const x of [1030.55, 1032.5, 1034.55]) {
        cross([x, 333], [x, 305.9])
        near(hit([x, 1, 315], [0, 1, 0]), 2.79)
      }
      cross([1017, 306], [1017, 278.4])
      for (const z of [291.25, 294.25]) cross([1017, z], [1006.47, z])
      cross([1050, 300], [1046.3, 299])
      for (const x of [1006.4, 1024.9, 1027.5, 1056.1]) cross([x, 306], [x, 307.65])
      for (const [x, z] of [
        [996.86, 277.53],
        [1004.06, 277.36],
        [1017, 277.05],
        [1028.5, 276.77],
        [1037.9, 276.55],
      ]) {
        cross([x, 281.55], [x, z + 0.98])
        assert.equal(walk.floor(x, z), null)
      }
      for (const z of [289.6, 298.75]) cross([1021, z], [1028, z])
      assert.equal(walk.floor(1012.1, 285.9), null)
      assert.ok(walk.cameraDistance({ x: 1032.6, y: 0, z: 316 }, Math.PI / 2, 5, 2.6) < 3)
    },
  )

  await t.test('Pass beneath all six spans, with open sky and independent upper decks', () => {
    for (const offset of [-0.75, 0, 0.75]) {
      cross([983.8, 282.4 + offset], [1017, 281.5 + offset], [1045, 280.8 + offset])
      cross([983.9, 305.9 + offset], [1017, 306 + offset], [1041, 305.7 + offset], [1064, 305.6 + offset])
    }
    for (const [x, z] of [
      [1006.2, 282.5],
      [1026, 282.5],
      [1006.3, 305.4],
      [1026.4, 305.8],
    ]) {
      near(hit([x, 1, z], [0, 1, 0]), 2.76)
      if (z < 290) near(hit([x, 5, z], [0, 1, 0]), 2.88)
      near(height(x, z), z < 290 ? 8.24 : 4.12)
    }
    near(height(1017, 292), 0.074)
    near(height(1010, 266), 12.72)
    near(height(1003, 292), 13.4)
    near(height(1037, 291), 13.9)
    for (let i = 0; i < 12; i++) for (const z of [315.5, 317.95]) near(height(1007.6 + 3.06 * i, z), 13.06)
  })

  await t.test('The tiled ends have real folds, balcony slots and a clear stair landing', () => {
    const depth = (y) => hit([1016, y, 293], [-1, 0, 0])
    for (const y of [4, 8, 12.8]) near(depth(y), 8.68, 0.09)
    for (const y of [1.5, 6.3, 10.54]) assert.ok(depth(y) > 10.15)
    for (const z of [287.4, 298.4]) {
      const front = (y) => hit([1052, y, z], [-1, 0, 0])
      assert.ok(front(10.5) + 1.35 < front(6))
      assert.ok(front(10.5) + 0.44 < front(13.75))
    }
    near(hit([1007, 6, 300.7], [-1, 0, 0]), 3.9, 0.45)
    for (let i = 0; i < 24; i += 3) {
      const x = 1006 - (6.5 * (i + 0.5)) / 24,
        y = 4.12 * (1 + (i + 1) / 24)
      assert.ok(hit([x, y + 0.08, 300.57], [0, 1, 0]) > 2.03, `stair headroom at ${x}`)
    }
    const maps = new Set()
    root.traverse((o) => {
      if (o.material?.map?.isDataTexture) maps.add(o.material.map)
    })
    assert.equal(maps.size, 1)
    assert.deepEqual(
      plants.filter(([i, x]) => !i && x > 1064).map((a) => a[2]),
      [287, 294, 301],
    )
    for (const [, x, z] of plants) assert.ok(x >= 978 && x <= 1066 && z >= 244 && z <= 333)
  })

  await t.test('CW3 meets the gallery without the stair plinth clipping the north shoulder', () => {
    assert.deepEqual(edges, [
      {
        id: 'pca-cw3',
        kind: 'covered-walk',
        owner: 'CW3-CW3',
        point: [1042, 0, 278],
        width: 2.79,
        heading: 90,
      },
    ])
    const [
      {
        point: [x, , z],
        width,
      },
    ] = edges
    for (const d of [-0.95, -0.65, 0, 0.65, 0.95]) cross([x, z + d], [x + 4, z - 0.07 + d])
    for (const side of [-1, 1]) near(hit([x - 1, 0.076, z + side * 2], [0, 0, -side]), 2 - width / 2)
    cross([1108, 277], [1042, 278], [1037, 278], [1035, 281], [1017, 282])
    cross([1047, 246], [1047, 253], [1049.5, 263], [1049.5, 280], [1050, 296], [1046.3, 299])
  })

  await t.test('The destination leaves the road clear and frames the courtyard on a phone', () => {
    const [, name, u, v] = labels.find(([k]) => k === 'PCA')
    const car = landingAt(...point([u, v]), name)
    assert.equal(car.view, view)
    assert.equal(coreViews.PCA, view)
    assert.equal(floorAt(car.x, car.z), 0)
    const landing = walk.landing(0, 0, car, name)
    near(landing.x, view[0])
    near(landing.z, view[2])
    near(walk.cameraDistance(landing, landing.angle, 4, 2.6), 4)
    for (const [aspect, fov] of [
      [390 / 844, 93.5],
      [16 / 9, 52],
    ]) {
      const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
      camera.position.set(view[0] - 5.6, view[1] + 2.8, view[2])
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      for (const [x, z] of [
        [1007.44, 285.65],
        [1007.22, 299.46],
      ])
        for (const y of [2.72, 13.4]) {
          const corner = new Vector3(x, y, z).project(camera)
          assert.ok(Math.abs(corner.x) < 0.98 && Math.abs(corner.y) < 0.98 && corner.z < 1)
        }
    }
  })
})

test('Both traffic approaches and the east parking aisle have full car clearance', () => {
  for (const path of [
    [
      [989, 242],
      [1010, 241.2],
      [1020, 242.4],
      [1043, 241],
      [1064, 237],
    ],
    [
      [966, 272],
      [966.5, 295],
      [967.1, 326],
    ],
    [
      [1119.6, 255],
      [1121, 269.4],
      [1121, 288],
    ],
  ]) {
    const lane = route(path)
    for (let i = 0; i <= lane.length; i += 0.18) {
      const { x, z, angle } = lane.sample(i)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const dx of [-carWidth / 2, carWidth / 2])
        for (const dz of [-carLength / 2, 0, carLength / 2]) {
          const u = x + dx * Math.cos(angle) + dz * Math.sin(angle),
            v = z - dx * Math.sin(angle) + dz * Math.cos(angle)
          assert.equal(floorAt(u, v, 0), 0, `outside pavement ${u},${v}`)
        }
    }
  }
  const row = lotSpaces.filter(({ x, z }) => x > 1111 && x < 1116 && z > 264 && z < 282)
  assert.equal(row.length, 6)
  assert.equal(row.filter((b) => b.open).length, 2)
  const walk = walkingMap()
  for (const bay of row.filter((b) => b.open)) {
    assert.equal(nearby(bay.x, bay.z, true, 1), bay)
    const exit = walk.exit(bay)
    assert.ok(exit)
    assert.equal(
      trace(
        {
          mode: 'walk',
          points: [
            [exit.x, exit.z],
            [1108, exit.z],
            [1108, 277],
          ],
        },
        walk.floor,
      ),
      null,
    )
  }
})
