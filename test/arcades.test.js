import { Group, Matrix4, Vector3 } from 'three'
import { batch, box } from '../src/art.js'
import { stalls } from '../src/streets.js'
import { roofStripes } from '../src/roof-stripes.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { drive } from './drive.js'
import { lobby as goldLobby } from '../src/sites/PG1-PG1/plan.js'
import { garages, garageAt, floorAt, fitsGarage, inOpening } from '../src/garages.js'
import { crossings, inCrossing } from '../src/markings.js'
import { walkingMap } from '../src/walking.js'
import { carLength, carWidth } from '../src/vehicle.js'

test('A tangent at the PC court clears a batched pier at exactly one shoulder radius', () => {
  const arcade = new Group()
  box(arcade, 0xeeeeee, 1222.3, 1.39, 700.35, 0.6, 2.78, 0.3)
  box(arcade, 0xeeeeee, 1219.3, 1.39, 700.35, 0.6, 2.78, 0.3)
  batch(arcade)
  arcade.updateMatrixWorld(true)
  const { floor } = walkingMap(arcade)
  assert.equal(floor(1223, 700.35), 0)
  assert.equal(floor(1222.999, 700.35), null)
})

test('Gold arcade is a walk through the northwest wall, separate from both vehicle gates', () => {
  const g = garages.find((g) => g.number === 1)
  const { floor } = walkingMap()
  assert.equal(g.gates.length, 2)
  const { z, width } = goldLobby
  assert.equal(z, 710)
  assert.equal(width, 3)
  for (const side of [-1, 1]) {
    for (const offset of [0, 0.6, 1.09]) {
      const points = [
        [1305, z + side * offset],
        [1320, z + side * offset],
        [1320, 712],
      ]
      for (const path of [points, points.toReversed()])
        assert.equal(trace({ points: path, mode: 'walk' }, floor), null)
    }
    assert.equal(floor(g.left, z + side * 1.11), null)
    assert.equal(floor(g.left, z + side * 3), null)
  }
  assert.equal(floor(g.left, z, 4.2), null)
  assert.equal(floor(g.left, z, 0, { x: g.left, z, angle: 0 }), null)
  assert.equal(inOpening(g, g.left, z), false)
  assert.equal(floorAt(g.left, z, 0), null)
  assert.equal(fitsGarage(g.left, z, Math.PI / 2, 0), false)
})

test('Gold and Blue share a continuous marked pedestrian loop on both sides', () => {
  for (const [x, z] of [
    [1319.8, 789],
    [1319.8, 811],
    [1405.3, 730.5],
    [1405.3, 795.36],
    [1405.3, 807.47],
    [1405.3, 861],
  ]) {
    const cross = crossings.find((c) => Math.hypot(x - c.x, z - c.z) < 0.01)
    assert.ok(cross?.bars.length >= 9, [x, z])
    assert.ok(inCrossing(x, z))
  }
  for (const [z, reach] of [
    [730.5, 5],
    [795.36, 3.5],
    [807.47, 3.5],
    [861, 5],
  ]) {
    for (const sign of [-1, 1]) {
      assert.ok(inCrossing(1405.3, z + sign * reach))
      assert.ok(!inCrossing(1405.3 + sign * 3, z))
    }
  }
  assert.ok(!inCrossing(1405.3, 801.4))
})

test('Both mirrors and bumpers clear Gold and Blue through both portals, in both directions', () => {
  function sweep(x, z, y, angle) {
    if (!garageAt(x, z, 3)) return drive(x, z, y, angle)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    for (const a of [-carLength / 2, 0, carLength / 2])
      for (const b of [-carWidth / 2, 0, carWidth / 2])
        if (floorAt(x + s * a + c * b, z + c * a - s * b, y) === null) return null
    return fitsGarage(x, z, angle, y) ? 0 : null
  }
  for (const points of [
    [
      [1320, 740],
      [1320, 852],
    ],
    [
      [1386, 730.5],
      [1406, 730.5],
      [1413, 732],
      [1420, 737],
      [1427.4, 747.5],
    ],
    [
      [1386, 861],
      [1407, 861],
      [1415, 857],
      [1424, 849],
      [1433.7, 842.9],
    ],
    [
      [1320, 795.15],
      [1450, 795.15],
    ],
    [
      [1320, 807.23],
      [1450, 807.23],
    ],
  ])
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'drive', points: path }, null, sweep), null, JSON.stringify(path))
})

test('Every rooftop stripe fits inside its garage, including both ends of angled rows', () => {
  const m = new Matrix4()
  const p = new Vector3()
  for (const g of garages) {
    const paint = roofStripes(g, 0, stalls)
    assert.equal(paint.count, 2 * stalls.filter((s) => s[3] === g.number).length)
    const vertices = paint.geometry.attributes.position
    const margin = g.number <= 4 ? 0.65 : 0
    for (let i = 0; i < paint.count; i++) {
      paint.getMatrixAt(i, m)
      for (let j = 0; j < vertices.count; j++) {
        p.fromBufferAttribute(vertices, j).applyMatrix4(m)
        assert.ok(Math.abs(p.x) <= g.w / 2 - margin + 1e-5, g.name + ' stripe ' + i + ' east/west')
        assert.ok(Math.abs(p.z) <= g.h / 2 - margin + 1e-5, g.name + ' stripe ' + i + ' north/south')
      }
    }
  }
})

test('Ramp paint projects both ends of angled stripes independently across a deck break', () => {
  const g = garages.find((g) => g.number === 3)
  const surface = (x, z) => 0.045 * (x - g.cx) - 0.034 * (z - g.cz) - 1.6
  const paint = roofStripes(g, 16.5, [[g.cx, g.cz, 0.25, g.number]], (x, z) =>
    x < g.cx ? [surface(x, z), 0.045, -0.034] : null,
  )
  const m = new Matrix4()
  const vertices = paint.geometry.attributes.position
  for (const i of [0, 1]) {
    paint.getMatrixAt(i, m)
    for (let j = 0; j < vertices.count; j++) {
      const p = new Vector3().fromBufferAttribute(vertices, j).applyMatrix4(m)
      assert.equal(p.x < 0, i === 0)
      const height = i === 0 ? surface(p.x + g.cx, p.z + g.cz) : 0
      assert.ok(Math.abs(p.y - height) < 1e-6)
    }
  }
})
