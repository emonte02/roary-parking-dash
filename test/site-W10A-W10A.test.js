import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { lotSpaces, nearby } from '../src/route.js'
import { at, W10A, view, yaw } from '../src/sites/W10A-W10A/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function near(actual, target, tolerance = 0.025) {
  assert.ok(Math.abs(actual - target) < tolerance, `${actual} vs ${target}`)
}

test('West 10A, on the north edge of Lot 29', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ scale() {}, fillRect() {}, fillText() {} }) }),
  }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const { rotcHall } = await import('../src/sites/W10A-W10A/model.js')
  const root = new Group()
  rotcHall(root)
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const cast = ([x, z], y, direction) =>
    new Raycaster(new Vector3(x, y, z), direction).intersectObject(root, true)[0]
  const top = (p, height = 10) => cast(p, height, new Vector3(0, -1, 0))?.point.y
  const front = (u, y) => cast(at(u, 1.8), y, new Vector3(-s, 0, -c))?.distance
  function both(points) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null, JSON.stringify(path))
  }

  await t.test('low deck, two western projections, ten south bays and four west bays', () => {
    assert.equal(groundPlans.W10A, W10A)
    assert.equal(W10A.length, 1)
    for (const p of [
      [178.2, 470.9],
      [194, 477],
      [211.6, 471.2],
    ])
      near(top(p), 4.46)
    for (const p of [at(3.4, -8.15), at(10.7, -9.6)]) near(top(p), 5.51)
    assert.equal(top([202, 487]), undefined, 'keep the shed detached')
    assert.equal(walk.floor(194, 477), null)
    for (let j = 0; j <= 10; j++) {
      near(front(j * 3.67, 1.4), 1.63)
      assert.equal(walk.floor(...at(j * 3.67, 0.5)), null)
    }
    for (let j = 0; j <= 4; j++) {
      const hit = cast(at(-2, -j * 3.67), 1.4, new Vector3(c, 0, -s))
      near(hit.distance, 1.83)
    }
    near(front(5, 1.45), 1.97)
    near(front(23.05, 1.45), 2.055)
    near(front(23.05, 0.65), 1.97)
    assert.equal(walk.floor(...at(5, 0.19)), null)
    assert.equal(walk.floor(...at(5, 0.3)), 0)
  })

  await t.test('the hood shelters only the first opening and all four groups have real returns', () => {
    near(top(at(1.8, 1)), 3)
    assert.equal(top(at(5.5, 1)), undefined)
    for (const u of [1.04, 8.2, 9.16, 11.7, 12.46]) {
      near(front(u, 1.36), 2.12)
      near(front(u, 2.59), u === 1.04 ? 0.5 : 1.97)
      near(top(at(u, 0.46), 1), 0.05)
      assert.equal(walk.floor(...at(u, 0.16)), 0)
      assert.equal(walk.floor(...at(u, 0)), null)
    }
    near(cast(at(38.7, -13.85), 1.4, new Vector3(-c, 0, s)).distance, 2.32)
    near(top([214, 469.25], 1), 0.05)
    assert.equal(walk.floor(...at(36.7, -13.85)), null)
    assert.equal(walk.floor(...at(36.86, -13.85)), 0)
    for (const z of [-6.5, -8.4, -10.3]) {
      assert.equal(walk.floor(...at(37.5, z)), null)
      assert.equal(walk.floor(...at(38.6, z)), 0)
    }
  })

  await t.test('approach the closed doors from the aisle, landing and field in both directions', () => {
    both([[185.7, 502], [185.7, 495], [184.25, 492], [184.25, 486.1], at(8.68, 0.48)])
    both([at(1.04, 0.48), [177.7, 486], [188.6, 485.6], at(11.96, 0.48)])
    both([
      [197, 489.2],
      [194, 489.2],
      [193, 485.5],
      [188.6, 485.6],
    ])
    both([
      [177.7, 486],
      [174.15, 486],
      [174.15, 467.3],
      [201, 466],
      [215, 466],
      [215, 469.2],
      at(37.25, -13.85),
    ])
    both([[216, 482], [216, 469.2], at(37.25, -13.85)])
  })

  await t.test('named arrival, phone framing and both northbound drive cameras', () => {
    const [, name, u, v] = namedPlaces.find(([id]) => id === 'W10A')
    const pin = point([u, v])
    const car = landingAt(...pin, name)
    assert.equal(coreViews.W10A, view)
    assert.equal(car.view, view)
    const foot = walk.landing(...pin, car, name)
    near(foot.x, view[0])
    near(foot.z, view[2])
    assert.equal(walk.cameraDistance(foot, foot.angle, 4, 2.6), 4)
    const eye = new Vector3(...view.slice(0, 3))
    const aim = new Vector3(...view.slice(3)).sub(eye).normalize()
    const sign = new Vector3(189, 2.87, 483.83).sub(eye)
    assert.ok(aim.angleTo(sign) < Math.atan((Math.tan((26 * Math.PI) / 180) * 390) / 844))
    const hit = new Raycaster(eye, sign.clone().normalize()).intersectObject(root, true)[0]
    near(hit.distance, sign.length(), 0.18)

    for (const portrait of [false, true]) {
      for (const blend of [0, 0.5, 1]) {
        const zoom = portrait ? 1.62 - blend * 0.39 : 1.08
        const distance = (13 - 3.4 * blend) * zoom
        const height = (11.55 - 8.02 * blend) * zoom
        for (let z = 550; z >= 494; z -= 0.5) {
          const camera = new Vector3(186, height, z + distance)
          const ray = new Vector3(186, 1.2, z).sub(camera)
          assert.equal(
            new Raycaster(camera, ray.clone().normalize(), 0, ray.length()).intersectObject(root, true)
              .length,
            0,
          )
        }
        const start = new Vector3(
          car.x - distance * Math.sin(car.angle),
          height,
          car.z - distance * Math.cos(car.angle),
        )
        for (let step = 0; step <= 56; step++) {
          const t = step / 20
          const a = Math.min(1, t / 1.18)
          const mix = a * a * (3 - 2 * a)
          const p = start.clone().lerp(eye.clone().add(new Vector3(-2 * t, t, 0)), mix)
          assert.ok(p.y + revealLift(view, mix) > (top([p.x, p.z], 50) ?? 0) + 0.2)
        }
      }
    }
  })

  await t.test('sweep the turn from Lot 29 into a playable bay and exit on foot', () => {
    const aisle = 186.1
    // Occupancy changes when the campus survey adds stalls. Line up
    // with an actual vacancy in the row opposite the studios.
    const bay = lotSpaces
      .filter(({ x, z, open, use }) => open && !use && x > 190 && x < 197 && z > 493 && z < 512)
      .sort((a, b) => Math.abs(a.z - 501) - Math.abs(b.z - 501))[0]
    assert.ok(bay, 'open east-row space in Lot 29')
    assert.equal(nearby(aisle + 4, bay.z, true, 8), bay)
    const check = (x, z, angle) => {
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const d of [-carLength / 2, 0, carLength / 2])
        for (const w of [-carWidth / 2, carWidth / 2]) {
          const u = x + Math.sin(angle) * d + Math.cos(angle) * w
          const v = z + Math.cos(angle) * d - Math.sin(angle) * w
          assert.ok(onStreet(u, v))
          assert.equal(walk.floor(u, v), 0)
        }
    }
    const radius = 4
    for (let z = 549; z >= bay.z + radius; z -= 0.2) check(aisle, z, Math.PI)
    for (let j = 0; j <= 60; j++) {
      const turn = (Math.PI * j) / 120
      check(aisle + radius * (1 - Math.cos(turn)), bay.z + radius * (1 - Math.sin(turn)), Math.PI - turn)
    }
    for (let j = 0; j <= 30; j++) {
      const t = j / 30
      check(aisle + radius + t * (bay.x - aisle - radius), bay.z, Math.PI / 2 + t * (bay.angle - Math.PI / 2))
    }
    const exit = walk.exit(bay)
    assert.ok(exit && walk.floor(exit.x, exit.z, 0, bay) === 0)
  })
})
