import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { at, SAAC, view } from '../src/sites/020-SAAC/plan.js'
import { clearVerge, namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const [, title, ...pin] = namedPlaces.find(([code]) => code === 'SAAC')
const arrival = landingAt(...point(pin), title)
const close = (v, target, tolerance = 0.025) =>
  assert.ok(Math.abs(v - target) < tolerance, v + ' vs ' + target)

test('SAAC drive from the north road clears the inside curb and both parked rows', () => {
  assert.equal(arrival.view, coreViews.SAAC)
  assert.equal(arrival.view, view)
  close(arrival.x, 353.01)
  close(arrival.z, 605)
  close(Math.cos(arrival.angle), -1)
  const turn = route([
    [316, 566.6],
    [337, 566.6],
    [346, 566.6],
    [350, 568],
    [352, 570],
    [352.5, 574],
    [352.9, 587],
    [353, 605],
  ])
  for (let i = 0; i < turn.length; i += 0.15) {
    const { x, z, angle } = turn.sample(i)
    assert.equal(nearby(x, z, false, 2.25), null)
    assert.equal(floorAt(x, z, 0), 0)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2])
        assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c), 'swept corner at ' + i)
  }
  const bay = nearby(arrival.x, arrival.z, true, 8)
  assert.ok(bay && !bay.use)
  assert.equal(floorAt(bay.x, bay.z, 0), 0)
})

test('SAAC assembled exterior and both approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const doc = globalThis.document
  const context = {
    scale() {},
    fillRect() {},
    fillText() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    fill() {},
  }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => {
    if (doc === undefined) delete globalThis.document
    else globalThis.document = doc
  })
  const { athleticAcademics } = await import('../src/sites/020-SAAC/model.js')
  const scene = new Group(),
    trees = []
  athleticAcademics(scene, (kind, x, z) => {
    if (kind < 2) trees.push({ x, z, r: kind === 0 ? 0.19 : 0.32 })
  })
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  const ray = (origin, dir) =>
    new Raycaster(new Vector3(...origin), new Vector3(...dir).normalize(), 0, 80).intersectObject(scene, true)
  const top = (x, z, y = 12) => ray([x, y, z], [0, -1, 0])[0]?.point.y
  function cross(points, car) {
    const floor = (x, z, y) =>
      trees.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 0.4) ? null : walk.floor(x, z, y, car)
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, floor), null, JSON.stringify(path))
  }

  await t.test('one low level, sheltered doors, open rear apron and separate side elevations', () => {
    assert.equal(groundPlans.SAAC, SAAC)
    assert.equal(SAAC.length, 1)
    for (const [x, z] of [
      [324, 588],
      [332, 607],
      [340, 635],
    ])
      close(top(x, z), 5.27)
    close(top(327, 584.94), 5.45)
    close(top(331.45, 584.18), 3.6, 0.06)
    close(top(332.8, 642.9), 3.3, 0.05)
    assert.ok(top(342.6, 600) === undefined)
    assert.equal(walk.floor(332, 610), null)
    assert.equal(walk.floor(332.4, 639.4), null)
    for (const s of [-1, 1]) {
      const [x, z] = at(s * 4.42, 54.87 + 4.78)
      assert.equal(walk.floor(x, z), null)
      for (const dx of [0.48, 1.17]) {
        const hits = ray([331.12 + s * dx, 1.65, 582], [0, 0, 1])
        assert.ok(hits.some((h) => h.object.material.envMap && h.distance < 3.1))
      }
      assert.equal(walk.floor(331.12 + s * 3, 584.8), null)
    }
    cross([
      [326, 643.34],
      [332.38, 643.34],
      [332.38, 640.27],
    ])
    // Count actual panes at eye level, including the interruption for services.
    for (const sign of [-1, 1]) {
      let count = 0,
        glass = false
      for (let v = 1; v < 54; v += 0.1) {
        const [x, z] = at(sign * 9.7, v)
        const hit = ray([x, 2, z], [-sign, 0, 0])[0]
        const pane = !!hit?.object.material.envMap
        if (pane && !glass) count++
        glass = pane
      }
      assert.equal(count, sign < 0 ? 12 : 10)
    }
    cross([
      [342.2, 603],
      [341.75, 605.98],
      [341.46, 613.84],
      [341.46, 615.97],
    ])
    for (const z of [605.99, 613.89, 615.99]) {
      close(top(341.52, z, 1), 0.047)
      assert.equal(walk.floor(340.6, z), null)
    }
  })

  await t.test('monument clears the road, and the sign, table and hedges leave both joins walkable', () => {
    for (let x = 332.75; x <= 335.25; x += 0.25) assert.ok(clearVerge(x, 569.75, 0))
    assert.equal(walk.floor(334, 569.93), null)
    assert.equal(walk.floor(340.55, 578.65), null)
    const door = [331.12, 584.28]
    cross([[319.7, 559], [319.7, 571.4], [331.3, 571.4], [331.3, 577], door])
    cross([
      [329, 571.4],
      [339, 571.4],
    ])
    for (const x of [330.34, 331.3, 332.26]) close(top(x, 577.03, 1), 0.05)
    for (const z of [580.95, 582.4, 583.85]) close(top(343.96, z, 1), 0.05)
    for (const dx of [-0.5, 0, 0.5])
      cross([
        [331.3 + dx, 576.6],
        [331.3 + dx, 582.4],
        [331.12 + dx, 584.26],
      ])
    // The pre-integration row still has a car on the striped aisle.
    // Use its adjacent vacancy until the shared parking update lands.
    const z = nearby(346.23, 581.74, false, 0.1) ? 579.4 : 582.75
    const exit = walk.exit(arrival)
    assert.ok(exit)
    cross(
      [
        [exit.x, exit.z],
        [exit.x, 601],
        [352.1, 598],
        [352.1, z],
        [343.25, z],
        [343.25, 582.4],
        [331.12, 582.4],
        door,
      ],
      arrival,
    )
    const landing = walk.landing(...point(pin), arrival, title)
    close(landing.x, 331.3)
    close(landing.z, 571.4)
    assert.equal(walk.cameraDistance(landing, landing.angle, 4, 2.6), 4)
    assert.equal(walk.floor(331.12, 584.9), null)
  })

  await t.test(
    'the named reveal reaches the north portal and clears the roof in both driving cameras',
    () => {
      for (const portrait of [true, false])
        for (const chase of [0, 1]) {
          const zoom = portrait ? 1.62 - chase * 0.39 : 1.08
          const road = new Vector3(
            arrival.x,
            (11.55 - chase * 8.02) * zoom,
            arrival.z + (13 - chase * 3.4) * zoom,
          )
          for (let i = 0; i <= 56; i++) {
            const remaining = i / 20,
              t = Math.min(1, remaining / 1.18),
              mix = t * t * (3 - 2 * t)
            const eye = road
              .clone()
              .lerp(new Vector3(view[0] - remaining * 2, view[1] + remaining, view[2]), mix)
            eye.y += revealLift(view, mix)
            assert.ok((top(eye.x, eye.z, 60) ?? 0) < eye.y - 0.18)
            if (mix === 1) {
              const sight = new Vector3(view[3], 1.65, view[5]).sub(eye)
              const first = ray(eye.toArray(), sight.toArray())[0]
              assert.ok(first.distance >= sight.length() - 0.15)
            }
          }
        }
    },
  )
})
