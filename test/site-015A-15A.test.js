import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import edges from '../src/sites/015A-15A/edges.json' with { type: 'json' }
import { baseballCage } from '../src/sites/015A-15A/model.js'
import { baseballCagePlan, fieldEdge } from '../src/sites/015A-15A/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

test('west road and lot turn fit both bumpers as well as the rear axle', () => {
  const turn = [
    [375.3, 800],
    [375.1, 785],
    [375.4, 783],
    [376.25, 781.7],
    [377.5, 781.1],
    [379, 780.9],
    [384, 780.9],
    [386.8, 780.9],
    [388.2, 780.3],
    [389.7, 778.6],
    [390, 776],
    [390, 772],
    [389, 714],
  ]
  for (const points of [
    turn,
    turn.toReversed(),
    [
      [387.4, 708],
      [389.6, 816],
    ],
    [
      [393.2, 816],
      [391.1, 708],
    ],
  ]) {
    const path = route(points)
    for (let i = 0; i < path.length; i += 0.15) {
      const { x, z, angle } = path.sample(i)
      const s = Math.sin(angle),
        c = Math.cos(angle)
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const u of [-carWidth / 2, carWidth / 2])
        for (const v of [-carLength / 2, 0, carLength / 2]) {
          assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c), 'swept turn near ' + [x, z])
        }
    }
  }
  assert.ok(nearby(375.3, 799.8, true, 8))
})

function buildCage(t) {
  const scene = new Group()
  const context = new Proxy({}, { get: () => () => {} })
  for (const [key, value] of Object.entries({
    document: { createElement: () => ({ getContext: () => context }) },
    Path2D: class {},
  })) {
    const original = globalThis[key]
    globalThis[key] = value
    t.after(() => {
      if (original === undefined) delete globalThis[key]
      else globalThis[key] = original
    })
  }
  baseballCage(scene)
  batch(scene)
  scene.updateMatrixWorld(true)
  return scene
}

test('015A metal shelter, practice strip and gate to the third-base side', async (t) => {
  const scene = buildCage(t)
  assert.equal(groundPlans['15A'], baseballCagePlan)
  assert.equal(coreViews['15A'], undefined)
  const walk = walkingMap(scene)
  const cast = (p, d) => new Raycaster(new Vector3(...p), new Vector3(...d)).intersectObject(scene, true)[0]
  const top = (x, z) => cast([x, 12, z], [0, -1, 0])?.point.y
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.055, a + ' vs ' + b)
  function both(points, map = walk) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, map.floor), null)
  }

  await t.test('double slope, three raised hoods, open south bays and closed backstops', () => {
    near(top(421.3, 722.3), 5.61)
    for (const side of [-1, 1]) {
      near(top(421.3, 722.3 + side * 10.6), 4.64)
      near(top(421.3, 722.3 + side * 5.35), 5.13)
    }
    for (const x of [417.85, 424.4, 430.95]) {
      near(top(x, 722.3), 6)
      near(cast([x, 1.6, 736], [0, 0, -1]).point.z, 712.12)
      near(cast([x, 3.3, 736], [0, 0, -1]).point.z, 733)
      for (const d of [-1, 0, 1])
        both([
          [x + d, 742],
          [x + d, 733.25],
        ])
    }
    for (const x of [414.55, 421.1, 427.7, 434.25]) near(cast([x, 1.35, 736], [0, 0, -1]).point.z, 732.74)
    assert.equal(scene.children.filter((o) => o.material?.map).length, 1)
  })

  await t.test('gate leaves stop either shoulder and leave the 3.6 m ramp-free opening', () => {
    for (const z of [744, 764.65, 768.35, 775]) assert.equal(walk.floor(413.5, z), null)
    for (const z of [764.85, 768.15]) assert.equal(walk.floor(414.5, z), null)
    for (const d of [-1.3, 0, 1.3]) {
      both([
        [408, 766.5 + d],
        [416, 766.5 + d],
        [418, 766.5],
      ])
      near(top(414.3, 766.5 + d), 0.074)
    }
    assert.ok(walk.cameraDistance({ x: 416, y: 0, z: 766.5 }, Math.PI / 2, 4, 2.6) >= 4)
    both([
      [375.4, 799.7],
      [375.2, 790.3],
      [398.12, 790.3],
      [398.12, 766.5],
      [418, 766.5],
      [424.4, 762],
      [424.4, 733.25],
    ])
  })

  await t.test('taper meets the field wall and preserves the BBS team gate', () => {
    assert.deepEqual(edges, [
      { id: 'bbs-bullpen', point: [418, 0, 782], width: 3, heading: 180, kind: 'gate', owner: '015-BBS' },
    ])
    for (const d of [-1, 0, 1]) {
      near(top(418 + d, 781.96), 0.043)
      assert.equal(top(418 + d, 782.04), undefined)
      both([
        [418 + d, 777],
        [418 + d, 784],
      ])
    }
    for (const [x, z] of fieldEdge.slice(1, -1)) {
      near(top(x - 0.05, z), 0.043)
      assert.equal(top(x + 0.05, z), undefined)
    }
    for (const x of [418.8, 421.55, 424.3]) {
      assert.ok(top(x, 739.75) > 0.09)
      assert.ok(top(x, 758.2) > 0.09)
    }
    for (const [x, z] of [
      [416.7, 761.9],
      [426.2, 759.6],
    ])
      assert.equal(walk.floor(x, z), null)
  })

  await t.test('after the stadium supplies its ground solids the roof is walkable underneath', () => {
    // The wave base still labels the 15A roof BBS. In the isolated checkout
    // only, model the removal of that generic blocker while building the index.
    const standalone = !groundPlans.BBS
    let index
    try {
      if (standalone) groundPlans.BBS = []
      index = walkingMap(scene)
    } finally {
      if (standalone) delete groundPlans.BBS
    }
    for (const x of [417.85, 424.4, 430.95]) {
      for (const d of [-2, 0, 2])
        both(
          [
            [x + d, 735],
            [x + d, 712.7],
          ],
          index,
        )
      assert.equal(index.floor(x, 712.1), null)
      assert.equal(index.cameraDistance({ x, y: 0, z: 730 }, Math.PI, 4, 2.6), 4)
    }
    for (const x of [414.55, 421.1, 427.7, 434.25]) {
      for (const z of [712.5, 718.3, 722.3, 731.7, 732.6]) assert.equal(index.floor(x, z), null)
    }
  })
})
