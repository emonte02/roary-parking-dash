import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt, fitsGarage, openGarageBay } from '../src/garages.js'
import { garages, nearby } from '../src/route.js'
import edges from '../src/sites/029-PPFAM/edges.json' with { type: 'json' }
import { PPFAM, view } from '../src/sites/029-PPFAM/plan.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const close = (a, b, tolerance = 0.05) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)

test('Frost Art Museum from Blue Garage, MARC and the lake', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  const context = {
    scale() {},
    fillText() {},
    fillRect() {},
    putImageData() {},
    createImageData: () => ({ data: new Uint8ClampedArray(0) }),
    createRadialGradient: () => ({ addColorStop() {} }),
  }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { frostMuseum, museumCourt } = await import('../src/sites/029-PPFAM/model.js')
  const { garden } = await import('../src/landscape.js')
  const root = new Group(),
    plants = garden()
  frostMuseum(root, plants.surveyed)
  museumCourt(root)
  batch(root)
  const foliage = plants.install(new Group())
  root.updateMatrixWorld(true)
  foliage.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  function both(...waypoints) {
    for (const points of [waypoints, waypoints.toReversed()])
      assert.deepEqual(trace({ mode: 'walk', points }, walk.floor), null)
  }
  function hit(x, y, z, dx, dy, dz) {
    return new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz).normalize()).intersectObject(
      root,
      true,
    )[0]?.point
  }
  const top = (x, z) => hit(x, 30, z, 0, -1, 0)?.y

  await t.test('The two canopies are lower than the main roof and all five roof lights rise above it', () => {
    assert.equal(groundPlans.PPFAM, PPFAM)
    for (const [x, z] of [
      [1253, 843],
      [1254, 879],
      [1220, 898],
      [1262.4, 813.2],
    ])
      close(top(x, z), 18.29)
    for (const [x, z] of [
      [1247.7, 855.6],
      [1265.5, 867.3],
    ])
      close(top(x, z), 16.46)
    close(top(1209, 898.2), 3.44)
    for (const [x, z] of [
      [1257, 824.5],
      [1257, 836.6],
      [1257, 848.7],
      [1243.6, 875.3],
      [1251, 882.6],
    ])
      assert.ok(top(x, z) > 19)
    close(hit(1270, 10, 834, -1, 0, 0).x, 1263.6)
    close(hit(1270, 2, 839, -1, 0, 0).x, 1261.5)
    close(hit(1270, 12, 888, -1, 0, 0).x, 1253.8, 0.18)
    assert.ok(hit(1270, 2, 888, -1, 0, 0).x < 1252)
    close((hit(1220, 2, 876, 1, 0, 0).x - hit(1220, 6, 876, 1, 0, 0).x) * Math.SQRT1_2, 3, 0.12)
    assert.equal(walk.floor(1253, 888), 0)
    assert.equal(walk.floor(1250, 888), null)
    assert.equal(walk.floor(1209, 898), null)
  })

  await t.test('The full MARC sidewalk is paved from the seam and open to the south curb', () => {
    assert.deepEqual(edges, [
      {
        id: 'marc-frost',
        kind: 'sidewalk',
        point: [1272.25, 0, 809],
        width: 3.6,
        heading: 0,
        owner: '029-PPFAM',
      },
    ])
    const [
      {
        point: [x, , z],
        width,
      },
    ] = edges
    for (const offset of [-width / 2 + 0.02, 0, width / 2 - 0.02]) {
      both([x + offset, z - 2], [x + offset, z + 2], [x + offset, 902.9])
      for (const v of [z + 0.02, 823, 859, 871, 893, 902.9]) {
        const y = hit(x + offset, 1, v, 0, -1, 0)?.y
        assert.ok(y > 0.01 && y < 0.08, 'paving at ' + [x + offset, v])
      }
    }
    for (const s of [-1, 1]) assert.equal(top(x + s * (width / 2 + 0.1), z + 0.1), undefined)
    both([1272.25, 911], [1272.25, 900], [1260, 903.1], [1252, 906.7])
  })

  await t.test('The garage diagonal and both shaded passages reach closed glass doors', () => {
    both(
      [1320, 850],
      [1320, 811],
      [1305.5, 811],
      [1305.5, 825],
      [1304.2, 827],
      [1274.5, 868],
      [1272.25, 871],
      [1267.5, 867.25],
      [1264.5, 865.4],
      [1262.45, 865.4],
    )
    both([1262.4, 819], [1262.4, 864.05], [1264.2, 865.4])
    both([1272.25, 812], [1266, 814], [1260, 814], [1251.1, 823], [1251.1, 859.15])
    both([1251, 843], [1248, 847], [1239, 851.5], [1246.4, 858.9], [1251.1, 859.15])
    close(hit(1262.35, 1.7, 837, 0, 1, 0).y, 3.76)
    close(hit(1263.6, 3, 867, 0, 1, 0).y, 13.47)
    close(hit(1242, 1, 854, 0, -1, 0).y, 0.055, 0.01)
    for (const [x, z] of [
      [1263.18, 862.44],
      [1250.34, 842.2],
      [1240.99, 857.11],
      [1268.1, 817.5],
      [1243.6, 822.45],
      [1267.17, 861.98],
      [1266.99, 851.78],
      [1266.68, 838.36],
      [1262.12, 869.43],
      [1266.65, 810.12],
    ])
      assert.equal(walk.floor(x, z), null, 'solid at ' + [x, z])
    for (const [x, z, s] of [
      [1261.48, 865.355, 1],
      [1252.1, 859.02, -1],
    ]) {
      for (const dz of [-0.5, 0.5]) {
        close(hit(x + s * 1.4, 1.55, z + dz, -s, 0, 0).x, x + 0.155 * s)
        assert.equal(walk.floor(x + s * 0.92, z + dz), 0)
        assert.equal(walk.floor(x + s * 0.3, z + dz), null)
      }
    }
  })

  await t.test('Named arrival frames the doors on a phone and the street flight clears the museum', () => {
    const [, name, u, v] = labels.find(([id]) => id === 'PPFAM')
    const car = landingAt(...point([u, v]), name)
    assert.equal(coreViews.PPFAM, view)
    assert.equal(car.view, view)
    assert.ok(onStreet(car.x, car.z))
    const start = walk.landing(...point([u, v]), car, name)
    assert.ok(Math.sin(start.angle) < -0.8)
    // The integration mesh continues this radial walk past the x=1277 cut.
    close(start.z, 870.9 + ((start.x - 1272) * 20.7) / 34, 0.24)
    close(walk.cameraDistance(start, start.angle, 4, 2.6), 4)
    both([start.x, start.z], [1272.25, 871], [1267.5, 867.25], [1262.45, 865.4])
    const eye = new Vector3(...view.slice(0, 3)),
      door = new Vector3(1261.5, 1.8, 865.4)
    for (const aspect of [390 / 844, 16 / 9]) {
      const camera = new PerspectiveCamera(55, aspect, 0.18, 420)
      camera.position.copy(eye)
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      for (const point of [door, new Vector3(1263.85, 13.9, 867.05)]) {
        const screen = point.clone().project(camera)
        assert.ok(Math.max(Math.abs(screen.x), Math.abs(screen.y), Math.abs(screen.z)) < 1)
      }
    }
    close(hit(...eye.toArray(), ...door.clone().sub(eye).toArray()).x, 1261.68, 0.12)
    for (const [length, height] of [
      [21.06, 18.71],
      [11.81, 4.34],
    ]) {
      const from = new Vector3(
        car.x - length * Math.sin(car.angle),
        height,
        car.z - length * Math.cos(car.angle),
      )
      const delta = new Vector3(car.x, 1, car.z).sub(from)
      const obstacle = hit(...from.toArray(), ...delta.toArray())
      assert.ok(!obstacle || obstacle.distanceTo(from) > delta.length())
      for (let i = 0; i <= 20; i++) {
        const at = from.clone().lerp(eye.clone().add(new Vector3(-1.9, 0.95, 0)), i / 20)
        at.y += 32 * Math.sin((Math.PI * i) / 20)
        assert.equal(hit(...at.toArray(), 0, 1, 0), undefined)
      }
    }
  })
})

test('Both lanes sweep around the gallery and the Blue Garage aisle still offers parking', () => {
  const g = garages.find((g) => g.number === 2)
  const bay = openGarageBay(g, { x: 1320, y: 0, z: 850 })
  assert.ok(bay.open && bay.target)
  for (let z = 818; z <= 850; z += 0.2) assert.ok(fitsGarage(1320, z, 0, 0))
  const points = [
    [1245, 919.4],
    [1254, 914.6],
    [1262, 911.5],
    [1272, 908.5],
    [1281, 906.7],
    [1293, 905.2],
  ]
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i],
      d = Math.hypot(u - x, v - z),
      dx = (u - x) / d,
      dz = (v - z) / d
    for (let t = 0; t <= d; t += 0.16)
      for (const lane of [-1.6, 1.6]) {
        const a = x + dx * t - dz * lane,
          b = z + dz * t + dx * lane
        assert.equal(nearby(a, b, false, 2.25), null)
        for (const f of [-carLength / 2, carLength / 2])
          for (const s of [-carWidth / 2, carWidth / 2])
            assert.equal(floorAt(a + dx * f - dz * s, b + dz * f + dx * s, 0), 0)
      }
  }
})
