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
import { wings } from '../src/wings.js'

test('Connected buildings keep every perimeter segment and courtyard on separate roofs', () => {
  const segments = (ring) => ring.map((p, j) => [p, ring[(j + 1) % ring.length]].join('/'))
  const twiceArea = (ring) =>
    ring.reduce((a, [x, z], i) => {
      const [X, Z] = ring[(i + 1) % ring.length]
      return a + x * Z - X * z
    }, 0)
  const splits = []
  for (const [code, rings] of footprints) {
    const parts = wings(code, rings)
    if (parts.length === 1) continue
    const [[, [a, ...holes]], [other, [b]]] = parts
    splits.push(code + '/' + other)
    assert.deepEqual(holes, rings.slice(1))
    assert.ok(a.length > 3 && b.length > 3)
    assert.ok(Math.abs(twiceArea(a) + twiceArea(b) - twiceArea(rings[0])) < 1e-6)
    assert.ok(twiceArea(a) * twiceArea(b) > 0)
    const edges = new Set([...segments(a), ...segments(b)])
    for (const edge of segments(rings[0])) assert.ok(edges.has(edge), code + ' missing ' + edge)
    const originalEdges = new Set(segments(rings[0]))
    const extra = [...edges].filter((e) => !originalEdges.has(e))
    assert.equal(extra.length, 2)
    assert.equal(extra[0], extra[1].split('/').reverse().join('/'))
  }
  assert.deepEqual(splits.sort(), ['AHC1/AHC2', 'OE/CP', 'SIPA/LC'])
})
