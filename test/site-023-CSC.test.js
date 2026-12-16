import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch, group } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { cscPoint, site } from '../src/csc-site.js'
import { lotSpaces, nearby } from '../src/route.js'
import { CSC, view, westArcade } from '../src/sites/023-CSC/plan.js'
import { dancers } from '../src/sites/023-CSC/dancers.js'
import { areas } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

test('023 · the four dancers keep their heads and both feet in the distant silhouette', () => {
  const { sculpture, silhouette } = dancers()
  const {
    index,
    attributes: { position },
  } = sculpture.geometry
  assert.ok(silhouette < index.count)
  const peaks = new Set(),
    toes = new Set(),
    raised = new Set()
  for (let j = 0; j < silhouette; j++) {
    const p = new Vector3().fromBufferAttribute(position, index.getX(j))
    const quarter = (Math.round((Math.atan2(p.x, -p.z) * 2) / Math.PI) + 4) % 4
    if (p.y > 2.65) peaks.add(quarter)
    if (p.y < 0.4) {
      assert.ok(Math.abs(Math.hypot(p.x, p.z) - 1.75) < 0.04)
      toes.add(quarter)
    }
    if (p.y > 0.6 && p.y < 0.8) raised.add(quarter)
  }
  assert.equal(peaks.size, 4)
  assert.deepEqual(toes, peaks)
  assert.deepEqual(raised, peaks)
})

function both(local, floor) {
  const points = local.map(([x, z]) => cscPoint(x, z))
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: floor ? 'walk' : 'drive', points: path }, floor, drive)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('023 · Lot 26 guide, avenue turns, east court and scoring approach', () => {
  const stop = areas.find((a) => a.code === 'CSC')
  const car = landingAt(303, 763, 'Campus Support Complex')
  assert.deepEqual([car.x, car.z, car.angle], [stop.x, stop.z, stop.angle])
  assert.equal(car.view, view)
  assert.equal(coreViews.CSC, view)
  both([
    [87, 33.12],
    [67.7, 33.12],
    [-2.3, 33.12],
    [-4, 32.54],
    [-5.37, 31.1],
    [-6, 29.5],
    [-6, 11],
  ])
  both([
    [87, -8.74],
    [76, -8.74],
    [74, -8.17],
    [72.7, -6.5],
    [72, -4.4],
    [72, 19],
  ])

  // Use the current occupancy seed. A shared parking update can move the vacancy.
  const [x, z] = cscPoint(31.7, 39.48)
  const c = Math.cos(site.angle),
    s = Math.sin(site.angle)
  const bay = lotSpaces.find((b) => {
    const along = (b.x - x) * c - (b.z - z) * s
    return b.open && !b.use && Math.abs((b.x - x) * s + (b.z - z) * c) < 0.05 && along > 0 && along < 30
  })
  assert.ok(bay)
  assert.ok(nearby(bay.x - s * 6.36, bay.z - c * 6.36, true, 8)?.open)
})

