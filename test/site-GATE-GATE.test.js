import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { clearVerge, onStreet } from '../src/streets.js'
import { inCrossing } from '../src/markings.js'
import { walkingMap } from '../src/walking.js'
import { mainEntrance } from '../src/sites/GATE-GATE/model.js'
import { gateDriveHeight } from '../src/sites/GATE-GATE/plan.js'
import { drive } from './drive.js'
import { mockTextures } from './textures.js'

const base = new Group(),
  span = new Group(),
  trees = []
mainEntrance(base, span, (kind, x, z) => trees.push([kind, x, z]))
const walk = walkingMap(base)

test('The SW 8th entry has two clear long spans and three separate pedestrian passages', () => {
  const height = (x, z) =>
    new Raycaster(new Vector3(x, 1.72, z), new Vector3(0, 1, 0)).intersectObjects([base, span])[0].point.y
  for (const [x, z] of [
    [934.85, 113.26],
    [948.55, 112.93],
  ]) {
    assert.ok(Math.abs(height(x, z) - 7.65) < 0.06)
    assert.ok(height(x - 3, z) > 6.5 && height(x + 3, z) > 6.5)
  }
  for (const [x, z] of [
    [928.17, 113.4],
    [941.4, 113.12],
    [955.95, 112.81],
  ]) {
    assert.ok(Math.abs(height(x, z - 1.4) - 3.34) < 0.05)
    for (let i = -40; i <= 40; i++) {
      assert.equal(walk.floor(x, z + i * 0.1), 0)
      // The curved walls close the outside ends of the two lateral
      // openings. Both sides of the central pier lead into the road.
      const dx = i * 0.05
      const wall = (x < 930 && dx < 0) || (x > 950 && dx > 0)
      if (!wall) assert.equal(walk.floor(x + dx, z), 0)
      else if (Math.abs(dx) > 1.5) assert.equal(walk.floor(x + dx, z), null)
    }
    for (const a of [-1, 1])
      for (const b of [-1, 1]) assert.equal(walk.floor(x + a * 1.33, z + b * 1.33), null)
  }
})

test('The paver approaches keep a continuous median, crossing and clear inbound and outbound lanes', () => {
  assert.ok(inCrossing(933, 76))
  assert.ok(inCrossing(949, 76))
  for (let z = 80; z <= 117; z += 0.25) {
    assert.ok(!onStreet(940, z))
    for (const x of [933, 937, 946, 951]) assert.equal(drive(x, z, 0, x < 940 ? 0 : Math.PI), 0)
  }
  assert.equal(trees.filter(([kind]) => kind === 4).length, 30)
  for (const [, x, z] of trees) assert.ok(clearVerge(x, z, 0.25), [x, z].join(','))
})

test('Silver palms share a tree batch while retaining a separate trunk radius', async (t) => {
  mockTextures(t)
  const { garden } = await import('../src/landscape.js')
  const planting = garden()
  for (const [kind, x, z] of trees) planting.surveyed(kind, x, z, 9)
  const foliage = planting.install(new Group())
  const trunks = foliage.children.filter((o) => o.userData.trunk)
  assert.equal(trunks.length, 1)
  const flags = trunks[0].geometry.attributes.useOther.array
  assert.equal(flags.filter((id) => id === 2).length, 30)
  const [, x, z] = trees.find(([kind]) => kind === 4)
  const map = walkingMap(base, foliage)
  assert.equal(map.floor(x + 0.61, z), null)
  assert.equal(map.floor(x + 0.65, z), 0)
})

test('Both driving cameras and their blends see the car continuously under the SW 8th arches', () => {
  const ray = new Raycaster()
  for (const [x, dir] of [
    [933, 1],
    [948.5, -1],
  ])
    for (const portrait of [true, false]) {
      for (const v of [0, 0.25, 0.5, 0.75, 1]) {
        const zoom = portrait ? 1.62 - v * 0.39 : 1.08
        const d = (13 - v * 3.4) * zoom,
          normal = (11.55 - v * 8.02) * zoom
        let last = normal
        for (let i = -100; i <= 130; i++) {
          const z = 113 + dir * i * 0.4
          const h = gateDriveHeight(x, z, dir === 1 ? 0 : Math.PI, d, normal)
          assert.ok(Math.abs(h - last) < 0.4)
          if (v === 1 || i === 130) assert.ok(Math.abs(h - normal) < 1e-6)
          last = h
          if (i % 3 || i < -6 || i > 63) continue
          ray.ray.origin.set(x, h, z - dir * d)
          const toCar = ray.ray.direction.set(x, 1.3, z).sub(ray.ray.origin)
          ray.far = toCar.length()
          toCar.normalize()
          assert.equal(ray.intersectObject(span).length, 0)
        }
      }
    }
})
