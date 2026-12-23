import { ryderWalk } from '../src/sites/CW8-CW8/plan.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import locations from '../data/navigate.json' with { type: 'json' }
import photos from '../data/photos.json' with { type: 'json' }
import { labels, scale, extent } from '../src/streets.js'

test('Projected positions preserve geographic distances across MMC', () => {
  const rad = Math.PI / 180
  const r = 6378137
  assert.equal(locations.length, labels.length)
  for (const [i, [, name, lon, lat]] of locations.entries()) {
    const [, title, x, z] = labels[i]
    assert.equal(title, name)
    assert.ok(x * scale > 0 && x * scale < extent[0] && z * scale > 0 && z * scale < extent[1])
    for (const [j, [, , lng, latitude]] of locations.slice(0, i).entries()) {
      const [, , X, Z] = labels[j]
      const d = Math.hypot(x - X, z - Z) * scale
      const a =
        Math.sin(((lat - latitude) * rad) / 2) ** 2 +
        Math.cos(lat * rad) * Math.cos(latitude * rad) * Math.sin(((lon - lng) * rad) / 2) ** 2
      const expected = 2 * r * Math.asin(Math.sqrt(a))
      assert.ok(Math.abs(d - expected) < 0.15, name + ' distance to ' + labels[j][1])
    }
  }
})
test('All photo records have a local WebP texture and a source', () => {
  for (const [code, [id, source, w, h]] of Object.entries(photos)) {
    assert.ok(id ? source.startsWith('2317/') : source.startsWith('https://'), code)
    assert.ok(w > 0 && h > 0)
    const texture = readFileSync(new URL('../public/photos/' + code + '.webp', import.meta.url))
    assert.equal(texture.toString('ascii', 8, 12), 'WEBP', code)
  }
  for (let i = 1; i <= 6; i++) assert.ok(photos['PG' + i])
})

test('The map includes a photo for every named MMC building and sports venue', () => {
  const venues = labels.filter(
    ([code]) => !code.startsWith('Lot ') && !/Loading Zone| CIR|Loop|Nature Preserve|^CM$|^RL$/.test(code),
  )
  assert.equal(venues.length, 70)
  for (const [code] of venues) assert.ok(photos[{ SHC: 'TDBC', SHSC: 'SHC' }[code] || code], code)
  const mmc = readFileSync(new URL('../public/photos/MMC.webp', import.meta.url))
  assert.equal(mmc.toString('ascii', 8, 12), 'WEBP')
})

import footprints from '../data/buildings.json' with { type: 'json' }
import exteriors from '../scripts/mmc-exteriors.json' with { type: 'json' }
import { walks, bridges, greenBridge, obscuresPlayer } from '../src/passages.js'
import { paths } from '../src/court-site.js'
import { eastCrossings } from '../src/medical-site.js'
import { studioWalk, workshop } from '../src/sites/CW3-CW3/plan.js'
import { garages } from '../src/route.js'
import { onStreet } from '../src/streets.js'

const signedArea = (ring) =>
  ring.reduce((a, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return a + (x * v - z * u) * 0.5
  }, 0)
const area = (rings) =>
  Math.abs(signedArea(rings[0])) - rings.slice(1).reduce((a, h) => a + Math.abs(signedArea(h)), 0)

function inside([x, z], rings) {
  let result = false
  for (const ring of rings) {
    let [a, b] = ring.at(-1)
    for (const [c, d] of ring) {
      if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) result = !result
      a = c
      b = d
    }
  }
  return result
}
const shells = (code) => footprints.filter(([k]) => k === code).map(([, p]) => p)
const at = (p, code) => shells(code).some((rings) => inside(p, rings))

test('Every master plan exterior has a separate, outward-facing shell with its courtyards intact', () => {
  const unmatched = new Set(footprints)
  for (const [number, code, trace] of exteriors) {
    const corners = new Set(trace[0].map(([x, z]) => x + ',' + z))
    const pair = [...unmatched].find(
      ([name, [outline]]) => code === name && outline.some(([x, z]) => corners.has(x + ',' + z)),
    )
    assert.ok(pair, 'Missing ' + number + ' ' + code)
    unmatched.delete(pair)
    const [, rings] = pair
    assert.ok(signedArea(rings[0]) < 0)
    assert.equal(rings.length, trace.length, code)
    for (const hole of rings.slice(1)) assert.ok(signedArea(hole) > 0)
    const ratio = area(rings) / area(trace)
    assert.ok(ratio > 0.93 && ratio <= 1.001, number + ' ' + code + ' ' + ratio)
  }
})

