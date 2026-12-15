import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby, route } from '../src/route.js'
import { soccerStorage } from '../src/sites/018B-18B/model.js'
import { storageB } from '../src/sites/018B-18B/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
soccerStorage(model, () => assert.fail('Keep the grass approach clear'))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
const near = (v, expected, tolerance = 0.02) =>
  assert.ok(Math.abs(v - expected) < tolerance, v + ' vs ' + expected)

function ray(from, direction) {
  return (
    new Raycaster(new Vector3(...from), new Vector3(...direction).normalize()).intersectObject(model, true)[0]
      ?.distance ?? Infinity
  )
}
const height = (x, z, y = 6) => y - ray([x, y, z], [0, -1, 0])

test('18B has one 108 ft² exterior at the southwest corner, away from the stand', () => {
  assert.equal(groundPlans['18B'], storageB)
  assert.equal(coreViews['18B'], undefined)
  assert.equal(storageB.length, 1)
  const length = 10 - ray([432, 1, 699.1], [1, 0, 0]) - ray([442, 1, 699.1], [-1, 0, 0])
  const width = 10 - ray([436, 1, 695], [0, 0, 1]) - ray([436, 1, 705], [0, 0, -1])
  near(length * width, 108 * 0.3048 ** 2, 0.08)
  assert.ok(length > width)
  assert.equal(height(440, 669), -Infinity)
  assert.equal(onStreet(437, 700.25), false)
  for (const x of [435.06, 437, 438.94]) {
    near(height(x, 700.25), 2.79)
    for (const s of [-1, 1]) near(height(x, 700.25 + s * 1.62), 2.33)
  }
  assert.equal(height(437, 702.1), -Infinity)
  assert.equal(height(434.85, 700.25), -Infinity)
  assert.equal(model.children.length, 1)
  assert.ok(model.children[0].geometry.index.count / 3 <= 120)
  assert.equal(model.children[0].material.map, null)
})

test('closed bay with projecting trim, walkable sill and solid walls agree at shoulder clearance', () => {
  for (const z of [699.85, 700.25, 700.65]) {
    near(ray([441, 1.35, z], [-1, 0, 0]), 2.265)
    assert.equal(walk.floor(439.01, z), null)
    assert.equal(walk.floor(439.17, z), 0)
    near(height(439.17, z, 1), 0.021)
  }
  // A ray can see the edge of a leaf where the player's shoulder would
  // still touch the adjoining jamb. Step back to reach the full width.
  for (const z of [699.44, 701.06]) {
    near(ray([441, 1.35, z], [-1, 0, 0]), 2.265)
    assert.equal(walk.floor(439.09, z), null)
    assert.equal(walk.floor(439.18, z), 0)
  }
  for (const z of [699.38, 701.12]) near(ray([441, 1.35, z], [-1, 0, 0]), 2.211, 0.005)
  for (const z of [699.32, 701.2]) {
    near(ray([441, 1.35, z], [-1, 0, 0]), 2.265)
    assert.equal(walk.floor(439.09, z), null)
  }
  for (const [x, z] of [
    [437, 700.25],
    [435, 700.25],
    [437, 698.55],
    [437, 701.9],
  ])
    assert.equal(walk.floor(x, z), null)
  const eye = { x: 439.45, y: 0, z: 700.25 }
  assert.ok(walk.cameraDistance(eye, Math.PI / 2, 5.65, 2.55) < 1)
  assert.equal(walk.cameraDistance(eye, -Math.PI / 2, 5.65, 2.55), 5.65)
})

function crossing(points, car) {
  for (const path of [points, points.toReversed()]) {
    const hit = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, car))
    assert.equal(hit, null, 'Blocked at ' + hit)
  }
}

