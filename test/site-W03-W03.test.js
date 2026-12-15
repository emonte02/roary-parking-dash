import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import cut from '../src/sites/W03-W03/drive-cut.json' with { type: 'json' }
import { westThree } from '../src/sites/W03-W03/model.js'
import { W03, at, court, depth, view, stations, rows } from '../src/sites/W03-W03/plan.js'
import { clearVerge, namedPlaces, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { drive } from './drive.js'

const close = (a, b, t = 0.035) => assert.ok(Math.abs(a - b) < t, String(a) + ' expected near ' + b)
const pos = (u, y, v) => {
  const [x, z] = at(u, v)
  return new Vector3(x, y, z)
}
const root = new Group(),
  trees = []
westThree(root, (...args) => trees.push(args))
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)
function hit(a, b) {
  const delta = b.clone().sub(a)
  return new Raycaster(a, delta.clone().normalize(), 0, delta.length()).intersectObject(root, true)[0]
}
const top = (u, v, h = 10) => hit(pos(u, h, v), pos(u, -1, v))?.point.y
function both(points, mode = 'walk', floor = walk.floor) {
  for (const path of [points, points.toReversed()])
    assert.equal(trace({ mode, points: path }, floor, drive), null, mode + ' ' + path)
}

test('W03 · the west gable drops before the notch and the court has a separate low roof', () => {
  assert.equal(groundPlans.W03, W03)
  assert.equal(W03.length, 1)
  close(at(0, 0)[0], 273.9)
  close(at(71.55, 0)[1], 888.62)
  close(top(3, 4.68), 5.04)
  close(top(6.8, 4.68), 5.2)
  close(top(69, 4.68), 5.2)
  close(top(61, -0.32), 4.04)
  close(top(11, 9.62), 4.05)
  close(top(3, 11), 0.074)
  for (const u of [7, 32, 70]) {
    close(top(u, 13), 3.58)
    close(top(u, 15.99), 3.58)
    assert.equal(top(u, 16.28), undefined)
  }
  for (const x of [2, 6.7, 37, 69]) assert.equal(walk.floor(...at(x, 4)), null)
  close(hit(pos(-2, 2, 4), pos(2, 2, 4)).distance, 2)
  close(hit(pos(73, 2, 4), pos(70, 2, 4)).distance, 1.45)
})

test('W03 · one short entrance hood, shaded sashes and solid recessed leaves', () => {
  for (const u of [39.5, 45.1, 48.4, 56.1, 58.65]) {
    close(hit(pos(u, 1.6, -1), pos(u, 1.6, 1)).distance, 1.16)
    close(hit(pos(u, 0.8, -1), pos(u, 0.8, 1)).distance, 1)
  }
  close(top(60.1, -0.9), 2.89)
  close(top(55, -0.9), 0.042) // The low bed is open to the sky.
  close(top(64.55, -8.52), 1.1)
  assert.equal(walk.floor(...at(64.55, -8.52)), null)
  for (const [u, w] of [[60.1, 1.02], ...court]) {
    const north = u === 60.1
    const v = (d) => (north ? -d : depth + d)
    const ray = (x, y) => hit(pos(x, y, v(0.8)), pos(x, y, v(-0.4))).distance
    close(ray(u, 1.55), 0.96)
    close(ray(u + w / 2 + 0.09, 1.55), 0.8)
    close(ray(u, 2.55), w > 2 ? 0.96 : 0.8)
    close(top(u, v(0.52), 1), 0.074)
    const access = [at(u, v(1.8)), at(u, v(0.48))]
    if (!north) {
      // Two leaves face posts. Turn into their bays behind the inner row.
      const lane = stations.some((s) => Math.abs(s - u) < 0.5) ? u - 0.85 : u
      if (lane !== u) access.unshift(at(lane, v(1.8)))
      access.unshift(at(lane, 19.4))
    }
    both(access)
    assert.equal(walk.floor(...at(u, v(0.18))), null)
    assert.equal(walk.floor(...at(u, v(0.32))), 0)
  }
})

test('W03 · the open apron carries two-way foot traffic between individually solid post rows', () => {
  assert.equal(stations.length, 12)
  assert.equal(rows.length, 2)
  for (const u of stations) {
    for (const v of rows) {
      assert.equal(walk.floor(...at(u, v)), null)
      assert.equal(walk.floor(...at(u, v + 0.48)), 0)
      close(hit(pos(u - 1, 1.54, v), pos(u + 1, 1.54, v)).distance, 0.936)
    }
  }
  for (const v of [10.56, 12.58, 13.88, 15.4]) both([at(-2.4, v), at(72.17, v)])
  for (const u of [8.5, 18, 36, 47.7, 59.65]) {
    both([at(u, 19.35), at(u, 9.92)])
    close(top(u, 13, 1), 0.074)
    close(hit(pos(u, 1, 13), pos(u, 5, 13)).point.y, 3.43)
    for (const direction of [-1, 1]) {
      const p = pos(u, 0, 13.2),
        ahead = pos(u + direction, 0, 13.2)
      const angle = Math.atan2(ahead.x - p.x, ahead.z - p.z)
      for (const [distance, height] of [
        [5.65, 2.55],
        [8, 5.6],
      ]) {
        const d = walk.cameraDistance(p, angle, distance, height)
        const camera = pos(u - d * direction, 1.3 + ((height - 1.3) * d) / distance, 13.2)
        assert.equal(hit(pos(u, 1.3, 13.2), camera), undefined)
      }
    }
  }
})

