import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { INV1, innovationFloor, site, view } from '../src/sites/048-INV1/plan.js'
import { nearby } from '../src/route.js'
import { revealLift } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
import { drive } from './drive.js'

function close(value, expected, tolerance = 0.035) {
  assert.ok(Math.abs(value - expected) < tolerance, value + ' expected near ' + expected)
}

test('048 Innovation 1 exterior and arrival', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { innovationOne } = await import('../src/sites/048-INV1/model.js')
  const root = new Group()
  innovationOne(root)
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  const point = (u, y, v) => {
    const [x, z] = site(u, v)
    return new Vector3(x, y, z)
  }
  function ray(a, b) {
    const v = b.clone().sub(a),
      distance = v.length()
    return new Raycaster(a, v.normalize(), 0, distance).intersectObject(root, true)[0]
  }
  const top = (u, v, y = 40) => ray(point(u, y, v), point(u, -0.1, v))?.point.y
  function both(points, mode = 'walk', floor = walk.floor) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode, points: path }, floor, drive), null, mode + ' ' + path)
  }
  await t.test('The floating slab has four glazed levels above both sides of the court', () => {
    assert.equal(groundPlans.INV1, INV1)
    assert.equal(coreViews.INV1, view)
    close(top(51, 13), 28.05)
    close(top(14, 4), 31.025)
    close(top(55, 26), 4.5)
    close(top(-3, 13), 4.5)
    close(top(105, 15), 28.05)
    close(top(0, 11), 28.8)
    close(ray(point(76, 1, 11), point(76, 35, 11)).point.y, 8)
    for (const y of [10, 15, 20, 25]) {
      for (const [a, b, d] of [
        [[60, y, 32], [60, y, -4], 9.2],
        [[60, y, -5], [60, y, 30], 5],
        [[-7, y, 12], [120, y, 12], 7],
        [[113, y, 12], [0, y, 12], 5.8],
      ])
        close(ray(point(...a), point(...b)).distance, d)
    }
    for (const y of [13.1, 17.85, 22.6]) close(ray(point(52, y, 26), point(52, y, 21)).distance, 3.03)
    const glass = ray(point(52, 15, 26), point(52, 15, 21)).object
    const { width, height, data } = glass.material.map.image
    assert.ok(width <= 4096 && height === 1 && glass.material.map.generateMipmaps)
    // Count distinct printed masks, independent of the base tint of a bay.
    const masks = new Set()
    for (let i = 0; i < 66; i++)
      masks.add(Array.from({ length: 48 }, (_, j) => Number(data[(i * 48 + j) * 4] > 100)).join(''))
    assert.equal(masks.size, 7)
  })
  await t.test(
    'Five staggered supports and the raked entrance stop walkers but allow passage between',
    () => {
      for (const [u, v] of [
        [81.1, 19.8],
        [83.1, 4.8],
        [94, 6.7],
        [100.6, 8.6],
        [100.6, 20.6],
      ]) {
        assert.equal(walk.floor(...site(u, v)), null)
        close(ray(point(u + 2, 1.6, v), point(u, 1.6, v)).distance, 1.5)
        close(ray(point(u + 2, 7.9, v), point(u, 7.9, v)).distance, 1.5)
      }
      for (const v of [4.3, 18.6]) {
        const edge = 70.55 - (v - 10.65) * 0.0875
        close(ray(point(78, 1.5, v), point(66, 1.5, v)).distance, 78 - edge)
        assert.equal(walk.floor(...site(edge - 0.1, v)), null)
        assert.equal(walk.floor(...site(edge + 0.65, v)), 0)
      }
      for (const v of [9.2, 10.2, 11.1, 12.1]) {
        both([site(75, 25), site(75, v), site(71.45, v)])
        assert.equal(walk.floor(...site(70.7, v)), null)
        close(ray(point(75, 1.6, v), point(68, 1.6, v)).distance, 4.4, 0.16)
      }
      for (const u of [72.6, 75, 78.9]) {
        both([site(u, 29), site(u, -1)])
        for (const y of [0.25, 1.7, 5.8]) assert.equal(ray(point(u, y, 29), point(u, y, -1)), undefined)
      }
      both([site(75, 25), site(87, 25), site(87, 15), site(105, 15)])
      for (const x of [72.7, 75.5, 78.5]) {
        const [a, b] = site(x, 11),
          [c, d] = site(x, 0)
        for (const [dist, h] of [
          [8, 5.6],
          [5.65, 2.55],
        ])
          close(walk.cameraDistance({ x: a, z: b, y: 0 }, Math.atan2(c - a, d - b), dist, h), dist)
      }
    },
  )
  await t.test('The camera can pull back from the promenade to both Lot 1 driving views', () => {
    for (const portrait of [true, false]) {
      for (const chase of [0, 1]) {
        const zoom = portrait ? 1.62 - chase * 0.39 : 1.08
        const road = new Vector3(1534.8, (11.55 - chase * 8.02) * zoom, 179 + (13 - chase * 3.4) * zoom)
        let last = road
        for (let i = 1; i <= 140; i++) {
          const remaining = i * 0.02
          const t = Math.min(1, remaining / 1.18)
          const mix = t * t * (3 - 2 * t)
          const arrival = new Vector3(view[0] - 2 * remaining, view[1] + remaining, view[2])
          const camera = road.clone().lerp(arrival, mix)
          camera.y += revealLift(view, mix)
          assert.equal(ray(last, camera), undefined)
          assert.equal(ray(camera, camera.clone().add(new Vector3(0, 5, 0))), undefined)
          last = camera
        }
      }
    }
  })
  await t.test('West aisle, offered bay, foot landing and the five-metre promenade join', () => {
    for (const x of [1534.52, 1534.8, 1535.08])
      both(
        [
          [x, 186],
          [x, 155],
        ],
        'drive',
      )
    const slot = nearby(1534.8, 179, true, 12)
    close(slot.x, 1541.31)
    close(slot.z, 179.07)
    const car = { x: 1534.8, z: 179, angle: Math.PI }
    const exit = walk.exit(car)
    const trail = [
      [exit.x, exit.z],
      [1532.85, 189.8],
      [1542.85, 188.22],
      [1549.45, 189.78],
      [1555.66, 194.89],
      [1565.5, 200.3],
      [1631.9, 133.9],
      site(75, 25),
      site(76, 10.65),
      site(71.45, 10.65),
    ]
    both(trail, 'walk', (x, z, y) => walk.floor(x, z, y, car))
    const landing = walk.landing(1629, 105, car, 'Innovation 1')
    assert.ok(Math.abs(landing.x + landing.z - 1765.8) < 1)
    both([[landing.x, landing.z], site(75, 24), site(76, 2)])
    for (const [x, z] of [
      [1589.8, 63.5],
      ...[-2.45, 0, 2.45].map((n) => [1631.9 + n * Math.SQRT1_2, 133.9 + n * Math.SQRT1_2]),
    ]) {
      close(ray(new Vector3(x, 1, z), new Vector3(x, -0.1, z)).point.y, 0.08)
    }
    for (let v = 3.1; v < 29.8; v += 0.5) close(top(76, v, 1), 0.08)
  })
  await t.test('The low roof shelters a walk at the service end and a shallow storefront recess', () => {
    both([site(-8, 28), site(5, 28), site(17.1, 28)])
    close(ray(point(8, 1, 28), point(8, 6, 28)).point.y, 3.9)
    close(top(8, 28, 2), 0.08)
    close(top(8, 28), 4.5)
    assert.equal(walk.floor(...site(8, 26.4)), null)
    assert.equal(walk.floor(...site(18, 28)), null)
    close(ray(point(53, 1, 32), point(53, 1, 28)).distance, 2.7)
    close(ray(point(53, 4, 32), point(53, 4, 28)).distance, 2.2)
  })
  await t.test('Service stair has four reachable treads and an isolated dock', () => {
    both([site(-12, 17.7), site(-5.35, 17.7)])
    close(top(-6, 23), 0.64)
    assert.equal(walk.floor(...site(-6, 23)), null)
    const x = -5.8
    for (let j = 0; j < 4; j++) close(top(x, 9 + j * 0.31, 1), 0.16 * (j + 1))
    for (const [start, step, y0] of [
      [8, 0.05, 0],
      [12.5, -0.05, 0.64],
    ]) {
      let y = y0
      for (let i = 0; i <= 90; i++) {
        const p = site(x, start + i * step)
        const result = innovationFloor(...p, y)
        y = result === undefined ? walk.floor(...p, y) : result
        assert.ok(Number.isFinite(y))
      }
      close(y, 0.64 - y0)
    }
    for (const u of [-6.87, -4.84]) assert.equal(innovationFloor(...site(u, 11), 0.64), null)
    assert.equal(innovationFloor(...site(x, 11), 0), null)
  })
})
