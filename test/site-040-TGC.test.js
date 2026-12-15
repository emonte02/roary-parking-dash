import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby, route } from '../src/route.js'
import { WSTC, view } from '../src/sites/040-TGC/plan.js'
import { namedPlaces, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const [, name, ...pin] = namedPlaces.find(([code]) => code === 'WSTC')
const car = landingAt(...point(pin), name)
const close = (actual, target, tolerance = 0.025) =>
  assert.ok(Math.abs(actual - target) <= tolerance, `${actual} outside ${target} ± ${tolerance}`)

test('040 · parking aisle, bend from the east drive and available surface stall', () => {
  assert.equal(car.view, view)
  assert.equal(coreViews.WSTC, view)
  const clearance = (x, z, angle) => {
    assert.equal(nearby(x, z, false, 2.25), null)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2])
        assert.ok(drivable(x + u * c + v * s, z - u * s + v * c), 'curb at ' + [x, z])
  }
  // The integration release points east. Also check the active named spawn
  // independently so the building works before and after the shared edit.
  for (let i = 0; i <= 610; i++) clearance(406 + i / 10, 482.5, Math.PI / 2)
  for (let i = 0; i <= 100; i++)
    clearance(car.x + (Math.sin(car.angle) * i) / 10, car.z + (Math.cos(car.angle) * i) / 10, car.angle)
  const turn = route([
    [405.06, 480.69],
    [408, 479.47],
    [411.3, 478.1],
    [415.6, 473.6],
    [419.5, 465],
    [422.1, 458],
    [423.1, 454],
  ])
  for (let i = 0; i < turn.length; i += 0.1) {
    const { x, z, angle } = turn.sample(i)
    clearance(x, z, angle)
  }
  const bay = nearby(406, 482.5, true, 8)
  assert.ok(bay?.open)
  for (let i = 0; i <= 60; i++) clearance(bay.x, 482.5 + ((bay.z - 482.5) * i) / 60, bay.angle)
})

