import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { floorAt, fitsGarage } from '../src/garages.js'
import { southeast } from '../src/plan-ring.js'
import { nearby } from '../src/route.js'
import { AHC2, origin, view } from '../src/sites/021A-AHC2/plan.js'
import seam from '../src/sites/021A-AHC2/edges.json' with { type: 'json' }
import { healthLink } from '../src/sites/CW5-CW5/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const world = (u, v) => southeast(origin, [[[u, v]]])[0][0]
function at(u, v, y) {
  const [x, z] = world(u, v)
  return [x, y, z]
}
function near(a, b, tolerance = 0.04) {
  assert.ok(Math.abs(a - b) < tolerance, `Expected ${b}, got ${a}`)
}

test('Academic Health Center 2 exterior and access', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({
        scale() {},
        ...canvasPaths,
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
  const { ahc2 } = await import('../src/sites/021A-AHC2/model.js')
  const { garden } = await import('../src/landscape.js')
  const { glazing } = await import('../src/materials.js')
  const scene = new Group(),
    building = new Group(),
    plants = garden()
  scene.add(building)
  ahc2(building, plants.plant)
  batch(building)
  const foliage = plants.install(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(building, foliage)
  const hit = (from, dir, root = building) =>
    new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, 100).intersectObject(
      root,
      true,
    )[0]
  const height = (x, z) => 40 - (hit([x, 40, z], [0, -1, 0])?.distance ?? Infinity)
  function paved(x, z) {
    const h = hit([x, 0.5, z], [0, -1, 0])
    assert.ok(h && h.distance < 0.49 && h.distance > 0.4, `Missing paving at ${x},${z}`)
  }
  function cross(...path) {
    for (const points of [path, path.toReversed()]) {
      const blocked = trace({ mode: 'walk', points }, walk.floor)
      assert.equal(blocked, null, `Blocked at ${blocked} on ${JSON.stringify(path)}`)
    }
  }

  await t.test('Separate roof volumes and the asymmetric laboratory windows', () => {
    assert.equal(groundPlans.AHC2, AHC2)
    for (const [u, v, y] of [
      [19, 13, 25.9],
      [57, 5, 30.15],
      [6, 15, 29.38],
      [46, 10, 29.38],
      [32, 7, 25.9],
      [38, -8, 5.15],
    ])
      near(height(...world(u, v)), y)
    const normal = [-1, 0, 1]
    for (const y of [11.14, 15.41]) {
      for (let i = -2; i <= 2; i++) {
        const u = 20.1 + i * 6.32
        assert.equal(hit(at(u + 1.8, -5, y), normal).object.material, glazing)
        assert.notEqual(hit(at(u + 2.9, -5, y), normal).object.material, glazing)
        assert.notEqual(hit(at(u + 1.8, -5, y + 8.54), normal).object.material, glazing)
      }
    }
    for (const y of [6.87, 11.14, 15.41, 19.68, 23.95]) {
      for (const x of [1440.99, 1443.53]) assert.equal(hit([x, y, 408], [0, 0, -1]).object.material, glazing)
      assert.notEqual(hit([1442.26, y, 408], [0, 0, -1]).object.material, glazing)
    }
  })
  await t.test('The full bridge end intersects the upper wall, with a clear walk at grade', () => {
    // Measure the solid behind the cladding, including both shoulders of the diagonal elbow.
    for (let j = 0; j <= 40; j++) {
      const x = 1448.35 + j / 10
      for (const y of [9.1, 11.1, 13.1]) {
        const hits = new Raycaster(new Vector3(x, y, 408), new Vector3(0, 0, -1), 0, 10).intersectObject(
          building,
          true,
        )
        const wall = hits.find((h) => !h.object.isInstancedMesh)
        assert.ok(wall && wall.point.z > 399.9, `Gap on bridge at ${x},${y}`)
      }
    }
    assert.deepEqual(seam, [
      {
        id: 'ahc1-ahc2',
        kind: 'sidewalk',
        point: [1444, 0, 410.5],
        width: 8,
        owner: '021-AHC1',
        heading: 180,
      },
    ])
    const [
      {
        point: [x, , z],
        width,
      },
    ] = seam
    for (const u of [x - width / 2 + 0.01, x, x + width / 2 - 0.01]) paved(u, z - 0.01)
    for (const u of [1444, 1447.68]) {
      cross([u, 408], [u, 421])
      for (const y of [1.75, 2.6]) assert.ok((hit([u, y, 408], [0, 0, 1])?.distance ?? Infinity) > 13)
    }
    for (const u of [1448.01, 1450, 1452.99]) paved(u, 404.97)
    // Stay on the open side of the shared supports and pavement.
    cross([1457.25, 406.7], [1457.25, 404.4], [1465.05, 396.6], [1466.16, 394.6], [1464.2, 392.3])
    cross([1453.5, 406], [1458, 406.9], [1464, 408.2])
    cross([1450.35, 410], [1450.35, 405], world(55.4, 14.87))
    assert.equal(walk.floor(...world(54.45, 14.87)), null)
    assert.equal(walk.floor(1459.3, 404.67), null)
  })
  await t.test('Approaches from Chemistry wrap around the corner and reach the court under the slab', () => {
    cross(...healthLink, world(-6.65, 17.6))
    cross(healthLink.at(-1), [1412, 353.4], [1420, 345], [1427.5, 337.5], [1432, 332.5])
    cross(
      [1394.6, 359],
      [1398.8, 363.1],
      [1403.92, 367.2],
      world(-2.2, 24.6),
      world(2.4, 24.6),
      world(2.4, 23.98),
    )
    cross(world(-2.2, 24.6), world(46.7, 24.6), world(46.7, 29.2), [1438.4, 408.6], [1444, 408.6])
    for (const [u, v] of [
      [-5.6, 17.6],
      [2.4, 23],
      [15, 22.97],
      [37, -10.9],
      [3.46, 26.12],
      [12.91, 26.04],
      [19.21, 30.65],
    ])
      assert.equal(walk.floor(...world(u, v)), null, `Expected obstacle ${u},${v}`)
    for (let u = 0; u < 47.6; u += 0.4) {
      paved(...world(u, 24.6))
      near(hit(at(u, 24.6, 1.7), [0, 1, 0]).distance, 2.43)
    }
    for (let j = 0; j < 14; j++) paved(...world(3.38 + j * 3.15, 28.7))
    for (let j = 0; j < 8; j++) assert.equal(walk.floor(...world(3.46 + j * 6.3, 26.12)), null)
    for (const u of [33.32, 45.76]) {
      cross(world(u, -14), world(u, -11.78))
      assert.equal(walk.floor(...world(u, -11)), null)
    }
  })

  await t.test('Both lanes, the service turn and parking aisle clear the full sedan', () => {
    function drive(x, z, y, angle) {
      if (!fitsGarage(x, z, angle, y) || nearby(x, z, false, 2.25)) return null
      const c = Math.cos(angle),
        s = Math.sin(angle)
      for (const dx of [-carWidth / 2, carWidth / 2]) {
        for (const dz of [-carLength / 2, 0, carLength / 2]) {
          const u = x + c * dx + s * dz,
            v = z - s * dx + c * dz
          if (floorAt(u, v, y) === null || nearby(u, v, false, 1.04)) return null
        }
        const nose = hit([x + c * dx, 1.1, z - s * dx], [s, 0, c])
        if (nose && nose.distance < carLength / 2) return null
      }
      return 0
    }
    const circle = [
      [1480.7, 334],
      [1480.85, 354],
      [1482.1, 369.58],
      [1483.6, 391],
      [1483.55, 410],
      [1482.45, 420.47],
      [1481, 428],
    ]
    for (const path of [
      ...[-1.6, 1.6].map((lane) => circle.map(([x, z]) => [x + lane, z])),
      [
        [1481, 336],
        [1479, 343],
        [1475, 347],
        [1464, 355],
        [1460, 361],
        [1461, 369],
      ],
      [
        [1483, 407],
        [1483, 396],
        [1485, 392],
        [1489, 390],
        [1497, 389.4],
        [1504, 388],
      ],
      [
        [1506, 416],
        [1506, 412],
        [1505, 409],
        [1503, 407.23],
        [1499.75, 407.23],
      ],
    ])
      for (const points of [path, path.toReversed()])
        assert.equal(trace({ mode: 'drive', points }, null, drive), null)
    const stall = nearby(1499.75, 407.23, true, 1)
    assert.ok(stall && walk.exit(stall))
    cross(
      [1499.75, 407.23],
      [1495.5, 407],
      [1495.5, 397.5],
      [1488, 397.5],
      [1474, 397.5],
      [1470, 403],
      [1469, 411],
      [1451, 411],
      [1450.4, 406],
      world(55.4, 14.87),
    )
  })
  await t.test('Named arrival keeps both ends of the lettering on a phone in either orientation', () => {
    const [, name, x, z] = labels.find(([code]) => code === 'AHC2')
    const pin = point([x, z])
    assert.deepEqual(landingAt(...pin, name).view, view)
    const p = walk.landing(...pin, undefined, name)
    near(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    for (const aspect of [390 / 844, 844 / 390]) {
      for (const reveal of [0, 1.18, 2.8]) {
        const cam = new PerspectiveCamera(
          52 + (reveal ? Math.max(0, (1.1 - aspect) * 65) : 0),
          aspect,
          0.18,
          420,
        )
        const from = [view[0] - 2 * reveal, view[1] + reveal, view[2]]
        cam.position.set(...from)
        cam.lookAt(...view.slice(3))
        cam.updateMatrixWorld()
        for (const v of [2.45, 6.3, 10.15])
          for (const y of [27.99, 28.98]) {
            const letter = new Vector3(...at(58.49, v, y))
            const pos = letter.clone().project(cam)
            assert.ok(Math.abs(pos.x) < 1 && Math.abs(pos.y) < 1 && pos.z < 1)
            const d = letter.sub(cam.position)
            near(hit(from, d.toArray(), scene).distance, d.length())
          }
      }
    }
  })
})
