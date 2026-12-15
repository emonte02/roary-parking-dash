import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { lotSpaces, nearby } from '../src/route.js'
import { CCLC, campusPoint, view } from '../src/sites/017-CCLC/plan.js'
import { namedPlaces, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'
import { annexApproach, neighborDrives } from './neighbors-drives.js'

const [, name, ...label] = namedPlaces.find(([code]) => code === 'CCLC')
const pin = point(label)
const visitor = { x: 376.4, z: 530.5, angle: 0 }
const close = (x, y, delta = 0.05) => assert.ok(Math.abs(x - y) < delta, x + ' vs ' + y)

function both(points, floor) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: floor ? 'walk' : 'drive', points: path }, floor, drive)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('017 · sweep the visitor lane, southern turn and Lot 10 parking aisle', () => {
  both([
    [376.4, 518],
    [376.4, 530.5],
    [376.6, 542],
    [377.3, 545],
    [380, 547.7],
    [383, 550.1],
    [384.4, 553],
    [384.6, 562],
  ])
  both([
    [348, 564],
    [394, 564],
  ])
  assert.equal(drive(380.55, 521.75, 0, Math.PI / 2), null)
  both(neighborDrives['visitor-to-lot'])
  // Occupancy can change when other lots are regenerated. Use an open
  // space facing this aisle and check the same scoring radius as Free Drive.
  const bay = lotSpaces.find((b) => b.open && !b.use && b.x > 393 && b.x < 416 && b.z > 514 && b.z < 529)
  assert.ok(bay)
  assert.ok(nearby(bay.x, 521.75, true, 8)?.open)
  both([
    [bay.x, 521.75],
    [bay.x, bay.z],
  ])
})

