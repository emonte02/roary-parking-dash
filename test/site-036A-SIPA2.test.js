import { canvasPaths } from './textures.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { walkingMap } from '../src/walking.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { lotSpaces, nearby } from '../src/route.js'
import { carWidth, carLength } from '../src/vehicle.js'
import { trace } from '../scripts/sites/checks.mjs'
import edges from '../src/sites/036A-SIPA2/edges.json' with { type: 'json' }
import {
  SIPA2,
  view,
  court,
  decks,
  flights,
  steps,
  trim,
  turns,
  westWingFloor,
  westWingStairCamera,
} from '../src/sites/036A-SIPA2/plan.js'

function close(actual, expected, tolerance = 0.035) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} expected near ${expected}`)
}

test('036A West Wing, courtyard and public approaches', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ scale() {}, fillRect() {}, ...canvasPaths, fillText() {} }),
    }),
  }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { westWing } = await import('../src/sites/036A-SIPA2/model.js')
  const { veterans } = await import('../src/sites/C01-TWR/model.js')
  const { glazing } = await import('../src/materials.js')
  const scene = new Group(),
    plants = []
  westWing(scene, (...item) => plants.push(item), [], new Set())
  veterans(scene, () => {}, [], new Set())
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  function hit(from, to) {
    const p = new Vector3(...from),
      d = new Vector3(...to).sub(p)
    const length = d.length()
    return new Raycaster(p, d.normalize(), 0, length).intersectObject(scene, true)[0]
  }
  const top = (x, z, y = 32) => hit([x, y, z], [x, -1, z])?.point.y
  function both(points) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, walk.floor), null, JSON.stringify(path))
  }
  await t.test('Low western shoulder, high return, covered doorways and three corner window bands', () => {
    assert.equal(groundPlans.SIPA2, SIPA2)
    close(top(871, 546), 8.84)
    close(top(884, 563), 21.93)
    close(top(880, 581), 21.93)
    close(top(895, 551), 25.17)
    close(top(904, 571), 8.84)
    close(hit([865.65, 1, 557], [865.65, 12, 557]).point.y, 4.08)
    for (const y of [10.2, 14.5, 18.7]) {
      assert.equal(hit([910, y, 530], [910, y, 540]).object.material, glazing)
      assert.notEqual(hit([907, y, 530], [907, y, 540]).object.material, glazing)
    }
    assert.equal(hit([913, 1.3, 546.4], [907, 1.3, 546.4]).object.material, glazing)
    assert.equal(hit([863, 1.3, 550.3], [867, 1.3, 550.3]).object.material, glazing)
    for (const [x, z] of [
      [900, 582],
      [866.8, 550],
      [908.5, 546.7],
      [894, 540],
      [902.3, 558],
      [864.94, 554.8],
      [909.55, 538.2],
      [917, 563.84],
    ])
      assert.equal(walk.floor(x, z), null)
    // Beyond the rake, the high concrete cutout clears a walker.
    assert.equal(walk.floor(911.35, 538.25), 0)
    both([
      [863.54, 531],
      [863.54, 550],
      [865.65, 550],
    ])
    both([
      [863.54, 588],
      [863.54, 534],
    ])
    both([
      [916, 546.7],
      [909.55, 546.7],
    ])
    both([
      [919, 571],
      [914, 573.2],
      [912.85, 573.8],
    ])
    assert.ok(plants.some(([, x, z]) => x > 912 && z > 561 && z < 566))
    assert.ok(plants.some(([, x, z]) => x < 902 && z < 537))
  })
  await t.test(
    'Grade opening is paved across the seam, with independent elevated contacts above the south passage',
    () => {
      assert.deepEqual(edges, [
        { id: 'sipa-court', kind: 'sidewalk', point: court, width: 4, heading: 90, owner: '036A-SIPA2' },
      ])
      const [x, , z] = court
      for (let d = -2; d <= 2; d += 0.25) {
        close(top(x - 0.01, z + d, 1), 0.055)
        both([
          [917, z + d],
          [922.15, z + d],
        ])
      }
      for (const p of [
        [915, 536.1],
        [915, 542],
        [918, 544.1],
        [920, 560],
        [920.5, 588],
      ])
        close(top(...p, 1), 0.055)
      both([
        [919, 560],
        [922.2, 560],
      ])
      both([
        [918.8, 618],
        [918.8, 615.8],
        [914.8, 612.1],
        [908.55, 612.1],
        [908.55, 593.45],
        [918, 593.45],
        [920.5, 590],
        [920.5, 575],
        [919, 571],
        [919, 548],
      ])
      for (const y of [4.57, 8.84, 13.11, 17.38]) {
        for (const dz of [-0.924, 0, 0.924]) {
          const h = hit([922, y - 0.14, 581.8 + dz], [920, y - 0.14, 581.8 + dz])
          close(h?.point.x, 921.45)
        }
        assert.equal(hit([922, y + 1.2, 581.8], [920, y + 1.2, 581.8]).object.material, glazing)
      }
      assert.equal(hit([920.5, 0.2, 581.8], [920.5, 3.95, 581.8]), undefined)
    },
  )
  await t.test(
    'Six stair runs meet the landings in both directions, with no jumps through the soffit',
    () => {
      const floor = (x, z, previous) => {
        const level = westWingFloor(x, z, previous)
        return level === undefined ? walk.floor(x, z, previous) : level
      }
      for (const f of flights) {
        const run = f.length - 2 * trim
        for (let i = 0; i < steps; i++) {
          const d = trim + (run * (i + 0.5)) / steps
          const x = f.x + f.dx * d,
            z = f.z + f.dz * d
          const target = f.low + (f.rise * (i + 1)) / steps
          close(top(x, z, target + 0.34), target)
          close(floor(x, z, target), target, 0.1)
          assert.ok(westWingStairCamera(x, z))
        }
      }
      const climb = [[907.5, 564.8], ...turns, ...turns, turns[0], [906.08, 567.8], [905, 571]]
      for (const [points, y] of [
        [climb, 0],
        [climb.toReversed(), 8.84],
      ]) {
        assert.equal(trace({ mode: 'walk', points, y }, floor), null)
      }
      assert.equal(westWingFloor(911.7, 563.82, 0), null)
      assert.equal(westWingFloor(911.7, 564.58, 0.79), null)
      assert.equal(westWingFloor(912, 568, 8.84), null)
      assert.equal(westWingFloor(916, 547, 0), undefined)
      assert.equal(westWingStairCamera(914, 546), false)
      close(floor(911.69, 558.09, 0), 0)
      close(floor(911.69, 558.09, 3.05), (2 * decks[1]) / 3)
      close(floor(911.69, 558.09, 7.4), decks[1] + (2 * (decks[2] - decks[1])) / 3)
    },
  )
  await t.test('Map stop and chase cameras clear Veterans and the tower on the westward reveal', () => {
    const [, name, u, v] = namedPlaces.find(([id]) => id === 'SIPA2')
    assert.equal(name, 'School of International & Public Affairs II')
    const car = landingAt(...point([u, v]), name)
    assert.equal(car.view, view)
    assert.equal(coreViews.SIPA2, view)
    assert.ok(onStreet(car.x, car.z))
    assert.ok(walk.exit(car))
    const arrival = walk.landing(...point([u, v]), car, name)
    assert.ok(arrival.z < 536 && arrival.x > 915)
    for (const p of [car, { x: 922, z: 619, angle: Math.PI / 2 }]) {
      for (const [distance, y] of [
        [13 * 1.62, 11.55 * 1.62],
        [9.6 * 1.23, 3.53 * 1.23],
        [13 * 1.08, 11.55 * 1.08],
        [9.6 * 1.08, 3.53 * 1.08],
      ]) {
        const eye = new Vector3(p.x - distance * Math.sin(p.angle), y, p.z - distance * Math.cos(p.angle))
        assert.equal(hit(eye.toArray(), [p.x, 1, p.z]), undefined)
        for (let i = 0; i <= 100; i++) {
          const t = i / 100,
            seconds = t * 1.18,
            mix = t * t * (3 - 2 * t)
          const c = eye.clone().lerp(new Vector3(view[0] - 2 * seconds, view[1] + seconds, view[2]), mix)
          c.y += revealLift(view, mix)
          assert.ok(!hit([c.x, 55, c.z], [c.x, c.y - 0.18, c.z]), 'camera obstructed at ' + c.toArray())
        }
      }
    }
    for (const aspect of [390 / 844, 844 / 390])
      for (const time of [1.18, 1.6, 2, 2.4, 2.8]) {
        const lens = new PerspectiveCamera(aspect < 1 ? 93.5 : 52, aspect, 0.18, 420)
        lens.position.set(view[0] - 2 * time, view[1] + time, view[2])
        lens.lookAt(...view.slice(3))
        lens.updateMatrixWorld()
        for (const xyz of [
          [913.55, 23.16, 538.5],
          [909, 1.3, 546.7],
        ]) {
          const p = new Vector3(...xyz).project(lens)
          assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1)
        }
      }
  })
})

test('Tower parking approach keeps both wheel tracks on pavement and clear of occupied bays', () => {
  const drive = (x, z, y, heading) => {
    const s = Math.sin(heading),
      c = Math.cos(heading)
    for (const side of [-carWidth / 2, carWidth / 2])
      for (const end of [-carLength / 2, 0, carLength / 2])
        if (!onStreet(x + side * c + end * s, z - side * s + end * c)) return null
    return nearby(x, z, false, 2.25) ? null : 0
  }
  const points = [
    [915.5, 641],
    [915.5, 624.5],
    [916, 622.4],
    [917.6, 620.6],
    [919.9, 619.5],
    [934, 619.5],
  ]
  for (const path of [points, points.toReversed()])
    assert.equal(trace({ mode: 'drive', points: path }, null, drive), null)
  const bay = lotSpaces.find((b) => b.open && !b.use && b.x > 906 && b.x < 911 && b.z > 622 && b.z < 648)
  assert.ok(bay)
  assert.ok(walkingMap().exit(bay))
  assert.equal(
    trace(
      {
        mode: 'drive',
        points: [
          [915.5, bay.z],
          [bay.x, bay.z],
        ],
      },
      null,
      drive,
    ),
    null,
  )
})
