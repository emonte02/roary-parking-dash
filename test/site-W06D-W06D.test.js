import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, nearby, route } from '../src/route.js'
import { softballCage } from '../src/sites/W06D-W06D/model.js'
import { W06D } from '../src/sites/W06D-W06D/plan.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const model = new Group()
softballCage(model, () => assert.fail('Keep the tennis verge open'))
batch(model)
model.updateMatrixWorld(true)
const walk = walkingMap(model)
function cast(from, to) {
  const origin = new Vector3(...from)
  const dir = new Vector3(...to).sub(origin)
  const length = dir.length()
  return new Raycaster(origin, dir.normalize(), 0, length).intersectObject(model, true)[0]
}
const top = (x, z, y = 10) => cast([x, y, z], [x, -0.1, z])?.point.y
function close(v, t, d = 0.05) {
  assert.ok(Math.abs(v - t) < d, `${v} outside ${t} ± ${d}`)
}

test('W06D · one ground enclosure below the overhanging gable roof, no new pin', () => {
  assert.equal(groundPlans.W06D, W06D)
  assert.equal(coreViews.W06D, undefined)
  assert.equal(W06D.length, 1)
  const [nw, sw, se, ne] = W06D[0]
  close(ne[0] - nw[0], 20.24)
  close(se[1] - ne[1], 13.84)
  assert.ok(ne[1] > nw[1] && sw[0] < nw[0])
  for (const x of [331.2, 341.6, 352.1]) {
    close(top(x, 419.15), 6.84, 0.08)
    for (const [z, h] of [
      [411.45, 4.38],
      [415.15, 5.56],
      [423.15, 5.56],
      [426.85, 4.38],
    ])
      close(top(x, z), h, 0.08)
  }
  for (const [x, z] of [
    [330.6, 419],
    [352.7, 419],
    [341.65, 410.95],
    [341.65, 427.34],
  ])
    assert.ok((top(x, z) ?? 0) < 0.1)
})

test('W06D · four steel frames, transparent upper nets and open gable peaks', () => {
  for (const [x, z] of [
    [331.55, 425.87],
    [338.31, 425.93],
    [344.87, 425.99],
    [351.6, 426.05],
  ]) {
    const leg = cast([x, 2.5, 430], [x, 2.5, z])
    assert.ok(leg?.object.isInstancedMesh)
    close(leg.point.z, z + 0.11)
  }
  for (const [a, b] of [
    [330, 333],
    [354, 350],
  ]) {
    assert.equal(cast([a, 5.3, 419.15], [b, 5.3, 419.15]), undefined)
    const fabric = cast([a, 2.9, 417], [b, 2.9, 417])
    assert.equal(fabric.object.material.transparent, true)
    assert.equal(fabric.object.material.depthWrite, false)
    assert.ok(cast([a, 1, 417], [b, 1, 417])?.object.isInstancedMesh)
  }
  const calls = []
  model.traverse((o) => {
    if (o.material?.map) calls.push(o)
  })
  assert.equal(calls.length, 2)
  assert.ok(calls.every((o) => o.material.map.image.data.byteLength <= 1024))
})

test('W06D · both closed returns, clear approaches and paved connections at grade', () => {
  // Both aprons are open to the outside and stop at the screened returns.
  for (const [x, z, sign] of [
    [331.6, 418.2, -1],
    [351.72, 416, 1],
  ]) {
    close(cast([x + sign * 2, 1, z], [x - sign, 1, z]).point.x, x, 0.09)
    assert.equal(walk.floor(x, z), null)
    const outside = x + sign * 1.45
    assert.equal(walk.floor(outside, z), 0)
    const p = { x: outside, y: 0, z }
    assert.ok(walk.cameraDistance(p, (sign * Math.PI) / 2, 5.65, 2.55) < 1.45)
    // Looking into the cage, the clubhouse limits the west camera while
    // the open bend on the east allows a full chase distance.
    assert.ok(walk.cameraDistance(p, (-sign * Math.PI) / 2, 5.65, 2.55) >= (sign < 0 ? 1 : 5.65))
  }
  for (const z of [412.3, 426]) assert.equal(walk.floor(342, z), null)
  for (const z of [410.5, 427.55]) assert.equal(walk.floor(342, z), 0)
  // Before stadium integration the original SC polygon still blocks
  // the strip under the eaves. Check the physical gap on both revisions.
  for (const z of [411.35, 426.95]) {
    assert.equal(cast([342, 0.2, z], [342, 2.4, z]), undefined)
    assert.ok(top(342, z) > 4)
    if (groundPlans.SC) assert.equal(walk.floor(342, z), 0)
  }
  for (let z = 414; z < 426; z += 0.25) {
    const lip = 354.71 + (z - 414) * 0.024
    close(top(lip - 0.05, z, 0.2), -0.026, 0.004)
    const pad = top(352.2, z, 0.2)
    assert.ok(pad >= 0.029 && pad <= 0.045) // Include the shallow expansion joints.
  }
  close(top(330.35, 418.2, 0.2), 0.02, 0.004)
  close(top(341, 432, 0.2), -0.037, 0.004)
})

test('W06D · tennis parking exit and both directions of the bends to the aprons', () => {
  const bay = nearby(407.48, 482.5, true, 8)
  assert.ok(bay?.open)
  close(bay.x, 407.48)
  close(bay.z, 488.49)
  const turn = route([
    [423.1, 454],
    [422.1, 458],
    [419.5, 465],
    [415.6, 473.6],
    [411.3, 478.1],
    [408, 479.47],
    [405.06, 480.69],
  ])
  for (let d = 0; d <= turn.length; d += 0.15) {
    const { x, z, angle } = turn.sample(d)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    assert.equal(nearby(x, z, false, 2.25), null)
    for (const u of [-carWidth / 2, carWidth / 2])
      for (const v of [-carLength / 2, carLength / 2])
        assert.ok(drivable(x + u * c + v * s, z - u * s + v * c))
  }
  const exit = walk.exit(bay)
  assert.ok(exit)
  function cross(points) {
    for (const path of [points, points.toReversed()]) {
      const at = trace({ mode: 'walk', points: path }, (x, z, y) => walk.floor(x, z, y, bay))
      assert.equal(at, null, 'blocked at ' + at)
    }
  }
  cross([
    [exit.x, exit.z],
    [405.53, 482],
    [397, 478.6],
    [393.5, 473],
    [387, 470],
    [376.7, 469],
    [376.7, 436.39],
    [363, 436.39],
  ])
  for (const d of [-0.48, 0, 0.48]) {
    cross([
      [376.7, 436.39 + d],
      [328.6, 436.39 + d],
    ])
    cross([
      [363 + d, 436.39],
      [357.7 + d, 430.4],
      [356.35 + d, 426.4],
      [356.35 + d, 416],
      [353.04, 416],
    ])
  }
  cross([
    [356.35, 425],
    [356.35, 413.25],
    [354, 412.35],
  ])
  cross([
    [329.2, 436.39],
    [329.2, 418.2],
    [330.08, 418.2],
  ])
  // Once the legacy SC block is replaced, check shoulders on the shared
  // 2.2 m west path as well as the approach to the net return.
  if (groundPlans.SC)
    for (const d of [-0.49, 0, 0.49])
      cross([
        [328.6 + d, 436.39],
        [328.6 + d, 418.2],
        [330.8, 418.2],
      ])
})
