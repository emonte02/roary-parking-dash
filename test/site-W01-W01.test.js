import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { sculpture } from '../src/sites/W01-W01/model.js'
import { at, view, W01 } from '../src/sites/W01-W01/plan.js'
import { namedPlaces, point, clearVerge } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

function close(a, b, tolerance = 0.035) {
  assert.ok(Math.abs(a - b) < tolerance, a + ' expected near ' + b)
}

test('W01 Sculpture + Art Foundation', async (t) => {
  const root = new Group(),
    planting = []
  sculpture(root, (...args) => planting.push(args))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function pos(u, y, v) {
    const [x, z] = at(u, v)
    return new Vector3(x, y, z)
  }
  function hit(a, b) {
    const direction = b.clone().sub(a)
    return new Raycaster(a, direction.clone().normalize(), 0, direction.length()).intersectObject(
      root,
      true,
    )[0]
  }
  const top = (u, v, y = 12) => hit(pos(u, y, v), pos(u, -1, v))?.point.y
  function both(points, mode = 'walk', floor = walk.floor) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ points: path, mode }, floor, drive), null, mode + ' ' + path)
  }
  await t.test('Ridge, both slopes, low L and open southeast notch', () => {
    assert.equal(groundPlans.W01, W01)
    assert.equal(coreViews.W01, view)
    close(top(12, 12.225), 5.46)
    for (const v of [0.45, 24]) close(top(12, v), 4.22)
    for (const [u, v] of [
      [48, 4],
      [49, 22],
      [57, 7],
    ])
      close(top(u, v), 3.63)
    assert.equal(top(57, 18), undefined)
    for (const [u, v] of [
      [14.6, 3.1],
      [37.3, 3.15],
      [22.4, 14.9],
      [37.2, 18.35],
    ]) {
      assert.ok(top(u, v) > 5.8)
      // A side probe below the downhill curb catches floating roof plant.
      assert.ok(hit(pos(u + 1.6, top(u, v + 0.92) + 0.06, v + 0.6), pos(u, top(u, v + 0.92) + 0.06, v + 0.6)))
    }
    assert.equal(planting.length, 1)
    const [[kind, x, z, h]] = planting
    assert.equal(kind, 0)
    assert.ok(Math.hypot(x - 317, z - 992) < 0.6 && h > 4 && clearVerge(x, z, 0))
  })

  await t.test('Reach every closed door and shutter, with real jambs and a solid wall beyond', () => {
    for (const [stations, side] of [
      [[3.1, 13, 16.2], (a, d) => [-d, a]],
      [[7.4, 23.6, 41.7], (a, d) => [a, 24.45 + d]],
      [[4.3, 13.35, 20.15], (a, d) => [46.1 + d, a]],
      [[8.9, 12.25, 21.4, 29.25, 41.8], (a, d) => [a, -d]],
      [[10.65], (a, d) => [59 + d, a]],
      [[5.2], (a, d) => [55.45 - d, a]],
    ]) {
      for (const u of stations) {
        const pt = (d, y = 1.63) => {
          const [x, z] = side(u, d)
          return pos(x, y, z)
        }
        const path = [1.8, 0.48].map((d) => at(...side(u, d)))
        both(path)
        assert.equal(walk.floor(...at(...side(u, 0.16))), null)
        close(hit(pt(1), pt(-1)).distance, 1.14)
        const height = hit(pt(0.8, 2.5), pt(-1, 2.5)).distance
        close(height, [41.7, 41.8, 4.3, 20.15, 8.9].includes(u) ? 0.94 : 0.8)
        close(top(...side(u, 0.45), 1), 0.075)
      }
    }
    for (const [x, z] of [
      [1, 1],
      [29, 19],
      [57, 6],
      [34.5, 25],
      [39.74, 26.5],
      [13, 25],
      [51.14, 18.4],
      [53, 12.4],
      [49, 0.1],
    ])
      assert.equal(walk.floor(...at(x, z)), null)
  })

  await t.test('Walk around the return and between the posts in both camera modes', () => {
    for (const u of [47.6, 49.8]) {
      both([at(u, 28), at(u, 1.3), at(54.8, 1.3), at(54.8, 5.2)])
      for (const v of [4, 11, 16, 22]) {
        const p = pos(u, 0, v)
        close(top(u, v, 1), 0.078)
        assert.ok(hit(pos(u, 1.5, v), pos(u, 6, v)).point.y >= 3.27)
        for (const [distance, height] of [
          [8, 5.6],
          [5.65, 2.55],
        ]) {
          const angle = Math.atan2(pos(u, 0, 0).x - p.x, pos(u, 0, 0).z - p.z)
          const d = walk.cameraDistance(p, angle, distance, height)
          const camera = pos(u, 1.3 + ((height - 1.3) * d) / distance, v + d)
          assert.equal(hit(pos(u, 1.3, v), camera), undefined)
        }
      }
    }
    for (const v of [14.2, 17, 20.15, 22.5]) both([at(60, v), at(46.7, v)])
    for (const v of [12.45, 18.4, 24.27]) {
      assert.equal(walk.floor(...at(51.14, v)), null)
      assert.ok(hit(pos(53, 1.75, v), pos(51, 1.75, v)))
    }
    both([at(2, 27.3), at(45, 27.3)])
  })

  await t.test('Swept turn at the west drive, south frontage, parking and exit', () => {
    both(
      [
        [296.25, 976],
        [296.25, 964],
        [296.56, 962.37],
        [297.2, 961.3],
        [298.7, 960.55],
        [300, 960.3],
        [322, 960.3],
      ],
      'drive',
    )
    both(
      [
        [306, 960.6],
        [354, 960.3],
        [370, 960.2],
      ],
      'drive',
    )
    both(
      [
        [319, 995.5],
        [348, 994.65],
      ],
      'drive',
    )
    const bay = nearby(268.5, 1028.33, true, 12)
    assert.ok(bay && !bay.use)
    both(
      [
        [268.5, bay.z],
        [bay.x, bay.z],
      ],
      'drive',
    )
    const exit = walk.exit(bay)
    assert.ok(exit)
    both(
      [
        [exit.x, exit.z],
        [268.5, exit.z],
        [268.5, 1014.8],
        [272, 1014.8],
        [272, 995.4],
        [296, 995.4],
        [296, 982.3],
        [299.65, 982.3],
      ],
      'walk',
      (x, z, y) => walk.floor(x, z, y, bay),
    )
  })

  await t.test('Named view, foot approach and phone and landscape driving transitions', () => {
    const [, name, ...pin] = namedPlaces.find(([code]) => code === 'W01')
    const stop = landingAt(...point(pin), name)
    assert.equal(stop.view, view)
    assert.equal(drive(stop.x, stop.z, 0, stop.angle), 0)
    const landing = walk.landing(...point(pin), stop, name)
    assert.ok(landing)
    both([
      [landing.x, landing.z],
      [345, 995],
      [342.6, 995],
      [342.6, 990.6],
    ])
    for (const phone of [true, false])
      for (const chase of [0, 1]) {
        const zoom = phone ? 1.62 - chase * 0.39 : 1.08
        const dist = (13 - chase * 3.4) * zoom
        const eye = new Vector3(
          stop.x - dist * Math.sin(stop.angle),
          (11.55 - chase * 8.02) * zoom,
          stop.z - dist * Math.cos(stop.angle),
        )
        let last = eye
        for (let i = 1; i <= 120; i++) {
          const time = i * 0.02,
            t = Math.min(1, time / 1.18),
            blend = t * t * (3 - 2 * t)
          const camera = eye.clone().lerp(new Vector3(view[0] - time * 2, view[1] + time, view[2]), blend)
          camera.y += revealLift(view, blend)
          assert.equal(hit(last, camera), undefined)
          last = camera
        }
      }
  })
})
