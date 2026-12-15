import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { at, view, W7, yaw } from '../src/sites/W07-W07/plan.js'
import { clearVerge, namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const [, name, ...pin] = namedPlaces.find(([code]) => code === 'W7')
const close = (a, b, tolerance = 0.03) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)

test('North road, parking aisle and turn toward West 7 fit the convertible', () => {
  const stop = landingAt(...point(pin), name)
  assert.equal(stop.view, view)
  assert.equal(coreViews.W7, view)
  assert.equal(floorAt(stop.x, stop.z, 0), 0)
  const turn = route([
    [274, 566.5],
    [288, 566.5],
    [295, 566.5],
    [299, 567.4],
    [301, 569.5],
    [302, 573],
    [302, 580],
    [302, 588],
  ])
  const aisle = route([
    [312, 564],
    [304, 564],
    [299, 563],
    [297, 560],
    [296.8, 553],
  ])
  for (const path of [turn, aisle]) {
    for (let d = 0; d <= path.length; d += 0.12) {
      const { x, z, angle } = path.sample(d)
      assert.equal(nearby(x, z, false, 2.25), null)
      assert.equal(floorAt(x, z, 0), 0)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + c * u + s * v, z - s * u + c * v), 'curb at ' + d)
    }
  }
})

test('West 7 exterior after campus batching', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
  const { westSeven } = await import('../src/sites/W07-W07/model.js')
  const scene = new Group(),
    palms = []
  westSeven(scene, (kind, x, z) => {
    assert.equal(kind, 0)
    assert.ok(clearVerge(x, z, 0))
    palms.push([x, z])
  })
  assert.equal(palms.length, 2)
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const from = (u, y, v) => {
    const [x, z] = at(u, v)
    return new Vector3(x, y, z)
  }
  const ray = (a, b) =>
    new Raycaster(a, b.clone().sub(a).normalize(), 0, a.distanceTo(b)).intersectObject(scene, true)[0]
  const top = (u, v, height = 13) => ray(from(u, height, v), from(u, 0, v))?.point.y
  const floor = (u, v) => walk.floor(...at(u, v))
  const cross = (points, car) => {
    const check = (x, z, y) =>
      palms.some(([a, b]) => Math.hypot(x - a, z - b) < 0.59) ? null : walk.floor(x, z, y, car)
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, check), null, JSON.stringify(path))
  }

  await t.test('Continuous pitched roof with two raised covers toward the south', () => {
    assert.equal(groundPlans.W7, W7)
    assert.equal(W7.length, 1)
    close(top(0, 6), 8.4)
    for (const s of [-1, 1]) {
      close(top(s * 12.24, 10), 4.34)
      close(top(s * 6, 26), 6.38)
      assert.equal(top(s * 13, 20), undefined)
    }
    for (const v of [14.7, 27.4]) {
      close(top(0, v), 8.86)
      for (const d of [-1.9, 1.9]) close(top(0, v + d), 8.4)
    }
    close(ray(from(1, 7.2, 34), from(1, 7.2, 29)).distance, 3.5)
    close(ray(from(0, 1.4, 34), from(0, 1.4, 29)).distance, 3.5)
    assert.equal(floor(0, 30.8), null)
  })

  await t.test('Two inset bay faces, west pedestrian door, side doors and solid piers', () => {
    for (const u of [-5.1, 5]) {
      for (const dx of [-1.46, 0, 1.46]) close(ray(from(u + dx, 1.6, -1), from(u + dx, 1.6, 1)).distance, 1.2)
      close(ray(from(u, 3.24, -1), from(u, 3.24, 1)).distance, 1)
      assert.equal(floor(u, -0.27), 0)
      assert.equal(floor(u, -0.15), null)
      cross([at(u, -2), at(u, -0.27)])
    }
    for (const u of [-3.25, 0, 3.25, 8]) {
      close(ray(from(u, 1.6, -1), from(u, 1.6, 1)).distance, 1)
      assert.equal(floor(u, -0.28), null)
    }
    close(ray(from(-7.55, 1.3, -1), from(-7.55, 1.3, 1)).distance, 1.14)
    assert.equal(floor(-7.55, -0.2), null)
    for (const [s, v] of [
      [-1, 10.4],
      [1, 16.25],
    ]) {
      close(ray(from(s * 14, 1.5, v), from(s * 12, 1.5, v)).distance, 1.72)
      close(top(s * 13, v, 1), 0.048)
      assert.equal(floor(s * 12.78, v), 0)
      assert.equal(floor(s * 12.58, v), null)
      assert.equal(floor(s * 12.78, v + 1), null)
    }
    cross([at(-12.78, 10.4), at(-13.5, 10.4), at(-13.5, 32), at(14, 32), at(14, 16.25), at(12.78, 16.25)])
  })

  await t.test('Walks from the road and the parked car reach the paved threshold', () => {
    for (const u of [-7.55, -5.1, 0, 5]) {
      let pavement = false
      for (let v = -0.5; v >= -5; v -= 0.1) {
        if (onStreet(...at(u, v))) {
          pavement = true
          break
        }
        assert.ok(top(u, v, 1) > 0, 'gap before apron at ' + [u, v])
      }
      assert.ok(pavement)
    }
    const arrival = walk.landing(...point(pin), null, name)
    close(arrival.angle, yaw)
    assert.equal(walk.cameraDistance(arrival, arrival.angle, 4, 2.6), 4)
    const approach = [[300, 580], [300, 590], at(-3, -2), at(-7.55, -2), at(-7.55, -0.45)]
    cross([[arrival.x, arrival.z], ...approach])
    const car = nearby(296.8, 553, true, 8)
    assert.ok(car && !car.use)
    const exit = walk.exit(car)
    assert.ok(exit)
    const aisle = exit.x > car.x ? 306 : 296.8
    cross([[exit.x, exit.z], [aisle, exit.z], [aisle, 560], [301, 566], [300, 574], ...approach], car)
  })

  await t.test('Both bays stay visible on phone and both driving cameras clear the approach', () => {
    for (const aspect of [390 / 844, 844 / 390]) {
      const cam = new PerspectiveCamera(52 + Math.max(0, (1.1 - aspect) * 65), aspect, 0.18, 420)
      cam.position.set(view[0] - 2.36, view[1] + 1.18, view[2])
      cam.lookAt(...view.slice(3))
      cam.updateMatrixWorld(true)
      for (const u of [-6.68, 6.58])
        for (const y of [0.1, 3.18]) {
          const p = from(u, y, 0).project(cam)
          assert.ok(p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1)
        }
      for (const mode of [0, 1]) {
        const zoom = aspect < 0.78 ? 1.62 - mode * 0.39 : 1.08
        const d = (13 - mode * 3.4) * zoom,
          h = (11.55 - mode * 8.02) * zoom
        for (let z = 572; z <= 588; z += 0.5)
          assert.equal(ray(new Vector3(302, h, z - d), new Vector3(302, 1, z)), undefined)
      }
    }
  })
})
