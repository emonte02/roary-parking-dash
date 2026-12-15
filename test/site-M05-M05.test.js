import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { groundPlans } from '../src/core-plans.js'
import { centerAnnex } from '../src/sites/M05-M05/model.js'
import { annexFloor, ground, M05, yaw } from '../src/sites/M05-M05/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'

function fixture() {
  const scene = new Group(),
    plants = []
  centerAnnex(scene, (...args) => plants.push(args), [], new Set())
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  // The integration branch installs annexFloor in the exterior floor list.
  function floor(x, z, y = 0) {
    const h = annexFloor(x, z, y)
    return h === undefined ? walk.floor(x, z, y) : h
  }
  function hit(x, y, z, dx, dy, dz) {
    const [a, b] = ground(x, z)
    const [u, v] = ground(x + dx, z + dz)
    const ray = new Raycaster(new Vector3(a, y, b), new Vector3(u - a, dy, v - b).normalize())
    return ray.intersectObject(scene, true)[0]
  }
  const roof = (x, z) => hit(x, 8, z, 0, -1, 0)?.point.y
  return { scene, walk, plants, hit, roof, floor }
}
function near(measured, target, tolerance = 0.02) {
  assert.ok(Math.abs(measured - target) < tolerance, `${measured} vs ${target}`)
}

test('M05 is one detached low gable with two cabinets on the west and no independent stop', () => {
  const { roof, walk, hit } = fixture()
  assert.equal(groundPlans.M05, M05)
  assert.equal(M05.length, 1)
  assert.ok(!namedPlaces.some(([code]) => code === 'M05'))
  const [west, east] = [ground(-9.02, 0), ground(9.02, 0)]
  near(west[0], 332.25, 0.08)
  near(east[0], 350.29, 0.08)
  near(east[1] - west[1], -0.35)
  for (const x of [-8, 0, 8]) {
    near(roof(x, 0), 3.5)
    for (const sign of [-1, 1]) {
      near(roof(x, sign * 3.74), 3.15)
      near(roof(x, sign * 1.89), 3.325)
    }
  }
  for (const sign of [-1, 1]) {
    const z = sign * 1.32
    near(hit(-11, 1.7, z, 1, 0, 0).distance, 1.41)
    assert.equal(walk.floor(...ground(-9.84, z)), null)
    assert.equal(walk.floor(...ground(-10.1, z)), 0)
    assert.equal(walk.floor(...ground(9.2, z)), null)
    assert.equal(walk.floor(...ground(9.6, z)), 0)
  }
  near(hit(-11, 1, 0, 1, 0, 0).distance, 1.98, 0.03)
})

test('M05 has three north pairs, different south openings, and solid end walls', () => {
  const { hit, walk } = fixture()
  for (const sign of [-1, 1]) {
    const depth = (x, y) => hit(x, y, sign * 4.48, 0, 0, -sign).distance
    const sashes = sign === 1 ? [-6.25, -1.3, 0, 6.8] : [-6.25, -5, -1.3, 0, 5.55, 6.8]
    for (const x of sashes) {
      for (const edge of [-0.39, 0.39]) near(depth(x + edge, 2.18), 1.072)
      near(depth(x, 1.2), 1)
      near(depth(x, 2.87), 1)
      assert.equal(walk.floor(...ground(x, sign * 3.72)), null)
    }
    // Count continuous recesses across the wall, including the two doors.
    let cuts = 0,
      inset = false
    for (let i = -87; i < 88; i++) {
      const recessed = depth(i / 10, 2.18) > 1.05
      if (!inset && recessed) cuts++
      inset = recessed
    }
    assert.equal(cuts, 6)
    near(hit(sign * 10.02, 1.95, 2.77, -sign, 0, 0).distance, 1)
  }
})

test('Both stair aprons join the yard walk, rise to closed leaves and reject shortcuts through guards', () => {
  const { hit, walk, floor, plants } = fixture()
  assert.equal(plants.length, 3)
  for (const [type, x, z] of plants)
    assert.ok(type >= 2 && x < 335 && z > 514.4 && z < 518 && !onStreet(x, z))
  for (const [x, footX] of [
    [-5.04, 336.4],
    [5.55, 347],
  ]) {
    const at = (out, side = 0) => ground(x + side, 3.48 + out)
    const join = [footX, 519.1]
    const threshold = at(0.41)
    const height = (distance) => hit(x, 2.55, 3.48 + distance, 0, -1, 0)?.point.y
    near(height(3.44), 0, 0.03)
    for (const [out, h] of [
      [0.42, 0.62],
      [1.6, 0.62],
      [1.88, 0.465],
      [2.22, 0.31],
      [2.56, 0.155],
      [2.94, 0],
    ]) {
      near(height(out), h, 0.03)
      near(floor(...at(out), h), h)
    }
    for (const offset of [-0.19, 0, 0.19]) {
      const route = [[join[0] + offset, join[1]], at(3, offset), at(0.54, offset), threshold]
      for (const [points, y] of [
        [route, 0],
        [route.toReversed(), 0.62],
      ]) {
        assert.equal(trace({ mode: 'walk', points, y }, floor), null)
      }
    }
    for (const offset of [-0.8, 0.8]) {
      assert.equal(walk.floor(...at(1, offset)), null)
      assert.equal(floor(...at(1, offset), 0.62), null)
      assert.equal(floor(...at(0.3, offset), 0.62), null)
    }
    assert.equal(floor(...at(1.2), 0), null)
    assert.equal(floor(...at(0.3), 0.62), null)
    assert.equal(floor(...at(0.35), 0.62), 0.62)
    assert.equal(walk.floor(...at(-0.19)), null)
    near(hit(x, 1.45, 4.48, 0, 0, -1).distance, 1.09)
    assert.ok(walk.cameraDistance({ x: threshold[0], z: threshold[1], y: 0.62 }, yaw, 5.65, 2.55) < 0.5)
  }
  assert.equal(annexFloor(340, 519.1, 0), undefined)
  assert.equal(annexFloor(348.5, 516.2, 0), undefined)
})

test('M05 switches to one lighter distant skin without changing the ridge, rails or collision', () => {
  const { scene, roof, walk } = fixture()
  let lod
  scene.traverse((obj) => {
    if (obj.isLOD) lod = obj
  })
  const camera = new PerspectiveCamera()
  for (const [distance, index] of [
    [52, 0],
    [70, 1],
    [62, 1],
    [55, 0],
  ]) {
    camera.position.set(341.27 + distance, 2, 510.98)
    camera.updateMatrixWorld()
    lod.update(camera)
    assert.equal(lod.getCurrentLevel(), index)
    assert.equal(lod.levels.filter((l) => l.object.visible).length, 1)
    const part = lod.levels[index].object.children[0]
    assert.equal(part.material.map, null)
    assert.equal(part.receiveShadow, true)
    assert.ok(part.geometry.index.count / 3 <= (index ? 150 : 700))
    part.geometry.computeBoundingBox()
    near(part.geometry.boundingBox.max.y, 3.5)
    near(roof(0, 0), 3.5)
    assert.equal(walk.floor(...ground(-5.84, 4.55)), null)
  }
})