test('023 · assembled CSC in the rotated campus frame', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const previous = globalThis.document
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  })
  const ctx = { scale() {}, fillRect() {}, fillText() {} }
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  const { administration } = await import('../src/sites/023-CSC/model.js')
  const world = new Group()
  const local = group(world, site.origin[0], 0, site.origin[1])
  local.rotation.y = site.angle
  administration(local)
  batch(world)
  world.updateMatrixWorld(true)
  const walk = walkingMap(world)
  const floor = (x, z) => walk.floor(...cscPoint(x, z))
  const at = (x, h, z) => {
    const [u, v] = cscPoint(x, z)
    return new Vector3(u, h, v)
  }
  const cast = (from, to) => {
    const dir = to.clone().sub(from),
      far = dir.length()
    return new Raycaster(from, dir.normalize(), 0, far).intersectObject(world, true)[0]
  }
  const near = (actual, expected) =>
    assert.ok(Math.abs(actual - expected) < 0.035, actual + ' vs ' + expected)
  await t.test('Six open west bays continue the Lot 26 curve all the way to the shops', () => {
    assert.deepEqual(westArcade[0], [-13.58, site.shops[0][1]])
    assert.deepEqual(westArcade[6], site.arcade[0])
    for (let j = 0; j < 6; j++) {
      const [x, z] = westArcade[j],
        [u, v] = westArcade[j + 1]
      assert.equal(floor(x, z), null)
      const rise = (t) => {
        const a = x + (u - x) * t,
          b = z + (v - z) * t
        return cast(at(a, 1.7, b), at(a, 5, b))?.point.y
      }
      near(rise(0.5), 3.44)
      for (const t of [0.19, 0.81]) assert.ok(rise(t) > 2.85 && rise(t) < 3.14)
      assert.equal(floor((x + u) / 2, (z + v) / 2), 0)
    }
    both(
      [
        [-13, 2.44],
        [-9.23, -0.205],
        [-3.2, -4.45],
        [1.25, -7.4],
        [4.2, -8.45],
      ],
      walk.floor,
    )
  })
  await t.test('four-storey northwest return, bowed front, low wrap and tower have distinct caps', () => {
    for (const [x, z, h] of [
      [1.4, 1.35, 17.43],
      [6, 20.24, 17.43],
      [17, 10, 17.43],
      [49, 14, 17.43],
      [33, 19.55, 18.215],
      [52, 22, 4.5],
      [58, 14, 4.5],
    ])
      near(cast(at(x, 30, z), at(x, 0, z))?.point.y, h)
    assert.equal(cast(at(24, 22, 19.4), at(24, 5, 19.4)), undefined)
    // A tall arch mask can inadvertently cover the bottom half of the top rosettes.
    const face = (x, y, z) =>
      at(
        33.26 + x * Math.cos(0.068) - z * Math.sin(0.068),
        y,
        20.24 + x * Math.sin(0.068) + z * Math.cos(0.068),
      )
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.825 - 0.097
      near(cast(face(x, 17.41, 1), face(x, 17.41, 0))?.distance, 0.835)
    }
  })

  await t.test('east arch turns north to both court walks without opening walls', () => {
    assert.equal(groundPlans.CSC, CSC)
    for (const z of [1.05, 1.6, 2.12])
      both(
        [
          [63, z],
          [58.5, z],
          [58.5, -2.6],
          [45.05, -2.6],
          [32.7, -2.6],
        ],
        walk.floor,
      )
    for (const x of [32.7, 45.05]) {
      both(
        [
          [x, -12],
          [x, -0.75],
        ],
        walk.floor,
      )
      assert.equal(floor(x, -0.15), null)
      assert.ok(cast(at(x, 1.7, -1), at(x, 1.7, 0)))
    }
    near(cast(at(58.8, 1, 1.6), at(58.8, 5, 1.6))?.point.y, 3.67)
    near(cast(at(60.75, 1, 1.6), at(60.75, 5, 1.6))?.point.y, 3.44)
    for (const [x, z] of [
      [60.75, 0],
      [60.75, 3.25],
      [58, 3.25],
      [55.5, 1.6],
      [39, 1],
    ])
      assert.equal(floor(x, z), null)
  })

  await t.test('the crossing splits around a solid pier to the recessed doors', () => {
    both(
      [
        [30.43, 38.85],
        [30.43, 29],
        [29.56, 24.95],
        [31.64, 21.6],
        [32.5, 19.63],
      ],
      walk.floor,
    )
    both(
      [
        [30.43, 38.85],
        [30.43, 29],
        [32.63, 25.29],
        [33.7, 21.45],
        [33.7, 19.83],
      ],
      walk.floor,
    )
    both(
      [
        [12.38, 28.82],
        [12.38, 23.72],
        [14.35, 23.65],
        [15.2, 23.1],
        [17.56, 20.99],
        [19, 19.6],
        [24, 20.7],
        [28.3, 21.4],
        [32.65, 21.7],
      ],
      walk.floor,
    )
    for (const [x, z] of site.arcade.slice(0, -1)) assert.equal(floor(x, z), null, 'Pier ' + [x, z])
    for (const [x, z] of [
      [29.53, 24.74],
      [32.62, 25.25],
    ]) {
      near(cast(at(x, 1, z), at(x, 5, z))?.point.y, 3.44)
      assert.equal(floor(x, z), 0)
    }
    for (const x of [31.8, 33.1, 34.7]) {
      assert.equal(floor(x, 18.9), null)
      assert.equal(floor(x, 19.65), 0)
    }
  })

  await t.test('both follow cameras clear the lintel on the straight run from the named landing', () => {
    const start = walk.landing(303, 763, null, 'Campus Support Complex')
    near(start.x, view[0])
    near(start.z, view[2])
    const dx = Math.sin(start.angle),
      dz = Math.cos(start.angle)
    for (let d = 0; d <= 19.55; d += 0.16) {
      const x = start.x + d * dx,
        z = start.z + d * dz
      assert.equal(walk.floor(x, z), 0)
      for (const [range, h] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        const clear = walk.cameraDistance({ x, z, y: 0 }, start.angle, range, h)
        if (clear <= 2.15) continue // game switches to first person
        const eye = new Vector3(x - dx * clear, 1.3 + ((h - 1.3) * clear) / range, z - dz * clear)
        assert.ok(!cast(new Vector3(x, 1.3, z), eye), 'Camera obstructed at ' + d)
      }
    }
  })
})