const fork = [[337.1, 876.6], [333.8, 881.6], [333.95, 885], at(60.1, -0.52)]
test('W03 · sweep the street and west turn, park, exit and take either fork', () => {
  assert.equal(trees.filter(([k]) => k === 1).length, 4)
  assert.equal(trees.filter(([k]) => k === 0).length, 10)
  for (const [, x, z] of trees) assert.ok(clearVerge(x, z, 0))
  // Verify the proposed generator input independently of the shared
  // driving mask. The through lane and west turn must survive the cut.
  function inCut([x, z]) {
    let inside = false
    let [a, b] = cut.at(-1)
    for (const [u, v] of cut) {
      if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b)) inside = !inside
      a = u
      b = v
    }
    return inside
  }
  for (const u of [0, 1.8, 4.5, 6.5, 36, 71.55]) assert.ok(inCut(at(u, depth)))
  for (const u of stations) for (const v of rows) assert.ok(inCut(at(u, v)))
  for (const drift of [-0.3, 0, 0.3]) {
    both(
      [
        [278, 864.5 + drift],
        [320, 865 + drift],
        [370, 865 + drift],
      ],
      'drive',
    )
    const curve = Array.from({ length: 17 }, (_, i) => {
      const t = (i * Math.PI) / 32
      return [275.5 - (7 + drift) * Math.cos(t), 905 + (7 + drift) * Math.sin(t)]
    })
    const turn = [[268.5 - drift, 883], ...curve, [342, 911.75 + drift], [359, 911.75 + drift]]
    for (const p of turn) assert.ok(!inCut(p))
    both(turn, 'drive')
  }
  const bay = nearby(340.32, 850.22, true, 1)
  assert.ok(bay && !bay.use)
  both(
    [
      [340.32, 844.6],
      [bay.x, bay.z],
    ],
    'drive',
  )
  const exit = walk.exit(bay)
  assert.ok(exit)
  both(
    [[exit.x, exit.z], [338.9, 854.9], [335, 854.9], [335.3, 865], [336.42, 871.5], ...fork],
    'walk',
    (x, z, y) => walk.floor(x, z, y, bay),
  )
  both([
    [337.5, 877.4],
    [341.5, 882],
    [344.4, 885.3],
    [346.6, 887.65],
    [346.9, 906.9],
  ])
  close(top(60.1, -3.4, 1), 0.074)
  close(top(72.2, -1, 1), 0.074)
  close(top(72.1, 8, 1), 0.074)
})

test('W03 · named arrival sees the door and the proposed street stop clears both camera blends', () => {
  const [, name, ...pin] = namedPlaces.find(([code]) => code === 'W03')
  const stop = landingAt(...point(pin), name)
  assert.equal(coreViews.W03, view)
  assert.equal(stop.view, view)
  const landing = walk.landing(...point(pin), stop, name)
  close(landing.x, view[0])
  close(landing.z, view[2])
  both([[landing.x, landing.z], ...fork])
  const door = pos(60.1, 1.5, 0.16)
  assert.ok(hit(new Vector3(...view.slice(0, 3)), pos(60.1, 1.5, 0.35)).point.distanceTo(door) < 0.05)
  // Shared arrival table is connected in the integrated tree.
  const x = 329,
    z = 865
  assert.equal(drive(x, z, 0, Math.PI / 2), 0)
  for (const portrait of [true, false])
    for (const chase of [0, 1]) {
      const zoom = portrait ? 1.62 - chase * 0.39 : 1.08
      const eye = new Vector3(x - (13 - chase * 3.4) * zoom, (11.55 - chase * 8.02) * zoom, z)
      let last = eye
      for (let i = 1; i <= 140; i++) {
        const time = 0.02 * i,
          t = Math.min(1, time / 1.18),
          mix = t * t * (3 - 2 * t)
        const camera = eye.clone().lerp(new Vector3(view[0] - time * 2, view[1] + time, view[2]), mix)
        camera.y += revealLift(view, mix)
        assert.equal(hit(last, camera), undefined)
        last = camera
      }
    }
})
