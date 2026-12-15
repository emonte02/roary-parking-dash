import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { fixedBatches } from '../src/render-bounds.js'
import { nearby } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'
import edges from '../src/sites/W06H-SC/edges.json' with { type: 'json' }
import { softballPark } from '../src/sites/W06H-SC/model.js'
import {
  SC,
  deck,
  flights,
  landing,
  plate,
  section,
  softballEye,
  softballFloor,
  view,
} from '../src/sites/W06H-SC/plan.js'

const close = (v, w, t = 0.025) => assert.ok(Math.abs(v - w) < t, v + ' vs ' + w)
const [, name, ...pin] = namedPlaces.find(([key]) => key === 'SC')

test('SC map release, swept car and open surface parking', () => {
  const car = landingAt(...point(pin), name)
  assert.equal(car.view, view)
  assert.equal(coreViews.SC, view)
  const c = Math.cos(car.angle),
    s = Math.sin(car.angle)
  for (let i = 0; i <= 12; i += 0.15) {
    const x = car.x + i * s,
      z = car.z + i * c
    assert.equal(floorAt(x, z, 0), 0)
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2])
        assert.ok(onStreet(x + c * u + s * v, z - s * u + c * v))
  }
  // Lot 10 is the public approach. The named release and occupancy are
  // installed separately, so use an available striped bay on this aisle.
  const bay = nearby(429.53, 469, true, 4)
  assert.ok(bay)
  for (let z = 463.4; z <= bay.z; z += 0.1) {
    assert.equal(floorAt(bay.x, z, 0), 0)
    assert.equal(nearby(bay.x, z, false, 2.25), null)
  }
})