test('Cejas and Business have open courts, with separate health, science and SIPA wings', () => {
  for (const [code, count] of [
    ['PCA', 4],
    ['CBC', 2],
    ['AHC1', 1],
    ['AHC2', 1],
    ['OE', 1],
    ['CP', 1],
    ['AHC4', 1],
    ['SIPA', 1],
    ['SIPA2', 1],
    ['LC', 1],
    ['PVH', 2],
  ])
    assert.equal(shells(code).length, count, code)
  for (const p of [
    [1018, 293],
    [858, 391],
    [890, 578],
    [1444, 413],
    [1315, 281],
    [1298, 359],
    [788, 830],
    [1128, 536],
    [886, 303],
    [1445, 260],
    [1257, 396],
  ]) {
    assert.ok(!footprints.some(([, rings]) => inside(p, rings)), 'Blocked open space ' + p)
  }
  assert.equal(shells('RDB')[0].length, 3)
  for (const [code, p] of [
    ['PCA', [996, 293]],
    ['PCA', [1035, 295]],
    ['LC', [845, 555]],
    ['SIPA2', [873, 562]],
    ['SIPA', [936, 558]],
    ['AHC2', [1433, 384]],
    ['AHC1', [1420, 434]],
    ['CP', [1337, 339]],
    ['OE', [1270, 399]],
  ])
    assert.ok(at(p, code), code + ' ' + p)
})

test('Covered paths meet their buildings and stay off the driving surface', () => {
  const links = [...walks, ...bridges]
  const ends = [
    ['DM', 'PC'],
    ['DM', 'GL'],
    ['PCA', 'Annex'],
    ['GL', 'GC'],
    ['OE', 'CP'],
    ['PC', 'PG1'],
    ['MANGO', 'RB'],
    ['AHC2', 'AHC1'],
    ['AHC4', 'AHC3'],
    ['AHC4', 'CP'],
    ['SIPA2', 'SIPA'],
    ['PVH', 'PVH'],
  ]
  assert.equal(links.length, ends.length)
  for (const [i, link] of links.entries()) {
    const [a, b] = ends[i]
    // CW3 joins the exterior stair and runs alongside the fabrication
    // shop. Both ends must be outside the solid building footprints.
    if (link === ryderWalk) {
      assert.deepEqual([a, b], ['MANGO', 'RB'])
      assert.ok(at(link[0], a))
      // The joint is under the open southwest corner. The last short
      // curved section is built by Ryder, past the covered-walk cut.
      assert.ok(at([911.6, 469.6], b))
      assert.ok(Math.hypot(link.at(-1)[0] - 909.35, link.at(-1)[1] - 472.2) < 0.01)
      continue
    }
    if (link === studioWalk) {
      assert.equal(a, 'PCA')
      assert.equal(b, 'Annex')
      assert.deepEqual(link, [
        [1042, 278],
        [1103.7, 277],
      ])
      assert.ok(at([1039.9, 276.5], a))
      assert.ok(shells(b).some((rings) => workshop(rings) && inside([1096, 272], rings)))
      for (let i = 0; i <= 150; i++) {
        const t = i / 150
        const pt = [1042 + 61.7 * t, 278 - t]
        assert.ok(!at(pt, a) && !at(pt, b))
      }
      continue
    }
    if (link === greenBridge) {
      // The upper chamfer extends past the old single roof silhouette.
      // Check the original wing behind that return. The landing rays in
      // the district test check both real contacts on each of four levels.
      assert.deepEqual([a, b], ['SIPA2', 'SIPA'])
      assert.ok(at([link[0][0] - 5, link[0][1]], a))
      assert.ok(at(link[1], b))
      continue
    }
    if (b === 'PG1') {
      // The map line starts one shoulder outside the elevator doors.
      // Test the modeled ground wall, which extends beyond the old roof polygon.
      assert.equal(a, 'PC')
      const [x, z] = link[0]
      const inPC = (u) => groundPlans.PC.some((ring) => inside([u, z], [ring]))
      assert.ok(!inPC(x) && inPC(x - 1.1))
      const g = garages.find((g) => g.number === 1)
      assert.equal(link.at(-1)[0], g.cx - g.w / 2)
    } else {
      assert.ok(at(link[0], a), a)
      assert.ok(at(link.at(-1), b), b)
    }
  }
  for (const path of walks)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [a, b] = path[i]
      const n = Math.ceil(2 * Math.hypot(a - x, b - z))
      for (let j = 0; j <= n; j++)
        assert.ok(!onStreet(x + ((a - x) * j) / n, z + ((b - z) * j) / n), String(path))
    }
})

test('A bridge over a drive clears the elevated camera but stays up for the chase view', () => {
  const crossing = bridges.find(([[x, z], [u, v]]) => onStreet((x + u) / 2, (z + v) / 2))
  assert.ok(crossing)
  for (const span of bridges) {
    const [[x, z], [u, v]] = span
    const player = { x: (x + u) / 2, z: (z + v) / 2 }
    assert.ok(obscuresPlayer(span, { ...player, y: 12 }, player))
    assert.ok(!obscuresPlayer(span, { ...player, y: 4 }, player))
    assert.ok(!obscuresPlayer(span, { x: x - 60, z: z - 60, y: 12 }, player))
  }
})

