import test from 'node:test'
import assert from 'node:assert/strict'
import { MMCIC, entryApron, booth, palms, toGate } from '../src/sites/014A-MMCIC/plan.js'
import { onStreet } from '../src/streets.js'
import { trace } from '../scripts/sites/checks.mjs'
import { floorAt } from '../src/garages.js'

test('14A faces the roundabout and stays on its own island', () => {
  const [wall] = MMCIC
  assert.ok(Math.max(...wall.map((p) => p[1])) > 181.4)
  assert.ok(Math.abs(toGate([0, booth.radius])[0] - 915.2) < 0.15)
  for (const [x, z] of [...wall, ...palms]) assert.equal(onStreet(x, z), false, `${x},${z}`)
  assert.ok(Math.max(...entryApron.map((p) => p[0])) < 920)
})
test('The drive-up counter and the main lane stay independently accessible', () => {
  for (const points of [
    [
      [910.4, 166],
      [909.1, 174],
      [909, 183],
      [912, 188],
    ],
    [
      [929, 157],
      [925, 177],
      [924.3, 189],
    ],
  ]) {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ points: path, mode: 'drive' }, null, floorAt), null)
  }
})

test('The southern arc keeps room for the walker between the sill and the curb', () => {
  for (let angle = 0; angle <= Math.PI; angle += Math.PI / 20) {
    const [x, z] = toGate([4.25 * Math.cos(angle), 4.25 * Math.sin(angle)])
    assert.equal(onStreet(x, z), false)
    assert.ok(palms.every(([a, b]) => Math.hypot(a - x, b - z) > 0.6))
  }
})
