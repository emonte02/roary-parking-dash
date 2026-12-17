import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, cyl } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import edges from '../src/sites/008-CASE/edges.json' with { type: 'json' }
import { CASE, caseX as X, caseZ as Z, lakeView, view } from '../src/sites/008-CASE/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

test('CASE from University Drive, the west lot and the lake', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const prior = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (prior === undefined) delete globalThis.document
    else globalThis.document = prior
  })
  const { computing } = await import('../src/sites/008-CASE/model.js')
  const model = new Group(),
    trunks = new Group(),
    shrubs = []
  computing(model, (kind, x, z, h) => {
    if (kind < 2) cyl(trunks, 0, x, h / 2, z, kind ? 0.32 : 0.19, h)
    else shrubs.push([x - X, z - Z, (h * (kind === 2 ? 1.57 : 1.72)) / 2])
  })
  batch(model)
  model.updateMatrixWorld(true)
  trunks.updateMatrixWorld(true)
  const walk = walkingMap(model, trunks)
  const ray = (x, y, z, dx, dy, dz) =>
    new Raycaster(new Vector3(X + x, y, Z + z), new Vector3(dx, dy, dz).normalize()).intersectObject(
      model,
      true,
    )[0]?.distance ?? Infinity
  function cross(points, car) {
    for (const path of [points, points.slice().reverse()]) {
      const blocked = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
      assert.equal(blocked, null, 'Blocked at ' + blocked)
    }
  }
  function local(points) {
    cross(points.map(([x, z]) => [X + x, Z + z]))
  }
  function paved(x, z) {
    assert.ok(ray(x, 0.135, z, 0, -1, 0) < 0.135, 'No local paving at ' + [x, z])
  }

  await t.test('The PG6 stair approach meets the west edge of the paved forecourt', () => {
    const {
      point: [x, , z],
      width,
    } = edges.find((e) => e.id === 'pg6-case-forecourt')
    for (const offset of [0, width / 2 - 0.02, 0.02 - width / 2]) {
      paved(x - X + 0.02, z - Z + offset)
      assert.equal(ray(x - X - 0.02, 0.15, z - Z + offset, 0, -1, 0), Infinity)
      cross([
        [x, z + offset],
        [1168.4, z + offset],
      ])
    }
  })

  await t.test('One low north marker leaves the lake approach open', () => {
    assert.ok(ray(14.41, 1, -46, 0, 0, 1) < 2)
    assert.ok(ray(14.41, 1.95, -46, 0, 0, 1) > 2.5)
    assert.ok(ray(15.9, 1, -46, 0, 0, 1) > 2.5)
    assert.ok(ray(-7.41, 1, 43, 0, 0, -1) > 1.3)
  })

  await t.test('The lab bay projects on the east only, from pavement to roof', () => {
    assert.equal(groundPlans.CASE, CASE)
    for (const z of [-26.55, -24.35, -22.1]) {
      assert.ok(ray(9, 1.8, z, 1, 0, 0) < 3.2)
      // Sample above the west door hardware at the southern return.
      assert.ok(ray(-9, 3.8, z, -1, 0, 0) > 4.3)
      assert.ok(ray(12.6, 6, z, 0, -1, 0) < 1.7)
      assert.equal(walk.floor(X + 12.45, Z + z), null)
      assert.equal(walk.floor(X - 12.45, Z + z), 0)
    }
    for (const z of [-28, -21]) assert.ok(ray(9, 1.8, z, 1, 0, 0) > 4.3)
    for (const [s, z] of [
      [-1, -21.43],
      [1, -18.43],
    ]) {
      local([
        [s * 4.25, -41],
        [s * 4.25, z],
        [s * 12.35, z],
      ])
      for (let x = 7; x < 12.6; x += 0.2) for (const offset of [-0.7, 0.7]) paved(s * x, z + offset)
    }
  })

  await t.test('Both lower door pairs are beyond the raised doors and inside the return walls', () => {
    for (const s of [-1, 1]) {
      for (const offset of [-0.52, 0, 0.52]) {
        const z = 29.85 + offset
        local([
          [s * 4.25, z],
          [s * 16.7, z],
        ])
        for (const y of [0.4, 1.7, 2.15]) {
          const depth = ray(s * 6, y, z, s, 0, 0)
          assert.ok(depth > 11.2 && depth < 11.6, 'Recessed ground doors')
        }
        assert.equal(walk.floor(X + s * 17.23, Z + z), null)
        assert.equal(walk.floor(X + s * 16.7, Z + z), 0)
        assert.equal(walk.floor(X + s * 16.7, Z + 34.5), null)
        assert.ok(ray(s * 6, 6, z, s, 0, 0) < 4.7, 'Upper doors end at the bridge')
        assert.ok(ray(s * 6, 6, z, s, 0, 0) > 4.4, 'Open raised portal')
      }
      const aisle = s < 0 ? -13.96 : 15.28
      local([
        [aisle, 56],
        [aisle, 29.85],
        [s * 16.7, 29.85],
      ])
      for (let z = 30; z < 55.6; z += 0.23) paved(aisle, z)
      for (const z of [28.47, 31.31]) assert.equal(walk.floor(X + s * 8.4, Z + z), null)
    }
  })

  await t.test('North stair returns through three curved treads and a single straight flight', () => {
    const surface = (x, z, y) => y - ray(x, y, z, 0, -1, 0)
    function treadAt(x, z, number) {
      const expected = (number * 4.4) / 24
      assert.ok(
        Math.abs(surface(x, z, expected + 0.35) - expected) < 0.01,
        'Nosing ' + number + ' at ' + [x, z],
      )
      assert.ok(Math.abs(walk.floor(X + x, Z + z, expected) - expected) < 0.03, 'Walking height ' + number)
    }
    const plinth = ray(0, 1.7, 1, 0, 0, 1)
    assert.ok(plinth > 4.8 && plinth < 5, 'Ground passage reaches the tiled plinth')
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) for (const u of [4.25, 6.38]) treadAt(s * u, 7.4 + i * 0.28, i + 1)
      for (let i = 0; i < 3; i++) {
        const r = 4.41 - i * 0.28
        for (const x of [0, s * 2.1]) treadAt(x, 6.5 + Math.sqrt(r * r - x * x), 8 + i)
      }
      for (let i = 0; i < 14; i++) treadAt(s * 0.68, 7.25 - i * 0.28, 11 + i)
      assert.ok(ray(s * 4.25, 1.7, 1, 0, 0, 1) > 10, 'Open view up each side')
      assert.equal(walk.floor(X + s * 4, Z + 2, 0), 0)
      assert.equal(walk.floor(X + s * 4, Z + 2, 4.4), 4.4)
      assert.equal(walk.floor(X + s * 5.45, Z + 8.12, 0.67), null, 'Middle handrail')
      assert.equal(walk.floor(X + s * 3.12, Z + 8, 1.8), null, 'Concrete blade wall')
      assert.equal(walk.floor(X + s * 1.22, Z + 10.4, 1.5), null, 'Curved step rail')
      assert.equal(walk.floor(X + s * 1.52, Z + 5.51, 3.18), null, 'Upper flight edge')
      assert.equal(walk.floor(X + s * 4.6, Z + 3.55, 4.4), null, 'Gallery rail')
      assert.equal(walk.floor(X + s * 10.28, Z + 2, 4.4), null, 'Closed side doors')
      assert.equal(walk.floor(X + s * 2.67, Z + 16.3, 1.28), null, 'Palm trunk')
      assert.equal(walk.floor(X + s * 4.25, Z + 19, 0), null, 'No lift through pavement')
    }
  })

  await t.test('Walk every lane to either gallery door and back under the north entrance', () => {
    for (const s of [-1, 1])
      for (const lane of [4.25, 6.38])
        for (const wing of [-1, 1]) {
          const path = [
            [s * lane, -4],
            [s * lane, 10.6],
            [s * 4.25, 12.4],
            [wing * 0.53, 12.4],
            [wing * 0.53, 2.25],
            [wing * 9.7, 2.25],
          ]
          const points = path.map(([x, z]) => [X + x, Z + z])
          for (const up of [true, false]) {
            let last = up ? 0 : 4.4
            const blocked = trace(
              { mode: 'walk', points: up ? points : points.slice().reverse(), y: last },
              (x, z, y) => {
                const h = walk.floor(x, z, y)
                if (h === null) return null
                assert.ok(Math.abs(h - y) < 0.16, 'Continuous rise at ' + [x, z])
                if (z > Z + 3.9 && z < Z + 7 && Math.abs(x - X) < 1) {
                  for (const height of [2.55, 5.6])
                    assert.equal(walk.cameraDistance({ x, z, y: h }, up ? Math.PI : 0, 8, height), 0)
                }
                last = h
                return h
              },
            )
            assert.equal(blocked, null, 'Blocked at ' + blocked)
            assert.equal(last, up ? 4.4 : 0)
          }
        }
  })

  await t.test('Reach the lifts from the passage and the side walks from the raised court', () => {
    local([
      [4.25, -49],
      [4.25, -3.55],
      [-2, -3.55],
      [-2, -4.3],
    ])
    assert.equal(walk.floor(X - 2, Z - 10.65), null, 'Closed planter on the old lift approach')
    local([
      [-4.25, 46],
      [-4.25, 0],
      [-6.1, -4],
      [-6.1, -10.7],
      [-4.25, -13],
      [-4.25, -49],
    ])
    for (const s of [-1, 1]) {
      const u = s * 4.25,
        side = s < 0 ? -9 : 12.18
      // Reach the covered side walks via the court exit. The continuous
      // seats now prevent crossing sideways through a palm bed at grade.
      const points = [
        [u, 18.3],
        [u, 27.96],
        [s * 6.36, 27.96],
        [s * 6.36, 26.5],
        [side, 26.5],
        [side, 8.4],
      ].map(([x, z]) => [X + x, Z + z])
      const h = (7 * 4.4) / 24
      assert.equal(trace({ mode: 'walk', points, y: h }, walk.floor), null)
      assert.equal(trace({ mode: 'walk', points: points.slice().reverse() }, walk.floor), null)
      assert.equal(walk.floor(X + s * 6.5, Z + 18.3, h), null)
      assert.equal(walk.floor(X + s * 6.5, Z + 18.3, 0), null)
      local([
        [u, 46],
        [u, 27],
        [s * 2.07, 27],
        [s * 2.07, 31.25],
      ])
    }
  })

  await t.test('The glass, planters, columns and flowering border leave usable lanes', () => {
    for (const s of [-1, 1]) {
      local([
        [s * 4.25, 57],
        [s * 4.25, 4],
      ])
      for (const [x, z, r] of shrubs)
        if (z > 38 && z < 44) assert.ok(Math.abs(x - s * 4.25) > r + 0.8, 'Lake walk foliage clearance')
    }
    local([
      [-9, 8.4],
      [-9, 21.6],
    ])
    local([
      [12.2, 2],
      [12.2, 27.8],
    ])
    for (let z = 2; z < 28; z += 0.24) for (const x of [11.81, 12.3, 12.8]) paved(x, z)
    for (const z of [6, 13.73, 21.17, 28.32]) assert.equal(walk.floor(X + 11.04, Z + z), null)
    assert.equal(walk.floor(X - 7, Z + 14), null)
    cross([
      [1217, 255.2],
      [1225, 255.2],
      [1245, 255.2],
    ])
  })

  await t.test('Drive the west bend, park, and reach the lower west door from the lake path', () => {
    for (const s of [-1, 1]) {
      const cap = (z) => 46 - ray(s * 46, 17.35, z, -s, 0, 0)
      assert.ok(Math.abs(cap(-7) - 41.05) < 0.3)
      assert.ok(Math.abs(cap(7.7) - 42.65) < 0.3)
    }
    const bend = route([
      [1111.06, 240.6],
      [1118.14, 251.05],
      [1120.43, 255.37],
      [1121.67, 262.16],
      [1121.3, 269.39],
      [1120.29, 294.57],
    ])
    for (let m = 0; m < bend.length; m += 0.19)
      for (const lane of [-1, 1]) {
        const { x, z, angle } = bend.sample(m, lane)
        const dx = Math.sin(angle) * lane,
          dz = Math.cos(angle) * lane
        assert.equal(nearby(x, z, false, 2.25), null)
        for (const l of [-carLength / 2, 0, carLength / 2])
          for (const w of [-carWidth / 2, carWidth / 2])
            assert.equal(floorAt(x + dx * l - dz * w, z + dz * l + dx * w, 0), 0)
        for (const [d, h] of [
          [21.06, 18.71],
          [11.81, 4.34],
          [14.04, 12.47],
          [10.37, 3.81],
        ])
          assert.ok(ray(x - X - dx * d, h, z - Z - dz * d, dx * d, 1 - h, dz * d) > Math.hypot(d, h - 1))
      }
    const car = nearby(1120.4, 269.39, true, 8)
    assert.ok(car?.open)
    for (let i = 0; i <= 40; i++) {
      const x = 1120.4 + ((car.x - 1120.4) * i) / 40
      const z = 269.39 + ((car.z - 269.39) * i) / 40
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
    }
    const exit = walk.exit(car)
    assert.ok(exit)
    cross(
      [
        [exit.x, exit.z],
        [1126, exit.z],
        [1126, 335.7],
        [1158.69, 335.7],
        [1158.69, 309.85],
        [1156, 309.85],
      ],
      car,
    )
  })

  await t.test('The crossing and the mural stay framed at both phone aspect ratios', () => {
    const [, name, x, z] = labels.find(([code]) => code === 'CASE')
    assert.equal(landingAt(...point([x, z]), name).view, view)
    const stop = walk.landing(X, Z, undefined, name)
    assert.equal(walk.cameraDistance(stop, stop.angle, 4, 2.6), 4)
    for (const [aspect, fov] of [
      [390 / 844, 93.44],
      [844 / 390, 52],
    ]) {
      const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
      for (const [lens, anchors] of [
        [
          view,
          [
            [-5, 13, -8],
            [5, 13, -8],
            [0, 8, -12],
          ],
        ],
        [
          lakeView,
          [
            [-4, 3.6, 31.35],
            [4, 3.6, 31.35],
            [0, 2.2, 37.7],
          ],
        ],
      ]) {
        camera.position.fromArray(lens)
        camera.lookAt(...lens.slice(3))
        camera.updateMatrixWorld()
        for (const [u, h, v] of anchors) {
          const anchor = new Vector3(X + u, h, Z + v)
          const delta = anchor.clone().sub(camera.position)
          const distance = ray(lens[0] - X, lens[1], lens[2] - Z, delta.x, delta.y, delta.z)
          assert.ok(Math.abs(distance - delta.length()) < 0.4, 'Facing the intended surface')
          const q = anchor.project(camera)
          assert.ok(Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && Math.abs(q.z) < 1)
        }
      }
    }
  })
})