import { groundPlans, mallColumns, maisonColumns, casaColumns, rotunda } from '../src/core-plans.js'

test('All first-floor exteriors clear campus pavement, including GC service access', () => {
  for (const [code, rings] of Object.entries(groundPlans)) {
    for (const ring of rings) {
      assert.ok(Math.abs(signedArea(ring)) > 10, code)
      for (const [j, [x, z]] of ring.entries()) {
        const [u, v] = ring[(j + 1) % ring.length]
        const n = Math.ceil(Math.hypot(x - u, z - v) * 4)
        for (let i = 0; i < n; i++)
          assert.ok(!onStreet(x + ((u - x) * i) / n, z + ((v - z) * i) / n), code + ' edge ' + j)
      }
    }
  }
})

test('Ground-level circulation stays open under the library, PC, DM and GC roof projections', () => {
  const solid = (code, x, z) => groundPlans[code].some((ring) => inside([x, z], [ring]))
  for (const [code, x, z] of [
    ['GL', 1172, 498],
    ['GL', 1172, 523],
    ['PC', 1164, 639],
    ['PC', 1203, 639],
    ['PC', 1184, 653],
    ['DM', 1093, 587],
    ['DM', 1093, 611],
    ['DM', 1118, 599],
    ['GC', 1272, 657],
    ['GC', 1340, 655],
    ['GC', rotunda[0], rotunda[1]],
  ])
    assert.ok(solid(code, x, z), code + ' missing wall ' + [x, z])
  for (const [code, x, z, u, v] of [
    ['GL', 1137, 509.6, 1207, 509.6],
    ['GL', 1172, 500.4, 1172, 518.5],
    ['PC', 1145, 646, 1221, 646],
    ['PC', 1153, 681, 1214, 681],
    ['DM', 1093, 592.3, 1093, 605.4],
    ['DM', 1083.2, 599, 1102.8, 599],
    ['GC', 1272.5, 661, 1272.5, 672],
  ]) {
    assert.ok(at([(x + u) / 2, (z + v) / 2], code))
    for (let j = 0; j <= 100; j++)
      assert.ok(!solid(code, x + ((u - x) * j) / 100, z + ((v - z) * j) / 100), 'blocked ' + code)
  }
  assert.equal(mallColumns.length, 28)
  for (const [x, z] of mallColumns) assert.ok(!solid('GL', x, z) && Math.abs(z - 509.6) > 4.7)
  for (const [x, z] of maisonColumns) assert.ok(!solid('DM', x, z))
  assert.equal(casaColumns.length, 10)
})

test('The east health crossings reach both sidewalks and the stair apron meets its portal', () => {
  const paved = (x, z) => paths.some((rings) => inside([x, z], rings))
  for (const { x, z } of eastCrossings) {
    for (const offset of [-1.55, 0, 1.55]) {
      for (let i = -58; i <= 58; i++) {
        const u = x + i / 10
        assert.ok(onStreet(u, z + offset) || paved(u, z + offset), `Verge at ${u}, ${z + offset}`)
      }
    }
  }
  for (let i = 0; i <= 50; i++) assert.ok(paved(1448 + i / 10, 405))
  for (const z of [423.55, 424.7, 425.9]) {
    for (let i = 0; i <= 80; i++) assert.ok(paved(1369 + i / 10, z))
  }
  for (const x of [1461.5, 1463.9, 1466.3]) assert.ok(paved(x, 346.5))
  for (let i = 0; i <= 50; i++) {
    const x = 1452.1 + i / 10
    assert.ok(paved(x, 1805.49 - x), `Gap along the angled portico at ${x}`)
  }
})

test('The AHC1 service crossing reaches the loop and the reserved row reaches both ramps', () => {
  const paved = (x, z) => onStreet(x, z) || paths.some((rings) => inside([x, z], rings))
  for (const track of [
    [
      [1464, 457.6],
      [1462, 465.4],
      [1462.37, 467.15],
      [1464.25, 472.45],
      [1464.4, 475],
    ],
    [
      [1464.25, 473.02],
      [1448.5, 473.02],
      [1448.5, 457.84],
    ],
    [
      [1414, 471.6],
      [1448.5, 471.6],
    ],
    [
      [1384.6, 456],
      [1384.6, 463.9],
      [1386.1, 468.2],
      [1387.55, 468.8],
    ],
    [
      [1426.2, 471.6],
      [1426.2, 475],
    ],
  ]) {
    for (let j = 1; j < track.length; j++) {
      const [x, z] = track[j - 1],
        [u, v] = track[j]
      for (let i = 0; i <= 100; i++) {
        const a = x + ((u - x) * i) / 100,
          b = z + ((v - z) * i) / 100
        assert.ok(paved(a, b), 'Verge at ' + [a, b])
      }
    }
  }
})
