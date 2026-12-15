import assert from 'node:assert/strict'
import test from 'node:test'
import { Group } from 'three'
import { craftArrivals } from '../src/crafts-site.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { nearby } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import { mockTextures } from './textures.js'
import { drive } from './drive.js'

test('West studio arrivals use open lanes and the painting aisle has a playable bay', () => {
  for (const [id, entry] of Object.entries(craftArrivals)) {
    const [, name, ...pin] = namedPlaces.find(([code]) => code === id)
    const { x, z, angle, view } = landingAt(...point(pin), name)
    assert.deepEqual([x, z, angle], entry)
    assert.ok(view)
    assert.equal(drive(x, z, 0, angle), 0)
  }
  const bay = nearby(...craftArrivals.W9.slice(0, 2), true, 7)
  assert.deepEqual([bay.x, bay.z], [281.49, 543.87])
  for (const x of [272, 281, 295, 343, 413]) assert.equal(onStreet(x, 1004), false)
  for (let z = 952.7; z < 993.2; z += 0.25) assert.equal(onStreet(295, z), false)
})

test('Paired tree sprites retain separate palm and shade trunk radii in the walking map', async (t) => {
  mockTextures(t)
  const { garden } = await import('../src/landscape.js')
  const g = garden()
  g.surveyed(1, 335, 956, 10)
  g.surveyed(0, 325, 956, 8)
  const foliage = g.install(new Group())
  const trees = foliage.children.filter((o) => o.userData.trunk)
  assert.equal(trees.length, 1)
  assert.deepEqual([...trees[0].geometry.attributes.useOther.array], [0, 1])
  const map = walkingMap(new Group(), foliage)
  for (const [x, limit] of [
    [325, 0.59],
    [335, 0.72],
  ]) {
    assert.equal(map.floor(x + limit - 0.02, 956), null)
    assert.equal(map.floor(x + limit + 0.02, 956), 0)
  }
})