test('Felsberg Field and the clubhouse share an open concourse', async (t) => {
  const previous = globalThis.document
  const context = new Proxy({}, { get: (obj, key) => obj[key] ?? (() => {}) })
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const scene = new Group(),
    palms = []
  softballPark(scene, (kind, x, z) => {
    if (!kind) palms.push([x, z])
  })
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  // Exercise both levels even in a building-only checkout without shared hooks.
  function floor(x, z, y = 0) {
    const level = softballFloor(x, z, y)
    return level === undefined ? walk.floor(x, z, y) : level
  }
  function cross(points, start = 0, end = 0) {
    for (const [path, y] of [
      [points, start],
      [points.toReversed(), end],
    ])
      assert.equal(trace({ points: path, y, mode: 'walk' }, floor), null, JSON.stringify(path))
  }
  const down = (x, z, y = 32) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0)).intersectObject(scene, true)[0]?.point.y
  const ray = (x, y, z, dx, dz) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(dx, 0, dz)).intersectObject(scene, true)[0]?.distance

  await t.test('portrait stair approach skips the west bank and clubhouse', () => {
    const sheets = scene.children.filter((o) => o.material?.map)
    assert.equal(new Set(sheets.map((o) => o.material.map)).size, 1)
    const camera = new PerspectiveCamera(57, 390 / 844, 0.08, 500)
    camera.position.set(290, 1.67, 424)
    camera.lookAt(287.7, 3.2, 412.2)
    camera.updateMatrixWorld()
    fixedBatches(scene)
    scene.onBeforeRender(null, scene, camera)
    const visible = sheets.filter((o) => o.visible)
    const triangles = visible.reduce(
      (count, o) => count + Math.min(o.geometry.drawRange.count, o.geometry.index.count) / 3,
      0,
    )
    scene.onAfterRender()
    assert.ok(visible.length <= 3 && triangles <= 700)
    assert.ok(sheets.every((o) => o.visible))
    const screen = visible.find((o) => o.material.transparent)
    assert.ok(screen && !screen.material.depthWrite && screen.material.opacity < 0.5)
  })

  await t.test('60-foot bases, independent foul poles, pads, flags and score', () => {
    close(plate[0], 284.2)
    close(plate[1], 401.9)
    for (const [x, z] of [
      [284.2, 383.61],
      [302.49, 383.61],
      [302.49, 401.9],
    ])
      close(down(x, z), 0.102, 0.004)
    close(down(284.2, 401.9), 0.084, 0.005)
    close(ray(284.2, 1.25, 401.9, 1, 0), 62.48, 0.09)
    close(ray(284.2, 1.25, 401.9, 0, -1), 62.48, 0.09)
    for (const [x, z] of [
      [346.68, 401.9],
      [284.2, 339.42],
    ])
      close(down(x, z), 9.6)
    close(down(355.7, 350.3), 7.76)
    close(down(340, 341.7), 14)
    for (const [x, z] of [
      [276, 356],
      [276, 399],
      [285, 409.5],
      [320, 410.25],
      [346.68, 408],
      [355.7, 350.3],
    ])
      assert.equal(floor(x, z), null)
    cross([
      [284.2, 401.9],
      [302.49, 401.9],
      [302.49, 383.61],
      [284.2, 383.61],
      [284.2, 401.9],
    ])
  })
  await t.test('shared joins stay open with pavement and shoulder clearance', () => {
    assert.equal(edges.length, 5)
    for (const {
      id,
      point: [x, , z],
      width,
      heading,
      owner,
    } of edges) {
      assert.equal(owner, 'W06H-SC')
      const a = (heading * Math.PI) / 180,
        c = Math.cos(a),
        s = Math.sin(a)
      for (const k of [-1, 0, 1]) {
        const u = x + k * c * (width / 2 - 0.46),
          v = z + k * s * (width / 2 - 0.46)
        cross([
          [u - 0.42 * s, v + 0.42 * c],
          [u + 0.42 * s, v - 0.42 * c],
        ])
        close(down(u, v + (id === 'sc-dugout-rear' ? 0.1 : 0), 0.19), 0.056, 0.012)
      }
    }
    cross([
      [258, 394.4],
      [270, 394.4],
      [270, 395.5],
      [282, 395.5],
    ])
    cross([
      [290.5, 406],
      [290.5, 414.9],
      [305.9, 414.9],
      [328.6, 414.9],
      [328.6, 436.6],
    ])
    cross([
      [269.5, 416],
      [274.1, 411.4],
    ])
    for (const [x, z] of [
      [276, 394],
      [276, 397],
      [289, 409.5],
      [291.95, 409.5],
    ])
      assert.equal(floor(x, z), null)
  })
  await t.test('named arrival faces the stair, with an open deck and two rising aisles', () => {
    const spot = walk.landing(...point(pin), null, name)
    close(spot.x, flights[1].x)
    close(spot.z, view[2])
    close(Math.cos(spot.angle), -1)
    for (const { x, start } of flights) {
      for (let i = 0; i < 16; i++) close(down(x, start - (i + 0.5) * 0.35), (i + 1) * 0.18)
      assert.ok(softballEye(x, start - 2))
      assert.equal(floor(x + 0.9, start - 1, 0.54), null)
    }
    cross([
      [spot.x, spot.z],
      [288.65, 411.25],
      [279.9, 411.25],
      [274.25, 405.6],
      [274.25, 396.6],
      [263.9, 396.6],
      [263.9, 404.5],
    ])
    for (const i of [1, 2]) {
      cross([section(1.2)[i], section(9.8)[i]], deck, 6.56)
      close(floor(...section(9.8)[i], 6.56), 6.56)
    }
    close(down(286, 411.3), deck)
    close(floor(286, 411.3, 0), 0)
    close(floor(288.65, 413.42, 0), 0)
    close(floor(288.65, 413.42, deck), 2.7)
    assert.equal(floor(276.4, 409.12, deck), null)
    close(floor(277.25, 407.95, deck), deck)
    assert.equal(floor(286, 410.2, deck), null)
    assert.equal(floor(286, 413.4, deck), null)
    assert.equal(floor(285, 420.5), null)
    for (const [x, z] of [
      [272, 370],
      [274, 388],
      [276.25, 393.1],
      [293.3, 410],
      [306, 414.9],
      [318.5, 415.6],
      [278.5, 395.5],
      [292.5, 426],
    ])
      assert.ok(softballEye(x, z))
  })
  await t.test('clubhouse wall stops, equipment screens, terrace and south ramp', () => {
    assert.equal(groundPlans.SC, SC)
    close(down(312, 420), 5.12)
    close(down(295.3, 431.8), 3.61)
    for (const x of [304.2, 319]) close(down(x, x === 319 ? 419.1 : 424), 5.12)
    for (const [x, z] of [
      [304.2, 422],
      [319, 425.6],
    ])
      close(ray(x, 6.36, z + 1, 0, -1), 1)
    assert.deepEqual(palms, [
      [303.4, 431.16],
      [305.2, 431.16],
    ])
    cross(
      [
        [292.5, 436.6],
        [292.5, 429],
        [310.55, 429],
      ],
      0,
      landing,
    )
    cross(
      [
        [292.5, 436.6],
        [292.5, 424],
        [296.9, 424],
      ],
      0,
      landing,
    )
    for (const x of [301, 302.5, 305, 306.5, 309.5]) {
      close(floor(x, 428.5, landing), landing)
      assert.equal(floor(x, 428.16, landing), null)
      close(ray(x, 1.62, 429, 0, -1), 0.975, 0.01)
    }
    for (const [x, z] of [
      [311.5, 415.6],
      [327.51, 420],
      [297.51, 424],
      [308, 430.12],
      [293.9, 421.58],
      [293.9, 427.5],
    ])
      assert.equal(floor(x, z, landing), null)
    close(floor(311.5, 414.95), 0)
    close(floor(328.6, 420), 0)
  })
})
