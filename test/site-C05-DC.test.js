import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { floorAt, fitsGarage } from '../src/garages.js'
import { lotSpaces, nearby } from '../src/route.js'
import { DC, view } from '../src/sites/C05-DC/plan.js'
import { labels, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const east = { x: 983.1, z: 619, angle: 0.28 }
// Turn toward the western stall before selecting Park. A due-north
// approach would swing the rear corner through the adjacent sedan.
const west = { x: 916, z: 639.75, angle: 2.15 }
const close = (a, b, e = 0.03) => assert.ok(Math.abs(a - b) < e, `${a} should be within ${e} of ${b}`)

// Project the two cars on both pairs of axes, including mirror width.
function gap(a, b) {
  const radius = (car, axis) =>
    (carLength * Math.abs(Math.cos(car.angle - axis)) + carWidth * Math.abs(Math.sin(car.angle - axis))) / 2
  return Math.max(
    ...[a.angle, a.angle + Math.PI / 2, b.angle, b.angle + Math.PI / 2].map(
      (axis) =>
        Math.abs((b.x - a.x) * Math.sin(axis) + (b.z - a.z) * Math.cos(axis)) -
        radius(a, axis) -
        radius(b, axis),
    ),
  )
}

test('C05 office wing, drum, side doors and parking approaches survive campus batching', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { duplicatingCenter } = await import('../src/sites/C05-DC/model.js')
  const { glazing } = await import('../src/materials.js')
  const scene = new Group()
  const plants = []
  duplicatingCenter(scene, (...args) => plants.push(args), [], new Set())
  batch(scene)
  scene.updateMatrixWorld(true)
  const map = walkingMap(scene)
  assert.equal(groundPlans.DC, DC)

  function hit(from, to) {
    const p = new Vector3(...from)
    const d = new Vector3(...to).sub(p)
    const length = d.length()
    return new Raycaster(p, d.normalize(), 0, length).intersectObject(scene, true)[0]
  }
  const height = (x, z, y = 12) => hit([x, y, z], [x, -1, z])?.point.y

  await t.test('Separate roofs, projecting fan, open return and two rows of three paired lights', () => {
    close(height(954, 619), 4.39)
    close(height(970, 640), 4.39)
    close(height(963, 643.1), 5.17)
    close(height(965, 647.1), 4.98, 0.07)
    assert.equal(height(971, 629), undefined)
    for (const x of [951.4, 955, 958.6, 967.4, 971, 974.6]) {
      for (const dx of [-0.24, 0.24]) {
        const light = hit([x + dx, 1.53, 650], [x + dx, 1.53, 643])
        assert.equal(light?.object.material, glazing, `sash at ${x + dx}`)
        const hood = hit([x + dx, 2.96, 650], [x + dx, 2.96, 643])
        assert.ok(hood.distance < light.distance - 0.87)
      }
      assert.notEqual(hit([x, 1.53, 650], [x, 1.53, 643]).object.material, glazing)
    }
    for (const z of [636.88, 642.48]) {
      assert.equal(hit([979, 1.6, z + 0.19], [975, 1.6, z + 0.19])?.object.material, glazing)
      assert.ok(hit([979, 2.96, z], [976.7, 2.96, z]))
    }
  })

  function walk(points, car) {
    for (const path of [points, points.toReversed()]) {
      assert.equal(
        trace({ points: path, mode: 'walk' }, (x, z, y) => map.floor(x, z, y, car)),
        null,
      )
    }
  }
  await t.test('Both sides of each landing meet the walks and the door leaves stop the player', () => {
    for (const side of [-1, 1]) {
      close(height(963 + side * 1.17, 648.45, 1), 0.046, 0.005)
      close(height(977.6, 639.82 + side * 0.74, 1), 0.048, 0.005)
      walk([
        [963 + side * 0.83, 650],
        [963 + side * 0.83, 646.42],
      ])
    }
    for (const [outside, inside] of [
      [
        [963, 646.45],
        [963, 645.76],
      ],
      [
        [975.87, 639.92],
        [975.26, 639.92],
      ],
      [
        [949.45, 639.6],
        [950.21, 639.6],
      ],
      [
        [949.45, 637.35],
        [950.21, 637.35],
      ],
      [
        [949.23, 626.5],
        [950.14, 626.5],
      ],
      [
        [948.7, 621.5],
        [949.27, 621.5],
      ],
    ]) {
      assert.equal(map.floor(...outside), 0)
      assert.equal(map.floor(...inside), null)
    }
    assert.equal(hit([963, 1.7, 650], [963, 1.7, 646]), undefined)
    close(hit([963.26, 1.5, 649], [963.26, 1.5, 644]).point.z, 645.6)
    close(hit([980, 1.6, 639.92], [973, 1.6, 639.92]).point.x, 975.25)
    assert.ok(plants.every(([, x, z]) => x > 964 && x < 968 && z < 634))
  })

  await t.test('Free Drive returns to the aisle after parking. Clear the bumper before crossing', () => {
    const a = map.exit(east),
      b = map.exit(west)
    close(a.x, 984.97)
    close(a.z, 618.46)
    close(b.x, 914.93)
    close(b.z, 638.12)
    walk(
      [
        [a.x, a.z],
        [984.09, 615.38],
        [980.28, 615.1],
        [974.26, 616.85],
        [970.45, 617.95],
        [971.77, 623.24],
        [974.29, 631.36],
        [977.89, 634.31],
        [978.44, 634.54],
        [977.71, 639.98],
        [975.87, 639.92],
      ],
      east,
    )
    walk(
      [
        [b.x, b.z],
        [912.5, 639.75],
        [913.55, 642.92],
        [916, 655.8],
        [928.2, 655.9],
        [932.34, 652.61],
        [939.31, 651.28],
        [948.37, 650.41],
        [956.38, 651.2],
        [962.9, 653.31],
        [963, 648.5],
        [963, 646.45],
      ],
      west,
    )
    walk([
      [940.47, 609.51],
      [947.79, 612.38],
      [948, 621.5],
      [948, 626.5],
      [948.02, 638.63],
      [949.4, 638.63],
    ])
    walk([
      [1001.51, 667.76],
      [991.06, 662.26],
      [982.14, 659.12],
      [968.85, 654.03],
      [962.9, 653.31],
      [963, 646.45],
    ])
  })

  await t.test(
    'Named landing and both phone shapes look through the opening without clipping the visor',
    () => {
      const [, name, u, v] = labels.find(([code]) => code === 'DC')
      const car = landingAt(...point([u, v]), name)
      assert.equal(car.view, view)
      assert.equal(coreViews.DC, view)
      const foot = map.landing(954, 631, car, name)
      close(foot.x, 965.8)
      close(foot.z, 655)
      walk(
        [
          [foot.x, foot.z],
          [962.9, 653.31],
          [963, 648.5],
          [963, 646.45],
        ],
        car,
      )
      for (const aspect of [390 / 844, 844 / 390]) {
        const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
        for (const time of [0, 1.18, 2.8]) {
          const eye = [view[0] - time * 2, view[1] + time, view[2]]
          camera.position.set(...eye)
          camera.lookAt(...view.slice(3))
          camera.updateMatrixWorld()
          for (const x of [962.22, 963.78]) {
            const door = [x, 1.57, 645.83]
            const p = new Vector3(...door).project(camera)
            assert.ok(Math.max(Math.abs(p.x), Math.abs(p.y)) < 0.95)
            assert.equal(hit(eye, door), undefined)
          }
        }
      }
    },
  )

  await t.test('Both parking offers leave a full car on the road and both camera arms clear', () => {
    for (const [approach, bayX, bayZ, length, angle] of [
      [east, 989.16, 619.04, 24, east.angle],
      [west, 922.18, 639.08, 18, Math.PI],
    ]) {
      const { x, z } = approach
      const bay = nearby(x, z, true, 8)
      const occupied = lotSpaces.filter((b) => !b.open && Math.hypot(x - b.x, z - b.z) < 14)
      for (let i = 0; i <= 100; i++) {
        const f = i / 100
        const pose = {
          x: x + f * (bay.x - x),
          z: z + f * (bay.z - z),
          angle: approach.angle + f * (bay.angle - approach.angle),
        }
        for (const other of occupied)
          assert.ok(gap(pose, other) > 0.09, 'Parking sweep at ' + [other.x, other.z])
      }
      close(bay.x, bayX)
      close(bay.z, bayZ)
      assert.ok(!bay.use)
      const s = Math.sin(angle),
        c = Math.cos(angle)
      for (let d = 0; d <= length; d += 0.2) {
        const a = x + d * s,
          b = z + d * c
        assert.equal(floorAt(a, b), 0)
        assert.ok(fitsGarage(a, b, angle, 0))
        assert.equal(nearby(a, b, false, 2.25), null)
        for (const side of [-carWidth / 2, carWidth / 2])
          for (const end of [-carLength / 2, carLength / 2])
            assert.ok(onStreet(a + side * c + end * s, b - side * s + end * c))
        for (const [arm, h] of [
          [21.06, 18.71],
          [11.81, 4.34],
          [14.04, 12.47],
          [10.37, 3.81],
        ])
          assert.equal(hit([a - arm * s, h, b - arm * c], [a, 1, b]), undefined)
      }
    }
    for (const bay of lotSpaces.filter((b) => b.x > 973 && b.x < 978 && b.z > 613 && b.z < 630))
      assert.notEqual(nearby(bay.x, bay.z, true, 1), bay)
  })
})