test('Lot 31 parking exit and both ends of the southern walk reach the shed', () => {
  const bay = nearby(369.3, 679.28, true, 0.5)
  assert.ok(bay && onStreet(bay.x, bay.z))
  const exit = walk.exit(bay)
  assert.ok(exit)
  crossing(
    [
      [exit.x, exit.z],
      [374.5, 685],
      [375, 697.5],
      [389, 697.5],
      [398, 698],
      [410, 703],
      [420, 707.25],
      [440.1, 707.25],
      [440.1, 700.25],
      [439.35, 700.25],
    ],
    bay,
  )
  for (const dx of [-0.55, 0, 0.55])
    crossing([
      [452, 707.25],
      [440.1 + dx, 707.25],
      [440.1 + dx, 697.95],
      [434.35, 697.95],
      [434.35, 702.65],
      [440.1 + dx, 702.65],
    ])
  // The drive bends through the gap in the median before reaching the southern lane.
  const turn = route([
    [374.4, 666],
    [374.55, 676],
    [374.65, 680.9],
    [375.4, 683.4],
    [377.2, 685.1],
    [380.2, 685.7],
    [384.8, 685.7],
    [387.2, 686.5],
    [388.6, 688.4],
    [389.2, 691.4],
    [389.3, 693.6],
    [390.3, 696.1],
    [392.9, 697.5],
    [399, 697.7],
    [405, 697.7],
  ])
  for (let t = 0; t < turn.length; t += 0.15) {
    const { x, z, angle } = turn.sample(t)
    assert.equal(nearby(x, z, false, 2.25), null)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, 0, carLength / 2])
        assert.ok(onStreet(x + u * c + v * s, z - u * s + v * c), 'Off pavement at ' + t)
  }
})

test('the shed frames the landing on phones and leaves nearby map arrivals clear', () => {
  const tap = walk.landing(437, 700.25)
  assert.ok(tap && walk.floor(tap.x, tap.z) === 0)
  assert.ok(Math.hypot(tap.x - 437, tap.z - 700.25) < 8)
  for (const aspect of [390 / 844, 844 / 390]) {
    const camera = new PerspectiveCamera(52, aspect, 0.18, 420)
    for (const [distance, height] of [
      [8, 5.6],
      [5.65, 2.55],
    ]) {
      camera.position.set(439.45 + distance, height, 700.25)
      camera.lookAt(439.45 - distance * 0.3, 1.35, 700.25)
      camera.updateMatrixWorld()
      for (const z of [699.415, 701.085])
        for (const y of [0.09, 2.1]) {
          const p = new Vector3(438.735, y, z).project(camera)
          assert.ok(Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95 && p.z < 1)
        }
    }
    for (const id of ['FIUS', 'SAAC', 'Lot 31x', 'Lot 31']) {
      const [, name, ...pin] = namedPlaces.find(([code]) => code === id)
      const { x, z, angle, view } = landingAt(...point(pin), name)
      assert.ok(onStreet(x, z))
      const foot = walk.landing(...point(pin), null, name)
      assert.equal(walk.floor(foot.x, foot.z), 0)
      for (const chase of [0, 1]) {
        const zoom = aspect < 1 ? 1.62 - chase * 0.39 : 1.08
        const back = (13 - chase * 3.4) * zoom
        const road = new Vector3(
          x - back * Math.sin(angle),
          (11.55 - 8.02 * chase) * zoom,
          z - back * Math.cos(angle),
        )
        const line = road.clone().sub(new Vector3(x, 1, z))
        assert.ok(ray([x, 1, z], line.toArray()) > line.length())
        if (!view) continue
        for (let i = 0; i <= 28; i++) {
          const t = i / 10,
            p = Math.min(1, t / 1.18),
            mix = p * p * (3 - 2 * p)
          const eye = road.clone().lerp(new Vector3(view[0] - 2 * t, view[1] + t, view[2]), mix)
          eye.y += revealLift(view, mix)
          assert.ok(height(eye.x, eye.z, 60) < eye.y - 0.18)
        }
      }
    }
  }
})