test('017 · CCLC exterior', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const titles = []
  const gradient = () => ({ addColorStop() {} })
  const ctx = {
    save() {},
    restore() {},
    translate() {},
    scale() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    rect() {},
    clip() {},
    bezierCurveTo() {},
    fill() {},
    stroke() {},
    arc() {},
    fillRect() {},
    fillText(text) {
      titles.push(text)
    },
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {},
  }
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  const { childCenter } = await import('../src/sites/017-CCLC/model.js')
  const { garden } = await import('../src/landscape.js')
  const world = new Group(),
    root = new Group(),
    plants = garden()
  world.add(root)
  childCenter(root, plants.surveyed)
  batch(root)
  const foliage = plants.install(world)
  world.updateMatrixWorld(true)
  const walk = walkingMap(root, foliage)
  function hit(a, b) {
    const start = new Vector3(...a),
      dir = new Vector3(...b).sub(start),
      far = dir.length()
    return new Raycaster(start, dir.normalize(), 0, far).intersectObject(root, true)[0]?.point
  }
  function paved(x, z, y) {
    assert.ok(hit([x, 0.14, z], [x, -0.1, z])?.y >= 0, 'Missing apron at ' + [x, z])
    return walk.floor(x, z, y)
  }
  await t.test('deck, parapet and gable are independent of the entrance soffit', () => {
    assert.equal(groundPlans.CCLC, CCLC)
    assert.deepEqual([...new Set(titles)], ['Children’s Creative', 'Learning Center'])
    for (const [x, z, h] of [
      [358, 523, 4.75],
      [356, 542, 4.75],
      [362, 545.33, 5.46],
      [350, 530, 4.75],
      [371.3, 532.92, 6],
      [369.5, 532.94, 3.95],
    ]) {
      close(hit([x, 12, z], [x, 0, z])?.y, h)
    }
    close(hit([371.3, 1, 533], [371.3, 5, 533])?.y, 2.95)
    close(hit([375, 1.2, 533], [360, 1.2, 533])?.x, 363.96)
    for (const side of [-1, 1]) {
      const z = 532.95 + side * 2.72
      assert.equal(hit([370, 1.55, z], [368, 1.55, z]), undefined)
      assert.ok(hit([370, 3.2, z], [368, 3.2, z]))
      for (const [d, r] of [
        [2.51, 1.46],
        [3.02, 1.88],
        [0, 1.4],
        [-2.48, 3.15],
      ])
        assert.equal(walk.floor(...campusPoint([d, r * side])), null)
    }
    for (const x of [352, 358, 365]) for (const z of [517, 544]) assert.equal(walk.floor(x, z), null)
  })
  await t.test('visitor walk and three covered bays have continuous paving and closed thresholds', () => {
    for (const dz of [-0.58, 0, 0.58])
      both(
        [
          [372.3, 532.9 + dz],
          [364.8, 533 + dz],
        ],
        paved,
      )
    for (const z of [526.4, 531, 535.6]) {
      both(
        [
          [342, z],
          [351.8, z],
        ],
        walk.floor,
      )
      both(
        [
          [346.1, z],
          [351.8, z],
        ],
        paved,
      )
      assert.equal(walk.floor(352.95, z), null)
    }
    both(
      [
        [350, 525.15],
        [350, 536.55],
      ],
      paved,
    )
    for (const z of [524.25, 528.75, 533.25, 537.75]) assert.equal(walk.floor(346.2, z), null)
    both(
      [
        [395.5, 523],
        [376.6, 523],
        [373.1, 524.2],
        [373.1, 533],
        [364.75, 533],
      ],
      walk.floor,
    )
    both(
      [
        [380.55, 553],
        [379.7, 551.8],
        [373.5, 546.5],
        [373.17, 538],
        [373.17, 533],
        [364.75, 533],
      ],
      walk.floor,
    )
    both(
      [
        [319.65, 559],
        [319.4, 548.2],
        [332.25, 548.2],
        [333, 541],
        [338.6, 531],
        [350, 531],
      ],
      walk.floor,
    )
    // The east rail closes the old diagonal shortcut beside the annex.
    assert.equal(walk.floor(347.47, 516.62), null)
    for (const [points, y] of [
      [annexApproach, 0],
      [annexApproach.toReversed(), 0.62],
    ])
      assert.equal(trace({ points, mode: 'walk', y }, walk.floor), null)
    assert.equal(walk.floor(348.36, 516.62), null)
    assert.equal(walk.floor(348.36, 515.7), 0)
    for (const x of [345.05, 345.55])
      both(
        [
          [x, 515.3],
          [x, 518.38],
        ],
        walk.floor,
      )
  })
  await t.test('walk straight from the named stop with a car at either drop-off', () => {
    const stop = landingAt(...pin, name)
    assert.equal(coreViews.CCLC, view)
    assert.equal(stop.view, view)
    for (const car of [visitor, stop]) {
      assert.ok(walk.exit(car))
      const p = walk.landing(...pin, car, name)
      close(p.x, view[0])
      close(p.z, view[2])
      const dx = Math.sin(p.angle),
        dz = Math.cos(p.angle)
      const d = (364.7 - p.x) / dx
      both(
        [
          [p.x, p.z],
          [364.7, p.z + d * dz],
        ],
        (x, z, y) => walk.floor(x, z, y, car),
      )
      for (let i = 0; i < 144; i++) walk.move(p, car, 9 / 60)
      close(p.x, 364.5, 0.2)
      close(p.z, 533, 1.2)
      for (const [distance, height] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        const back = walk.cameraDistance(p, p.angle, distance, height)
        const eye = [p.x - back * dx, 1.3 + ((height - 1.3) * back) / distance, p.z - back * dz]
        assert.equal(hit(eye, [p.x, 1.3, p.z]), undefined)
      }
    }
  })
  await t.test('both driving cameras clear the canopy at speed in both orientations', () => {
    for (const chase of [0, 1])
      for (const zoom of [1.08, 1.62 - 0.39 * chase]) {
        const distance = (13 - 3.4 * chase) * zoom,
          height = (11.55 - 8.02 * chase) * zoom
        for (const speed of [12, 24])
          for (let z = 518; z <= 544; z += speed / 60) {
            const eye = [376.4, height, z - distance]
            assert.equal(hit(eye, [375.3, 1, z]), undefined)
          }
      }
  })
})
