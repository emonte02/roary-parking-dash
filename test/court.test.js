import { isMuseumLake, isChapelLake } from '../src/arts-site.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Texture, TextureLoader, Vector3 } from 'three'
import { walkingMap } from '../src/walking.js'
import { batch } from '../src/art.js'
import { trace } from '../scripts/sites/checks.mjs'
import { walks } from '../src/passages.js'
import { beds, fountain, radial, water, isPantherPool } from '../src/court-site.js'
import oldWater from '../data/water.json' with { type: 'json' }

import { canal } from '../src/utilities-site.js'
import { isLibraryLake } from '../src/north-site.js'

test('Water includes five revised lakes, two pools and the canal beside SW 8th', () => {
  const pools = water.slice(0, oldWater.length).filter((r, i) => r !== oldWater[i])
  assert.deepEqual(water.slice(oldWater.length), canal)
  assert.equal(pools.length, 7)
  assert.equal(pools.filter(isPantherPool).length, 1)
  const ponds = pools.filter(([bank]) => bank.every(([x, z]) => x > 919 && x < 1017 && z > 893 && z < 927))
  assert.equal(ponds.length, 2)
  assert.equal(pools.filter(isChapelLake).length, 1)
  assert.equal(pools.filter(isMuseumLake).length, 1)
  assert.equal(pools.filter(isLibraryLake).length, 1)
  const floor = walkingMap().floor
  assert.equal(floor(fountain.x, fountain.z), null)
  for (const [bank] of ponds) for (const [x, z] of bank) assert.equal(floor(x, z), null)
  const basin = pools.find(([ring]) =>
    ring.every(([x, z]) => Math.hypot(x - fountain.x, z - fountain.z) < 10),
  )
  for (const [x, z] of basin[0]) {
    const d = Math.hypot(x - fountain.x, z - fountain.z)
    assert.ok(Math.abs(d - fountain.radius) < 0.001)
    assert.equal(floor(x, z), null)
    const a = (Math.atan2(z - fountain.z, x - fountain.x) * 180) / Math.PI
    assert.equal(floor(...radial(d + 0.5, a)), 0)
  }
  for (const [a, b] of beds) assert.equal(floor(...radial(13, (a + b) / 2)), null)
})

test('The mall remains traversable with the actual arcade piers, benches, slopes and tree trunks', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { passages } = await import('../src/architecture.js')
  const { foundersCourt } = await import('../src/founders-court.js')
  const root = new Group()
  passages(root, new Group())
  const trunks = []
  const update = foundersCourt(root, (kind, x, z) => {
    if (kind < 2) trunks.push([x, z, kind === 0 ? 0.19 : 0.32])
  })
  const spray = root.children.find((m) => m.isPoints)
  update(new Vector3(1190, 2, 585), 1)
  assert.ok(spray.visible)
  update(new Vector3(870, 2, 505), 2)
  assert.ok(!spray.visible)
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function floor(x, z, previous) {
    if (trunks.some(([u, v, r]) => Math.hypot(u - x, v - z) < r + 0.4)) return null
    return walk.floor(x, z, previous)
  }
  const arrival = walk.landing(fountain.x, fountain.z, undefined, fountain.name)
  assert.ok(arrival)
  assert.ok(Math.hypot(arrival.x - fountain.x, arrival.z - fountain.z) > fountain.radius)
  assert.equal(floor(arrival.x, arrival.z, 0), 0)
  assert.equal(walk.cameraDistance(arrival, arrival.angle, 4, 2.6), 4)
  assert.ok(Math.abs(arrival.angle - Math.atan2(fountain.x - arrival.x, fountain.z - arrival.z)) < 0.01)
  function both(points) {
    for (const route of [points, points.slice().reverse()])
      assert.deepEqual(trace({ points: route, mode: 'walk' }, floor), null)
  }

  both([
    [1109, 653.6],
    [1112.4, 657],
    [1124, 657],
  ])
  // Test the actual turns, not just the straight sections between them.
  both([[1109, 642], ...walks[0].slice(1, -1), [1142, 670]])
  both([
    [1213.5, 702],
    [1214.8, 703],
    [1305, 703],
  ])
  both([
    [1140, 584],
    [1153, 584],
    [1153, 619],
    [1136, 619],
  ])
  both([
    [1227, 593],
    [1203, 593],
    [1200, 594],
  ])
  both([
    [1186, 622],
    [1186, 605],
    [1182, 601],
    [1182, 592],
    [1180, 584],
    [1180, 564],
  ])
  both([
    [1128, 599],
    [1141.4, 599],
    [1136, 590.7],
    [1136, 584],
    [1180, 584],
    [1182, 592],
  ])
  for (const x of [1134.95, 1136, 1137.4])
    both([
      [x, 586],
      [x, 618],
    ])
  assert.equal(floor(1132.9 + 0.1, 601, 0), 0.24)
  assert.equal(floor(1136, 601, 0.24), 0.48)
  assert.equal(floor(1141, 601, 0.48), 0.72)
  assert.equal(floor(1143, 601, 0.72), null)
  assert.equal(floor(1141, 601, 0), null)
})
