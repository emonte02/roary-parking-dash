import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { clearVerge } from '../src/streets.js'
import { drive } from './drive.js'
import { inCrossing } from '../src/markings.js'
import { walkingMap } from '../src/walking.js'
import { eastEntrance } from '../src/sites/EAST-EAST/model.js'

const base = new Group(),
  trees = []
eastEntrance(base, (kind, x, z) => trees.push([kind, x, z]))
const walk = walkingMap(base)

test('The two SW 107th towers frame the road and allow both directions of foot traffic', () => {
  for (const [x, z] of [
    [1703.24, 788.53],
    [1701.45, 830.25],
  ]) {
    const cap = new Raycaster(new Vector3(x, 12, z), new Vector3(0, -1, 0)).intersectObject(base)[0]
    const arch = new Raycaster(new Vector3(x + 1.44, 1.7, z), new Vector3(0, 1, 0)).intersectObject(base)[0]
    assert.ok(Math.abs(cap.point.y - 8.65) < 0.12)
    assert.ok(Math.abs(arch.point.y - 3.33) < 0.06)
    for (let j = -30; j <= 22; j += 0.125) assert.equal(walk.floor(x + j, z + 0.048 * j), 0)
    for (let j = -3; j <= 3; j += 0.1) assert.equal(walk.floor(x, z + j), 0)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) assert.equal(walk.floor(x + a * 1.38, z + b * 1.38), null)
  }
})

test('Both SW 16th drives stay open past the crossing, median palms and paired rows', () => {
  assert.ok(inCrossing(1725.5, 800))
  assert.ok(inCrossing(1725.5, 816))
  for (let x = 1640; x <= 1725; x += 0.25)
    for (const z of [799, 817]) assert.equal(drive(x, z, 0, z < 810 ? -Math.PI / 2 : Math.PI / 2), 0)
  assert.equal(trees.filter(([kind]) => kind === 4).length, 9)
  for (const [, x, z] of trees) assert.ok(clearVerge(x, z, 0.25), [x, z].join(','))
})
