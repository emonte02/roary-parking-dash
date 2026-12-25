import { hitsShopFence, inShopYard, yardGates, yardPanels } from '../src/shop-yard.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Group } from 'three'
import { fieldGrounds } from '../src/field-grounds.js'
import { batch } from '../src/art.js'
import { campusFences } from '../src/campus-fences.js'
import {
  eastIslands,
  perimeterFences,
  parkRailings,
  shopFences,
  eastLotFences,
} from '../src/perimeter-fences.js'
import { cartFloor, terrain, pickups, stops } from '../src/shuttle.js'
import { walkingMap } from '../src/walking.js'
import { mockTextures } from './textures.js'
import { clearForProp, lotSpaces, nearby } from '../src/route.js'

test('Campus panels stay clear of walks and parking and block passage along the mesh', (t) => {
  mockTextures(t)
  const scene = new Group()
  perimeterFences(scene, (_, x, z) => {
    assert.ok(clearForProp(x, z, 0))
    assert.equal(terrain(x, z)[0], 'Grass')
  })
  batch(scene)
  scene.updateMatrixWorld()
  const before = walkingMap()
  const after = walkingMap(scene)
  const sections = [...parkRailings, ...shopFences, ...eastLotFences, ...campusFences, ...eastIslands]
  assert.equal(
    scene.children.flatMap((o) => o.userData.barriers ?? []).length,
    sections.length + yardPanels.length,
  )
  for (const section of sections) {
    const [x, z, u, v] = section
    const n = Math.ceil(Math.hypot(u - x, v - z) / 0.2)
    for (let j = 0; j <= n; j++) {
      const a = x + ((u - x) * j) / n,
        b = z + ((v - z) * j) / n
      if (!eastIslands.includes(section)) assert.equal(terrain(a, b)[0], 'Grass', String([a, b]))
      assert.equal(before.floor(a, b), 0, String([a, b]))
      assert.equal(after.floor(a, b), null, String([a, b]))
    }
  }
  for (const [x, z] of [
    [270, 393],
    [1329.35, 1039.32],
    [1647.2, 977.5],
    [1648, 994],
    [334, 883],
    [398, 942.5],
    [359.3, 943.56],
    [432, 1002.3],
    [1359, 978],
    [411.6, 913.6],
    [958, 994],
    [1153, 990],
    [1369, 1018],
  ]) {
    assert.equal(after.floor(x, z), 0, String([x, z]))
  }
  for (const [x, z, angle] of [
    [278, 574, 0],
    [1647.2, 977.5, Math.PI / 2],
    [1648, 994, Math.PI / 2],
    [269, 884, 0],
    [394, 883, 0],
    [650, 1000, 0],
    [1153, 990, 0],
    [1369, 1018, 0],
    [1000, 984, Math.PI / 2],
  ]) {
    for (let i = -3; i <= 3; i += 0.25)
      assert.equal(
        cartFloor(after, x + i * Math.sin(angle), z + i * Math.cos(angle), angle, 0),
        0,
        String([x, z, i]),
      )
  }
  // A cart must stop at the mesh even when parked cars can be pushed aside.
  for (const [x, z] of [
    [502, 1001.58],
    [1000, 993.15],
    [1500, 1012.36],
  ]) {
    assert.equal(
      cartFloor(before, x, z, 0, 0, () => true),
      0,
    )
    assert.equal(
      cartFloor(after, x, z, 0, 0, () => true),
      null,
    )
  }
  for (const { x, z, angle } of lotSpaces) {
    for (const d of [-2.4, 0, 2.4]) {
      const a = x + d * Math.sin(angle),
        b = z + d * Math.cos(angle)
      assert.equal(after.floor(a, b), before.floor(a, b), String([x, z, d]))
    }
  }
})

test('The north field mesh uses the existing frame and leaves the gate open', (t) => {
  mockTextures(t)
  const scene = new Group()
  const screens = fieldGrounds(scene, () => {})
  perimeterFences(scene, () => {}, screens)
  const mesh = scene.children.find(
    (o) => o.userData.barriers?.some((b) => b[5] === 2.9) && o.userData.panelLimits,
  )
  assert.ok(mesh)
  assert.equal(mesh.userData.panelLimits.length, mesh.geometry.index.count / 3)
  scene.updateMatrixWorld()
  const map = walkingMap(scene)
  assert.equal(map.floor(576.67, 248), null)
  assert.equal(map.floor(576.67, 250.5), 0)
  assert.equal(map.floor(576.67, 254), null)
})

test('CSCS gates close the fleet yard without fencing off Lot 27 or a ride', (t) => {
  mockTextures(t)
  const scene = new Group()
  perimeterFences(scene, () => {})
  batch(scene)
  scene.updateMatrixWorld()
  const map = walkingMap(scene)
  for (const [x, z, u, v, height] of yardPanels) {
    assert.ok(height >= 2.4)
    const n = Math.ceil(Math.hypot(u - x, v - z) * 4)
    for (let j = 0; j <= n; j++) {
      const a = x + ((u - x) * j) / n,
        b = z + ((v - z) * j) / n
      assert.equal(map.floor(a, b), null, String([a, b]))
      assert.ok(hitsShopFence(a, b, 0))
    }
  }
  assert.equal(yardGates.length, 3)
  for (const [x, z, angle] of [
    [247, 692, Math.PI / 2],
    [377.9, 698, -Math.PI / 2],
    [335, 695.9, 0],
  ]) {
    assert.equal(
      cartFloor(map, x, z, angle, 0, () => true),
      null,
    )
    assert.ok(hitsShopFence(x - 2 * Math.sin(angle), z - 2 * Math.cos(angle), angle))
    assert.ok(!hitsShopFence(x - 3 * Math.sin(angle), z - 3 * Math.cos(angle), angle))
  }
  for (let x = 237; x <= 260; x++) {
    assert.equal(map.floor(x, 727), 0)
    assert.ok(!hitsShopFence(x, 727, Math.PI / 2))
  }
  // The bumper exit beside the canopy and the path around West 5A
  // must stay outside the fence and the sliding gate motor.
  const bay = nearby(319.34, 682.05, true, 0.2)
  assert.ok(bay && map.exit(bay)?.x > 322)
  for (let x = 341.8; x <= 349.42; x += 0.2) assert.equal(map.floor(x, 695), 0)
  const enclosed = lotSpaces.filter((b) => inShopYard(b.x, b.z))
  assert.equal(enclosed.filter((b) => b.use === 'fleet').length, 35)
  assert.ok(enclosed.every((b) => b.use))
  assert.ok([...pickups, ...stops].every((p) => !inShopYard(p.x, p.z)))
})
