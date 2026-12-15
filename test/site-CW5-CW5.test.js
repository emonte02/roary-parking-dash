import assert from 'node:assert/strict'
import test from 'node:test'
import { groveLink, healthLink, labWalk } from '../src/sites/CW5-CW5/plan.js'
import edges from '../src/sites/006-OE/edges.json' with { type: 'json' }

test('CW5 straddles the OE and CP handoff and reaches the raised east canopy', () => {
  const edge = edges.find(({ id }) => id === 'oe-cp')
  const [[x, z], [u, v]] = labWalk
  assert.deepEqual(edge.point, [(x + u) / 2, 0, z])
  assert.equal(z, v)
  assert.equal(edge.width, 4.12)
  assert.ok(u + 0.225 >= 1303.225)
})

test('Lab exits overlap the Health and grove walks without a paving gap', () => {
  const [[east, z]] = healthLink,
    [[x, south]] = groveLink
  assert.equal(z, 359)
  assert.ok(east <= 1381 && east > 1380.8)
  assert.equal(x, 1338.25)
  assert.ok(south <= 385 && south > 384.8)
  assert.ok(groveLink.at(-1)[1] >= 429.5)
  assert.ok(healthLink.at(-1)[0] >= 1405)
})
