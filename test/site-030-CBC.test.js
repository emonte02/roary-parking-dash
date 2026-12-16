import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt } from '../src/garages.js'
import { lotSpaces, nearby } from '../src/route.js'
import edges from '../src/sites/030-CBC/edges.json' with { type: 'json' }
import { CBC, balcony, cbcFloor, stairs, stairPoint, view } from '../src/sites/030-CBC/plan.js'
import { labels, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function near(actual, target, tolerance = 0.04) {
  assert.ok(Math.abs(actual - target) <= tolerance, `${actual} differs from ${target}`)
}

test('College of Business Complex, both courts and their approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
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
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
  const { businessComplex } = await import('../src/sites/030-CBC/model.js')
  const { garden } = await import('../src/landscape.js')
  const scene = new Group(),
    root = new Group(),
    plants = garden(),
    trees = []
  scene.add(root)
  businessComplex(root, (...args) => {
    if (args[0] < 2) trees.push(args)
    plants.surveyed(...args)
  })
  batch(root)
  const foliage = plants.install(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  const hit = (p, d) =>
    new Raycaster(new Vector3(...p), new Vector3(...d).normalize(), 0, 100).intersectObject(root, true)[0]
      ?.distance ?? Infinity
  const top = (x, z) => 30 - hit([x, 30, z], [0, -1, 0])
  function cross(...route) {
    for (const points of [route, route.slice().reverse()]) {
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null, JSON.stringify(points))
    }
  }
  await t.test('The two survey outlines share one walk map with a raised west link', () => {
    assert.equal(groundPlans.CBC, CBC)
    assert.equal(coreViews.CBC, view)
    near(top(849, 361), 10.55)
    near(top(896, 388), 10.55)
    near(top(824, 404), 10.57)
    near(top(878, 424), 15.8)
    near(top(901, 429), 15.8)
    near(top(829.7, 374), 10.51)
    near(hit([829.7, 1, 374], [0, 1, 0]), 3.59)
    near(hit([854, 1, 370], [0, 1, 0]), 3.65)
    assert.ok(top(858, 391) < 0.15)
    for (const [x, z] of [
      [836, 359],
      [890, 396],
      [826, 397],
      [865, 424],
      [901, 428],
      [842, 367],
      [887, 380],
      [863, 415],
    ])
      assert.equal(walk.floor(x, z), null, `solid ${x},${z}`)
    // The glass end is cut back beneath the cantilever.
    assert.equal(walk.floor(903.6, 428.4), 0)
    assert.ok(hit([903.6, 1, 429], [0, 1, 0]) > 6)
    near(hit([913, 1.6, 428.4], [-1, 0, 0]), 11.3, 0.1)
    near(hit([858.6, 1.65, 372], [0, 0, -1]), 4.26, 0.1)
    near(hit([882, 1.6, 380], [1, 0, 0]), 4.97, 0.1)
    near(hit([863, 1.7, 409], [0, 0, 1]), 5.78, 0.1)
  })
  await t.test('The grade-level court doors have a paved approach clear of posts', () => {
    // One short ingress walk for each grouping, from inside the gallery.
    for (const [x, z, dx, dz] of [
      ...[842, 855.7, 858.7, 861.5, 870.4, 872.9, 875.7, 883.8].map((x) => [
        x,
        368.05 - (x - 829.65) * 0.01656,
        0,
        1,
      ]),
      ...[369.1, 380, 389.8, 392.2, 399.1].map((z) => [887 + (z - 367.1) * 0.016, z, -1, 0]),
      ...[407, 399.2, 386.5].map((z) => [835.4 + (z - 412.95) * 0.169, z, 1, 0]),
      ...[878.6, 872.3, 866.2, 860.1, 854, 847.8, 841.8, 838.8].map((x) => [
        x,
        412.95 + (x - 835.4) * 0.06635,
        0,
        -1,
      ]),
    ]) {
      const approach = (d) => [x + dx * d, z + dz * d]
      cross(approach(2.2), approach(0.88))
      const [u, v] = approach(1)
      assert.ok(hit([u, 1, v], [0, -1, 0]) < 1, `paving at ${x},${z}`)
      near(hit([u, 1.6, v], [-dx, 0, -dz]), 0.835, 0.06)
      assert.equal(walk.floor(x, z), null)
    }
    // Follow the driveway and the existing diagonal spur to the south doors.
    for (const [x, z, from] of [
      [835.3, 430.98, [835.3, 434]],
      [883.75, 430.19, [884.9, 434.6]],
    ]) {
      cross(from, [x, z + 0.7])
      near(hit([x + 0.48, 1.6, z + 1], [0, 0, -1]), 0.835)
      for (const offset of [-0.65, 0, 0.65]) near(hit([x + offset, 1, z + 0.59], [0, -1, 0]), 0.965, 0.01)
      assert.equal(walk.floor(x, z), null)
    }
    cross([891.4, 404.15], [890, 406], [887.7, 409])
  })
  await t.test('The long slots, stair sign, palm rows and pools stay distinct', () => {
    // At the slit the projecting sandblasted panel returns to the glass.
    for (let i = 0; i < 11; i++) {
      const z = 406.2 - 3.55 - 3.04 * i
      const x = 900.1 - ((406.2 - z) * 0.85) / 54.75
      near(hit([x + 1, 2, z], [-1, 0, 0]), 0.917)
      if (i < 10) near(hit([x + 1, 2, z - 1.5], [-1, 0, 0]), 0.871)
    }
    for (let i = 0; i < 17; i++) {
      const x = 812.3 + 22.55 + 3.08 * i,
        z = 431.35 - ((x - 812.3) * 1.5) / 92.85
      near(hit([x, 7, z + 1], [0, 0, -1]), 0.917)
    }
    assert.equal(
      root.getObjectsByProperty('isMesh', true).filter((o) => o.material.map && !o.isInstancedMesh).length,
      2,
    )
    const palms = trees.filter(([kind, x, z]) => kind === 0 && x > 832 && x < 882 && z > 370 && z < 387)
    assert.equal(new Set(palms.map(([, , z]) => Math.round((z - 375) / 3.65))).size, 3)
    for (const [, x, z] of trees) assert.equal(walk.floor(x, z), null)
    for (const [x, z] of [
      [865, 396.35],
      [876, 400.6],
      [895, 407.95],
    ]) {
      assert.equal(walk.floor(x, z), null)
      near(top(x, z), 0.373)
    }
    cross([891.4, 404.15], [889, 405.35], [887.7, 409])
    cross([883, 371], [858, 392.5], [856, 396.5], [845, 410.5], [838, 411.5])
    cross([856, 397.4], [876, 405.8], [890, 411], [911, 420], [918.5, 421])
  })
  await t.test('Both stairways follow the treads and reject side entry, rails and the rear lip', () => {
    for (const s of stairs) {
      for (const side of s.centerRail ? [-0.95, 0.95] : [0]) {
        const points = [stairPoint(s, side, s.run + 1), stairPoint(s, side, -1.03)]
        const floor = (x, z, y) => {
          const h = cbcFloor(x, z, y, 0.4)
          return h === undefined ? walk.floor(x, z, y) : h
        }
        assert.equal(trace({ mode: 'walk', points }, floor), null)
        assert.equal(trace({ mode: 'walk', points: points.slice().reverse(), y: balcony }, floor), null)
        for (let i = 0; i < s.count; i++) {
          const p = stairPoint(s, side, ((i + 0.5) * s.run) / s.count)
          const y = balcony * (1 - (i + 0.5) / s.count)
          near(cbcFloor(...p, y, 0.4), y)
          near(top(...p), y, balcony / s.count / 2 + 0.01)
        }
        // A continuous balcony rail must not intersect an otherwise valid landing.
        const [x, z] = stairPoint(s, side, 0.15)
        for (const h of [0.36, 0.96, 1.68])
          assert.ok(hit([x, balcony + h, z], [-Math.sin(s.yaw), 0, -Math.cos(s.yaw)]) > s.landing - 0.05)
        assert.equal(cbcFloor(...points[1], 0, 0.4), null)
        assert.equal(cbcFloor(...stairPoint(s, side, -s.landing + 0.1), balcony, 0.4), null)
      }
      assert.equal(cbcFloor(...stairPoint(s, s.half, 0), balcony, 0.4), null)
      if (s.centerRail) assert.equal(cbcFloor(...stairPoint(s, 0, s.run / 2), balcony / 2, 0.4), null)
    }
    assert.equal(cbcFloor(858, 391, 0, 0.4), undefined)
  })
  await t.test('Parking, arcade and shared walks reach the door thresholds in both directions', () => {
    cross([806, 373], [818, 373], [830, 374], [837, 373], [837, 369.6], [842, 369.5], [842, 369])
    cross([836, 369.6], [879, 368.9], [885.1, 369], [885.5, 390], [886, 395])
    cross([858.6, 372.6], [858.6, 368.7])
    cross([882, 380], [886.1, 380])
    cross([860, 402], [860, 409], [863, 413.7])
    cross([909, 434], [909, 428.4], [903.6, 428.4])
    cross([917.5, 340], [917.5, 346], [918.5, 414], [918.5, 423])
    cross([909, 438], [909, 426], [905, 418], [890, 411])
    cross([918.5, 440], [918.5, 425], [917.5, 420])
    cross([820, 438], [820, 434], [814, 434], [809.5, 433], [812.1, 399], [814, 378], [814, 373])
    cross([819.1, 343], [819, 355], [819.5, 372], [823, 373], [836, 373])
    assert.deepEqual(
      edges.map((e) => [e.id, ...e.point, e.width, e.heading, e.owner]),
      [
        ['zeb-cbc', 917.5, 0, 342, 3.2, 0, '030-CBC'],
        ['rb-cbc', 918.5, 0, 435, 3.6, 180, '030-CBC'],
        ['cbc-mango', 909, 0, 435, 4, 180, '052-MANGO'],
      ],
    )
    for (const {
      point: [x, , z],
      width,
      heading,
    } of edges) {
      const dz = heading === 0 ? 1 : -1
      for (const side of [-1, 0, 1]) {
        const u = x + side * (width / 2 - 0.45)
        cross([u, z - 2], [u, z + 2])
        near(hit([u, 1, z + 0.1 * dz], [0, -1, 0]), 0.947)
      }
      near(hit([x - 3, 0.03, z + 0.1 * dz], [1, 0, 0]), 3 - width / 2)
    }
  })
  await t.test('The named stop and parking aisle keep camera and vehicle clear', () => {
    const [, name, u, v] = labels.find(([id]) => id === 'CBC')
    const car = landingAt(...point([u, v]), name)
    assert.deepEqual(car.view, view)
    const pos = walk.landing(...point([u, v]), undefined, name)
    near(pos.x, view[0])
    near(pos.z, view[2])
    assert.equal(walk.cameraDistance(pos, pos.angle, 4, 2.6), 4)
    for (const [x, z, angle] of [
      [car.x, car.z, car.angle],
      [806, 373, Math.PI],
      [929, 370, 0],
      [853, 436, Math.PI / 2],
    ]) {
      for (const [distance, height] of [
        [13, 11.55],
        [9.6, 3.53],
      ]) {
        for (const zoom of [1.08, 1.23, 1.62]) {
          const direction = [-Math.sin(angle) * distance, height, -Math.cos(angle) * distance]
          assert.ok(hit([x, 1, z], direction) > Math.hypot(...direction) * zoom, 'drive camera')
        }
      }
    }
    for (const aspect of [390 / 844, 16 / 9]) {
      const camera = new PerspectiveCamera(52 + Math.max(0, (1.1 - aspect) * 65), aspect, 0.18, 420)
      camera.position.set(...view.slice(0, 3))
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      for (const p of [
        [905, 12, 429],
        [902.9, 2, 428.4],
      ]) {
        const projected = new Vector3(...p).project(camera)
        assert.ok(Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1, JSON.stringify(projected))
      }
    }
    const park = lotSpaces.find((b) => b.x === 804.2 && b.z === 422.94)
    assert.ok(park.open)
    const exit = walk.exit({ ...park, y: 0 })
    assert.ok(exit)
    cross([exit.x, exit.z], [810.9, 423], [812.1, 399], [814, 378], [814, 373])
    function drive(x, z, y, angle) {
      if (!fitsGarage(x, z, angle, y) || nearby(x, z, false, 2.25)) return null
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      for (const s of [-carWidth / 2, carWidth / 2]) {
        for (const along of [-carLength / 2, 0, carLength / 2]) {
          const a = x + s * dz + along * dx,
            b = z - s * dx + along * dz
          if (floorAt(a, b, y) === null) return null
          const parked = nearby(a, b, false, 2.5)
          if (parked) {
            const c = Math.cos(parked.angle),
              s = Math.sin(parked.angle),
              u = a - parked.x,
              v = b - parked.z
            if (Math.abs(c * u - s * v) < carWidth / 2 && Math.abs(s * u + c * v) < carLength / 2) return null
          }
        }
      }
      return 0
    }
    // Swing into the vacant bay, checking mirrors and bumpers through the turn.
    const turn = Array.from({ length: 37 }, (_, i) => {
      const a = (i * Math.PI) / 72
      return [799.4 - 4.8 * Math.cos(a), park.z - 4.8 + 4.8 * Math.sin(a)]
    })
    for (const points of [
      [...turn, [park.x, park.z]],
      [
        [928, 340],
        [929.1, 394],
        [930.4, 408],
        [932, 414],
      ],
      [
        [809, 344],
        [808, 360],
        [806, 373],
        [805, 392],
        [804, 408],
      ],
      [
        [837, 436.6],
        [864, 435.9],
      ],
      [
        [796, 423],
        [804.2, 422.94],
      ],
    ])
      assert.equal(trace({ mode: 'drive', points }, null, drive), null, JSON.stringify(points))
  })
})
