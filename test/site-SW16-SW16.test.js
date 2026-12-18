import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { clearVerge, onStreet } from '../src/streets.js'
import { drive } from './drive.js'
import { walkingMap } from '../src/walking.js'
import { inset, roundabout } from '../src/sites/SW16-SW16/model.js'
import { apron, bed, center, curb, entries, marquee } from '../src/sites/SW16-SW16/plan.js'

const base = new Group(),
  trees = []
roundabout(base, (kind, x, z) => trees.push([kind, x, z]))
base.updateMatrixWorld(true)
const walk = walkingMap(base)
const [cx, cz] = center
const down = (x, z, y = 30) =>
  new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0)).intersectObject(base)[0]

test('The red sculpture stands on the gravel court at the centre of the island', () => {
  const art = base.children.find((o) => o.name === 'SW 16th • red sculpture')
  const { min, max } = art.geometry.boundingBox
  assert.ok(Math.abs(max.y - min.y - 9.58) < 0.15, String(max.y - min.y))
  assert.ok(Math.hypot((min.x + max.x) / 2, (min.z + max.z) / 2) < 1.6)
  // Every part stays inside the planting curb.
  const p = art.geometry.attributes.position
  for (let i = 0; i < p.count; i++) assert.ok(Math.hypot(p.getX(i), p.getZ(i)) < bed - 0.3)
  assert.equal(walk.floor(cx, cz), null)
  assert.equal(walk.floor(cx + bed + 1, cz), 0)
})

test('The brick ring covers the island curb and leaves the circulating lane open', () => {
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24,
      c = Math.cos(a),
      s = Math.sin(a)
    assert.ok(!onStreet(cx + (curb - 0.9) * c, cz + (curb - 0.9) * s))
    assert.ok(onStreet(cx + (apron.outer - 0.3) * c, cz + (apron.outer - 0.3) * s))
    const raised = down(cx + (curb - 1) * c, cz + (curb - 1) * s, 0.25)
    const flush = down(cx + (apron.outer - 1) * c, cz + (apron.outer - 1) * s, 0.25)
    assert.ok(Math.abs(raised.point.y - 0.166) < 0.01)
    assert.ok(Math.abs(flush.point.y - 0.073) < 0.01)
    assert.equal(drive(cx + 13.2 * c, cz + 13.2 * s, 0, -a), 0)
  }
})

test('Signs, lights, palms and the message board stand clear of the road', () => {
  assert.equal(entries.length, 7)
  for (const [x, z] of entries) assert.ok(clearVerge(x, z, 0.1), [x, z].join(','))
  assert.ok(clearVerge(marquee[0], marquee[1], 2.6))
  const royals = trees.filter(([kind]) => kind === 0)
  assert.equal(royals.length, 13)
  for (const [, x, z] of trees) assert.ok(clearVerge(x, z, 0.25), [x, z].join(','))
  const barriers = base.children.flatMap((o) => o.userData.barriers ?? [])
  for (const [x, z] of barriers) assert.ok(!onStreet(x, z), [x, z].join(','))
  const [x, z, yaw] = marquee
  // The board hangs at head height. The lawn in front of it stays open.
  assert.equal(walk.floor(x, z), null)
  assert.equal(walk.floor(x + 2.5 * Math.sin(yaw), z + 2.5 * Math.cos(yaw)), 0)
  assert.equal(walk.floor(x + 2.42 * Math.cos(yaw), z - 2.42 * Math.sin(yaw)), null)
})

test('An inset splitter outline stays inside the original curb', () => {
  const square = [
    [0, 0],
    [4, 0],
    [4, 4],
    [0, 4],
  ]
  for (const ring of [square, square.toReversed()])
    for (const [x, z] of inset(ring, 0.5)) {
      assert.ok(Math.abs(Math.abs(x - 2) - 1.5) < 1e-9)
      assert.ok(Math.abs(Math.abs(z - 2) - 1.5) < 1e-9)
    }
})
