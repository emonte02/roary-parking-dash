import assert from 'node:assert/strict'
import test from 'node:test'
import buildings from '../data/buildings.json' with { type: 'json' }
import edges from '../src/sites/CW3-CW3/edges.json' with { type: 'json' }
import { studioPostOffset, studioPostWidth, studioWalk, workshop } from '../src/sites/CW3-CW3/plan.js'

test('CW3 locates only the Annex on the north side of the studio walk', () => {
  const matches = buildings.filter(([code, poly]) => code === 'Annex' && workshop(poly))
  assert.equal(matches.length, 1)
  const [[x, z], [u, v]] = studioWalk
  for (const [a, b] of matches[0][1][0]) {
    assert.ok(a > x && a < u)
    assert.ok(b < z + ((v - z) * (a - x)) / (u - x) - 1)
  }
})

test('CW3 meets the PCA stair with a clear path beneath the fascia', () => {
  const [[x, z]] = studioWalk
  const edge = edges.find(({ id }) => id === 'pca-cw3')
  assert.deepEqual(edge.point, [x, 0, z])
  assert.equal(edge.heading, 270)
  assert.equal(edge.width, 2 * studioPostOffset - studioPostWidth)
})
