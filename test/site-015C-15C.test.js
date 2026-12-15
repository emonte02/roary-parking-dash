import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import buildings from '../data/buildings.json' with { type: 'json' }
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import { preserveHouse } from '../src/sites/015C-15C/model.js'
import { preservePlan } from '../src/sites/015C-15C/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function sceneForTest(t) {
  const root = new Group()
  const ctx = new Proxy({}, { get: () => () => {} })
  const original = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
  })
  const trees = []
  preserveHouse(root, (kind, x, z, size) => trees.push({ kind, x, z, size }))
  batch(root)
  root.updateMatrixWorld(true)
  return { root, trees }
}

// The wave base labels the old opaque building as an Annex. Rehearse only
// the agreed retirement and leave unrelated Annexes in the walking index.
function afterRetirement(root) {
  const i = buildings.findIndex(([name, [[[x, z]]]]) => name === 'Annex' && x === 554.5 && z === 822.6)
  if (i < 0) return walkingMap(root)
  const [old] = buildings.splice(i, 1)
  try {
    return walkingMap(root)
  } finally {
    buildings.splice(i, 0, old)
  }
}

function both(floor, points) {
  for (const path of [points, points.toReversed()]) {
    assert.equal(trace({ mode: 'walk', points: path }, floor), null)
  }
}

test('15C shade cloth, gated nursery and south growing plots', async (t) => {
  const { root, trees } = sceneForTest(t)
  const walk = afterRetirement(root)
  const top = (x, z) =>
    new Raycaster(new Vector3(x, 10, z), new Vector3(0, -1, 0)).intersectObject(root, true)[0]?.point.y
  await t.test('screened rectangle with four low tensioned runs clear of the garden and stadium', () => {
    assert.equal(groundPlans['15C'], preservePlan)
    assert.deepEqual(preservePlan, [
      [
        [554.55, 809.65],
        [554.55, 828.05],
        [566.95, 828.05],
        [566.95, 809.65],
      ],
    ])
    const fabric = root.children.filter((m) => m.userData.staticPanels)
    assert.equal(fabric.length, 1)
    assert.ok(fabric[0].geometry.index.count / 3 < 1000)
    for (const z of [810, 818.7, 827.85]) {
      for (let i = 0; i < 4; i++) {
        const x = 554.55 + 3.1 * i
        assert.ok(top(x + 0.05, z) > 2.85)
        assert.ok(Math.abs(top(x + 1.55, z) - 2.775) < 0.01)
        assert.equal(walk.floor(x + 1.55, z), null)
      }
      for (const x of [553.85, 567.5]) {
        assert.equal(top(x, z), undefined)
        assert.equal(walk.floor(x, z), 0)
      }
      assert.equal(walk.floor(553.15, z), null)
      assert.equal(walk.floor(568.05, z), null)
    }
    assert.equal(top(559.1, 828.7), undefined)
    assert.equal(walk.floor(559.1, 828.12), null)
    assert.equal(walk.floor(559.1, 792.15), null)
    assert.equal(walk.floor(554.8, 808), null)
    assert.ok(walk.cameraDistance({ x: 559.1, y: 0, z: 828.7 }, 0, 4, 2.6) < 1)
    assert.equal(walk.cameraDistance({ x: 559.1, y: 0, z: 828.7 }, Math.PI, 4, 2.6), 4)
  })
  await t.test('trail stays open in both directions with shoulder room to each threshold', () => {
    assert.ok(trees.length > 0 && trees.every(({ x, z }) => x > 567 && (z < 830 || z > 836)))
    both(walk.floor, [
      [550.6, 787],
      [550, 811],
      [550.6, 859],
    ])
    both(walk.floor, [
      [550, 789.3],
      [559.1, 789.3],
      [559.1, 791.45],
    ])
    for (const d of [-1, 0, 1]) {
      both(walk.floor, [
        [550.6, 832.4],
        [559.1 + d, 832.4],
        [559.1 + d, 828.7],
      ])
      both(walk.floor, [
        [560.1 + d, 832.4],
        [560.1 + d, 836.23],
      ])
    }
    for (const x of [556, 562]) assert.equal(walk.floor(x, 829.55), null)
    assert.equal(walk.floor(560.1, 859.35), null)
    assert.equal(walk.floor(560.1, 843), null)
    for (const x of [558.05, 562.12]) {
      both(walk.floor, [
        [560.1, 832.4],
        [560.1, 841],
        [x, 842.5],
        [x, 844.2],
        [560.1, 845.7],
        [560.1, 857.8],
      ])
    }
  })
  await t.test('six short beds, transverse banks, twelve long beds and four propagation rows', () => {
    function raised(x, z) {
      assert.ok(Math.abs(top(x, z) - 0.29) < 0.01)
      assert.equal(walk.floor(x, z), null)
    }
    for (const x of [554.35, 556.7, 558.63, 561.55, 563.5, 565.5])
      for (const z of [838.47, 848.95, 854.3]) raised(x, z)
    for (const x of [555.69, 564.6]) for (const z of [841.32, 843.29, 845.24]) raised(x, z)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 8; j++) {
        const x = 561.63 + 1.05 * i,
          z = 795.98 + 1.1 * j
        assert.ok(Math.abs(top(x, z) - 0.34) < 0.01)
        assert.equal(walk.floor(x, z), null)
      }
  })
})

test('SW 17th turn, parking and the walk past the stadium service entrance', () => {
  const turn = [
    [472, 887.25],
    [483, 892.9],
    [487.6, 895.8],
    [489.1, 898.5],
    [489.45, 902.4],
    [489.4, 915],
    [488, 917],
    [486.8, 918.4],
    [484, 919.2],
    [479, 919.3],
    [476, 919.65],
    [474.6, 921],
    [474.17, 923],
    [474.17, 926.02],
  ]
  for (const points of [turn, turn.toReversed()]) {
    const path = route(points)
    for (let m = 0; m <= path.length; m += 0.15) {
      const { x, z, angle } = path.sample(m)
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c))
    }
  }
  const walk = walkingMap()
  const car = nearby(474.17, 926.02, true, 0.5)
  assert.ok(car)
  const exit = walk.exit({ ...car, angle: Math.PI })
  assert.ok(exit)
  both(
    (x, z, y) => walk.floor(x, z, y, car),
    [
      [exit.x, exit.z],
      [483.5, 920.2],
      [488.7, 909.7],
      [490, 902.45],
      [485, 893.1],
      [473.6, 887.4],
      [479, 877],
      [488, 865],
      [495, 851],
      [495, 849.2],
      [506, 850],
      [540, 850],
      [550.6, 852.4],
      [550.6, 832.4],
    ],
  )
})
