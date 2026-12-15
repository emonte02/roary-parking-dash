import { westCourtArrivals } from '../src/west-court-site.js'
import { yardArrivals } from '../src/yards-site.js'
import { craftArrivals } from '../src/crafts-site.js'
import { supportArrivals } from '../src/support-site.js'
import { neighborArrivals } from '../src/neighbors-site.js'
import { apartmentArrivals } from '../src/apartments-site.js'
import { housingArrivals } from '../src/housing-site.js'
import { residenceArrivals } from '../src/residence-site.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import buildings from '../data/buildings.json' with { type: 'json' }
import { fountain } from '../src/court-site.js'
import { landingAt } from '../src/teleport.js'
import { drivable, garages, nearby } from '../src/route.js'
import { cscPoint, site } from '../src/csc-site.js'
import { areas, extent, namedPlaces, point, lanes } from '../src/streets.js'

function checkArrival(x, z, name) {
  const p = landingAt(x, z, name)
  if (name) assert.equal(p.name, name)
  const dx = Math.sin(p.angle),
    dz = Math.cos(p.angle)
  for (let i = -2; i <= 10; i++) {
    const u = p.x + dx * i * 1.1,
      v = p.z + dz * i * 1.1
    for (const offset of [-1.1, 0, 1.1]) {
      assert.ok(drivable(u - dz * offset, v + dx * offset), 'Off pavement from ' + [x, z, name])
    }
    assert.equal(nearby(u, v, false, 3.6), null)
  }
  return p
}

test('Each building and lot has a clear Free Drive arrival', () => {
  for (const [, name, a, b] of namedPlaces) {
    const [x, z] = point([a, b])
    const p = checkArrival(x, z, name)
    assert.ok(Math.hypot(p.x - x, p.z - z) < 140, name)
  }
})

test('The Fountain leaves drivers on pavement outside the pedestrian mall', () => {
  const { x, z, name } = fountain
  const p = checkArrival(x, z, name)
  const d = Math.hypot(p.x - x, p.z - z)
  assert.ok(d > fountain.radius && d < 140)
})

test('Map taps across the campus and its edges resolve to pavement', () => {
  for (let i = 0; i <= 20; i++)
    for (let j = 0; j <= 15; j++) checkArrival((extent[0] * i) / 20, (extent[1] * j) / 15)
})

test('Garage taps go directly to the playable aisle facing out', () => {
  for (const g of garages) {
    const p = checkArrival(g.cx, g.cz)
    assert.deepEqual([p.x, p.z, p.angle], [g.x, g.z, g.angle + Math.PI])
  }
})

test('Taps on a long one-way street keep the player in the requested lane', () => {
  for (const [, , oneWay, , path] of lanes) {
    if (!oneWay) continue
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [c, d] = path[i]
      const len = Math.hypot(c - a, d - b)
      if (len < 35) continue
      const x = (a + c) / 2,
        z = (b + d) / 2
      const p = checkArrival(x, z)
      assert.ok(Math.hypot(x - p.x, z - p.z) < 2)
      assert.ok((c - a) * Math.sin(p.angle) + (d - b) * Math.cos(p.angle) > len * 0.99)
      return
    }
  }
  assert.fail('Missing long one-way segment')
})

test('Green Library arrival keeps the elevated camera outside the west wall', () => {
  const [, name, a, b] = namedPlaces.find(([code]) => code === 'GL')
  const p = landingAt(...point([a, b]), name)
  const [, [ring]] = buildings.find(([code]) => code === 'GL')
  const westWall = Math.min(...ring.map(([x]) => x))
  assert.ok(p.x < westWall)
  assert.ok(p.x - Math.sin(p.angle) * 13 * 1.62 < westWall)
})

import { arenaArrivals } from '../src/arena-site.js'
import { southArrivals } from '../src/south-site.js'
import { coreViews } from '../src/core-plans.js'

test('Named plazas use the public approach while map taps choose nearby pavement', () => {
  const admin = areas.find((a) => a.code === 'CSC')
  const campusSupport = {
    CSC: [admin.x, admin.z, admin.angle],
    CSCS: [...cscPoint(-45, 2.44), Math.PI / 2 + site.angle],
  }
  for (const [code, view] of Object.entries(coreViews)) {
    const [, name, a, b] = namedPlaces.find(([k]) => code === k)
    const coords = point([a, b])
    const p = checkArrival(...coords, name)
    const raw = checkArrival(...coords)
    assert.deepEqual(p.view, view)
    assert.equal(raw.view, undefined)
    assert.deepEqual(
      [p.x, p.z, p.angle],
      campusSupport[code] ??
        westCourtArrivals[code] ??
        yardArrivals[code] ??
        craftArrivals[code] ??
        supportArrivals[code] ??
        neighborArrivals[code] ??
        apartmentArrivals[code] ??
        southArrivals[code] ??
        arenaArrivals[code] ??
        residenceArrivals[code] ??
        housingArrivals[code] ?? [raw.x, raw.z, raw.angle],
    )
  }
})