test('040 · Tennis/Golf Complex exterior and approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { tennisCenter } = await import('../src/sites/040-TGC/model.js')
  const model = new Group(),
    palms = []
  tennisCenter(
    model,
    (kind, x, z) => {
      if (kind === 0) palms.push([x, z])
    },
    [],
    new Set(),
  )
  batch(model)
  model.updateMatrixWorld(true)
  const walk = walkingMap(model)
  const hit = (a, b) => {
    const start = new Vector3(...a),
      dir = new Vector3(...b).sub(start)
    const length = dir.length()
    return new Raycaster(start, dir.normalize(), 0, length).intersectObject(model, true)[0]
  }
  const top = (x, z, y = 8) => hit([x, y, z], [x, -0.1, z])?.point.y
  const cross = (points, paved = true, parked) => {
    for (const path of [points, points.toReversed()]) {
      const at = trace({ mode: 'walk', points: path }, (x, z, y) => {
        if (paved) close(top(x, z, 0.2), 0.049, 0.009)
        if (palms.some(([u, v]) => Math.hypot(x - u, z - v) < 0.59)) return null
        return walk.floor(x, z, y, parked)
      })
      assert.equal(at, null, 'blocked at ' + at)
    }
  }

  await t.test('low membrane, parapet and dissimilar arms of both sunshades', () => {
    assert.equal(groundPlans.WSTC, WSTC)
    close(top(386, 454), 3.82)
    close(top(392.45, 448), 4.5)
    for (const [x, z, h] of [
      [386, 441.3, 2.92],
      [379, 448.2, 2.92],
      [393.7, 447, 2.92],
      [383, 465.65, 2.94],
      [393.3, 455.8, 2.94],
      [379, 457.3, 2.94],
    ]) {
      close(top(x, z), h)
      close(hit([x, 1, z], [x, 5, z])?.point.y, h - 0.29)
      assert.equal(walk.floor(x, z), 0)
    }
    for (const [x, z] of [
      [393.6, 455],
      [379, 456.85],
      [379, 449],
      [393.6, 448.6],
    ])
      assert.ok((top(x, z) ?? 0) < 0.1)
    assert.equal(walk.floor(386, 453), null)
  })

  await t.test('eleven recessed thresholds and the high square lights face four different directions', () => {
    for (const [dx, dz, wall, doors, windows] of [
      [0, -1, 442.6, [387.05, 388.3], [381.65]],
      [1, 0, 392.55, [447.35, 457.2, 459.85, 462.65], [444, 445.6]],
      [0, 1, 464.6, [380.75, 385.5], [382.35, 383.85, 387.05, 391.55]],
      [-1, 0, 379.95, [445.35, 447.35, 458.55], [443.8, 460, 461.5, 463]],
    ]) {
      const at = (u, d) => (dx ? [wall + d * dx, u] : [u, wall + d * dz])
      const ray = (u, y) => {
        const [x, z] = at(u, 1),
          [a, b] = at(u, -0.35)
        return hit([x, y, z], [a, y, b])
      }
      for (const u of doors) {
        cross([at(u, 1.12), at(u, 0.48)])
        assert.equal(walk.floor(...at(u, 0.18)), null)
        const r = u === 457.2 ? 0.96 : 0.5
        for (const s of [-1, 1]) {
          close(ray(u + s * (r - 0.12), 1.5)?.distance, 1.115)
          close(ray(u + s * (r + 0.08), 1.5)?.distance, 1)
        }
        close(ray(u, 2.44)?.distance, 1)
      }
      for (const u of windows) {
        assert.ok(ray(u, 1.93)?.object.material.envMap)
        close(ray(u, 1.4)?.distance, 1)
        assert.equal(walk.floor(...at(u, 0.29)), null)
      }
    }
  })

  await t.test('concrete is continuous at the three shared joins and under the sheltered turns', () => {
    for (const d of [-0.44, 0, 0.44]) {
      cross([
        [376.7 + d, 437.41],
        [376.7 + d, 469.99],
      ])
      cross([
        [394.4 + d, 437.41],
        [394.4 + d, 439.5],
        [393.42 + d, 440.65],
        [393.42 + d, 446.9],
      ])
      cross([
        [376.7, 441.75 + d],
        [393.3, 441.75 + d],
      ])
      cross([
        [376.7, 465.52 + d],
        [393.3, 465.52 + d],
      ])
    }
    cross([
      [379.12, 441.8],
      [379.12, 447.35],
    ])
    cross([
      [379.12, 458.55],
      [379.12, 465.55],
      [393.4, 465.55],
      [393.4, 457.2],
    ])
    for (const x of [375.84, 377.56]) for (const z of [437.44, 469.96]) close(top(x, z, 0.2), 0.049)
    for (const x of [393.44, 395.36]) close(top(x, 437.44, 0.2), 0.049)
    assert.equal(palms.length, 8)
    assert.ok(palms.every(([x, z]) => x > 399 && x < 402 && z > 445 && z < 464))
    const exit = walk.exit(car)
    assert.ok(exit)
    cross(
      [
        [exit.x, exit.z],
        [399.5, 481.7],
        [378, 481.7],
        [376.7, 480.2],
        [376.7, 465.6],
      ],
      false,
      car,
    )
    cross(
      [
        [376.7, 436.55],
        [376.7, 437.6],
      ],
      false,
    )
    cross(
      [
        [394.4, 436.55],
        [394.4, 437.6],
      ],
      false,
    )
  })

  await t.test('named landing and camera sweep clear the north lip', () => {
    const landing = walk.landing(...point(pin), car, name)
    close(landing.x, view[0])
    close(landing.z, view[2])
    assert.equal(walk.cameraDistance(landing, landing.angle, 4, 2.6), 4)
    cross(
      [
        [landing.x, landing.z],
        [394.4, 439.5],
        [393.4, 441.6],
        [388.3, 441.6],
        [388.3, 442.1],
      ],
      false,
      car,
    )
    for (let i = 0; i <= 81; i++) {
      const t = 1.18 + i * 0.02
      const from = [view[0] - t * 2, view[1] + t, view[2]]
      assert.equal(hit(from, [388.3, 1.19, 442.5]), undefined)
    }
    for (const [zoom, mode] of [
      [1.62, 0],
      [1.08, 0],
      [1.23, 1],
      [1.08, 1],
    ]) {
      const back = (13 - 3.4 * mode) * zoom
      const eye = new Vector3(406 - back, (11.55 - 8.02 * mode) * zoom, 482.5)
      for (let i = 0; i <= 100; i++) {
        const progress = i / 100,
          remaining = 1.18 * progress
        const t = progress * progress * (3 - 2 * progress)
        const camera = eye.clone().lerp(new Vector3(view[0] - 2 * remaining, view[1] + remaining, view[2]), t)
        camera.y += revealLift(view, t)
        assert.ok((top(camera.x, camera.z) ?? 0) < camera.y - 0.28)
      }
    }
  })
})
