import test from 'node:test'
import assert from 'node:assert/strict'
import { trace } from '../scripts/sites/checks.mjs'
import { drive } from './drive.js'
import { diamondDrives } from './diamonds-drives.js'
import { lotSpaces, nearby } from '../src/route.js'
import { namedPlaces, point, onStreet } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { crossings } from '../src/markings.js'

test('The complete car fits the approaches to both ballparks, including parked rows', () => {
  const blocked = []
  for (const [name, path] of Object.entries(diamondDrives)) {
    for (const points of [path, path.toReversed()]) {
      const hit = trace({ mode: 'drive', points }, null, drive)
      if (hit) blocked.push([name, ...hit])
    }
  }
  assert.deepEqual(blocked, [])
})
test('Named stadium arrivals release into the correct aisle and can reach parking', () => {
  for (const [code, expected] of [
    ['SC', [421.5, 463.4, Math.PI / 2]],
    ['BBS', [389.5, 815.5, 0.025]],
    ['SAAC', [353.01, 605, Math.PI]],
  ]) {
    const [, name, u, v] = namedPlaces.find(([c]) => c === code)
    const { x, z, angle } = landingAt(...point([u, v]), name)
    assert.deepEqual([x, z, angle], expected)
    for (let d = 0; d <= 34; d += 0.1)
      assert.equal(drive(x + d * Math.sin(angle), z + d * Math.cos(angle), 0, angle), 0, code)
    if (code === 'SC') {
      const first = nearby(x + 2.5, z, true, 8)
      assert.deepEqual([first.x, first.z], [429.53, 469])
    }
  }
  for (const [x, z] of [
    [377.67, 839.29],
    [418.91, 897.25],
    [368.47, 634.11],
    [429.53, 469],
  ]) {
    assert.ok(lotSpaces.some((b) => b.x === x && b.z === z && b.open))
  }
})
test('The baseball service drive ends before the bullpen and the grove is clear of asphalt', () => {
  for (const [x, z] of [
    [495, 838],
    [495, 845.6],
    [509, 838],
    [406, 712],
  ])
    assert.equal(onStreet(x, z), false)
  for (const [x, z] of [
    [495, 850],
    [391.23, 790],
    [391.81, 817],
    [393.96, 875.14],
  ])
    assert.equal(onStreet(x, z), true)
  for (const [x, z] of [
    [391.23, 790],
    [391.81, 817],
    [393.96, 875.14],
  ])
    assert.ok(crossings.some((c) => Math.hypot(c.x - x, c.z - z) < 0.1 && c.bars.length >= 7))
})
