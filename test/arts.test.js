import assert from 'node:assert/strict'
import test from 'node:test'
import { Group } from 'three'
import { batch } from '../src/art.js'
import { artsWalk } from '../src/arts-walk.js'
import { isMuseumLake, isChapelLake, museumJet, promenade } from '../src/arts-site.js'
import { paths, water } from '../src/court-site.js'
import { walkingMap } from '../src/walking.js'
import { onStreet } from '../src/streets.js'
import { crossings } from '../src/markings.js'
import { floorAt } from '../src/garages.js'

function inside(x, z, rings) {
  let odd = false
  for (const ring of rings) {
    let [a, b] = ring.at(-1)
    for (const [u, v] of ring) {
      if (z > b !== z > v && x < a + ((u - a) * (z - b)) / (v - b)) odd = !odd
      a = u
      b = v
    }
  }
  return odd
}

test('The Frost terrace, grove and chapel overlook stay dry while the lake jet remains offshore', () => {
  const lake = water.find(isMuseumLake)
  const chapel = water.find(isChapelLake)
  const { floor } = walkingMap()
  const [x, z] = museumJet
  assert.ok(inside(x, z, lake))
  assert.equal(floor(x, z), null)
  for (const [x, z] of [
    [1213, 888],
    [1226, 880],
    [1230, 876],
    [1234, 872],
    [1242, 864.25],
  ]) {
    assert.ok(!inside(x, z, lake))
    assert.equal(floor(x, z), 0)
  }
  for (const [x, z] of [
    [1528, 548],
    [1541, 549.2],
    [1552, 553.2],
  ]) {
    assert.ok(inside(x, z - 1, chapel))
    assert.ok(!inside(x, z + 1, chapel))
  }
})

test('The art walk has solid bases, clear paving and trees rooted outside the roads and water', () => {
  const p = new Group()
  const trees = []
  artsWalk(p, (kind, x, z) => trees.push([x, z]))
  batch(p)
  p.updateMatrixWorld(true)
  const { floor } = walkingMap(p)
  assert.equal(trees.length, 30)
  for (const [x, z] of trees)
    for (const [u, v] of [
      [x, z],
      [x - 0.5, z],
      [x + 0.5, z],
      [x, z - 0.5],
      [x, z + 0.5],
    ]) {
      assert.ok(!onStreet(u, v))
      assert.ok(!water.some((r) => inside(u, v, r)))
      assert.ok(!paths.some((r) => inside(u, v, r)))
    }
  for (const [x, z] of [
    [1298.84, 790.63],
    [1283.46, 816.38],
    [1291.39, 837.56],
    [1391.52, 689.02],
    [1285.11, 752.4],
  ])
    assert.equal(floor(x, z), null)
  for (const dx of [-1.25, 0, 1.25])
    for (let z = 752; z <= promenade.z; z += 0.25) {
      const x = promenade.x + dx
      assert.ok(paths.some((r) => inside(x, z - 0.01, r)))
      assert.equal(floor(x, z), 0)
    }
})

test('Eight painted crossings have full bars on asphalt and paving at the curb cuts', () => {
  for (const [x, z] of [
    [1462.4, 581.9],
    [1463.5, 535.8],
    [1477.4, 628.54],
    [1475.2, 671.3],
    [1319.8, 789],
    [1319.8, 811],
    [1275.3, 907.7],
    [1306, 905.6],
  ]) {
    const stripes = crossings.filter((c) => Math.hypot(c.x - x, c.z - z) < 1)
    assert.equal(stripes.length, 1)
    const [{ bars, s, c }] = stripes
    assert.ok(bars.length >= 8)
    for (const j of bars)
      for (const offset of [-1.7, 0, 1.7]) assert.ok(onStreet(x - j * s + offset * c, z + j * c + offset * s))
  }
  for (const [x, z] of [
    [930, 616.1],
    [930, 626.4],
    [918.8, 616.3],
    [1399, 604],
    [1468, 671.3],
    [1471, 580],
    [1504, 599],
    [1554, 595.2],
    [1306, 789],
    [1306, 811],
    [1272, 802],
    [1290, 800],
    [1281, 876.4],
  ])
    assert.ok(
      paths.some((r) => inside(x, z, r)),
      [x, z].join(','),
    )
})

test('The service lane stops outside the Student Success passage', () => {
  assert.equal(floorAt(1412.84, 599.71, 0), 0)
  for (const [x, z] of [
    [1399, 604],
    [1406.84, 603.71],
    [1403.15, 616.53],
  ])
    assert.equal(floorAt(x, z, 0), null)
})
