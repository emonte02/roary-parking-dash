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
import { cartFloor, terrain } from '../src/shuttle.js'
import { walkingMap } from '../src/walking.js'
import { mockTextures } from './textures.js'
import { clearForProp, lotSpaces } from '../src/route.js'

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
  assert.equal(scene.children.flatMap((o) => o.userData.barriers ?? []).length, sections.length)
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
