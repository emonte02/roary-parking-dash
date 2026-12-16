import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, ShaderLib, Vector3 } from 'three'
import { batch, group } from '../src/art.js'
import { courtyardFountain } from '../src/csc-fountain.js'
import { flightHeightLayer } from '../src/flight.js'
import { walkingMap } from '../src/walking.js'
import { coreViews } from '../src/core-plans.js'
import { cscPoint, inComplex, site } from '../src/csc-site.js'
import { westArcade } from '../src/sites/023-CSC/plan.js'
import { shopEntries } from '../src/sites/022-CSCS/plan.js'
import shopsEdges from '../src/sites/022-CSCS/edges.json' with { type: 'json' }
import adminEdges from '../src/sites/023-CSC/edges.json' with { type: 'json' }
import { onStreet, stalls, areas } from '../src/streets.js'
import { nearby } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import buildings from '../data/buildings.json' with { type: 'json' }

test('CSC pool has a low coping, a recessed surface and clearance for a lap on foot', () => {
  const world = new Group()
  const court = group(world, site.origin[0], 0, site.origin[1])
  court.rotation.y = site.angle
  courtyardFountain(court)
  batch(world)
  world.updateMatrixWorld(true)
  const walk = walkingMap(world)
  const [x, z] = cscPoint(6.8, -10.05)
  const height = (offset) =>
    new Raycaster(new Vector3(x + offset, 4, z), new Vector3(0, -1, 0)).intersectObject(world)[0].point.y
  assert.ok(Math.abs(height(0) - 0.395) < 0.01)
  assert.ok(Math.abs(height(1.94) - 0.533) < 0.01)
  const overhead = new Raycaster(new Vector3(x, 6, z), new Vector3(0, -1, 0))
  overhead.layers.enable(flightHeightLayer)
  assert.ok(Math.abs(overhead.intersectObject(world)[0].point.y - 2.81) < 0.01)
  assert.equal(walk.floor(x, z), null)
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16
    const at = (r) => [x + r * Math.sin(a), z + r * Math.cos(a)]
    assert.equal(walk.floor(...at(2.2)), null)
    const [u, v] = at(2.8)
    assert.equal(walk.floor(u, v), 0)
    // Looking away must retract the chase camera before it crosses the metalwork.
    assert.ok(walk.cameraDistance({ x: u, y: 0, z: v }, a, 5.65, 2.55) < 1.5)
  }
})

test('CSC jets and ripples follow the same game time and skip distant spray', () => {
  const court = new Group()
  const update = courtyardFountain(court)
  const pool = court.children[0]
  const spray = pool.children.find((o) => o.isPoints)
  const surface = pool.children.find((o) => o.geometry.type === 'LatheGeometry')
  const jets = { ...ShaderLib.points, uniforms: {} },
    water = { ...ShaderLib.lambert, uniforms: {} }
  spray.material.onBeforeCompile(jets)
  surface.material.onBeforeCompile(water)
  const [x, z] = cscPoint(6.8, -10.05)
  update({ x, y: 1.72, z: z + 5 }, 1.75)
  assert.equal(spray.visible, true)
  assert.equal(jets.uniforms.seconds.value, 1.75)
  assert.equal(jets.uniforms.seconds, water.uniforms.seconds)
  update({ x, y: 1.72, z: z + 5 }, 2.25)
  assert.equal(water.uniforms.seconds.value, 2.25)
  update({ x, y: 100, z }, 3)
  assert.equal(spray.visible, false)
})

test('CSC and CSCS agree on the street pier and both gallery thresholds', () => {
  const [pier, wall] = westArcade[0]
  assert.equal(wall, site.shops[0][1])
  assert.ok(shopEntries[1] < pier - 5)
  for (const [id, x, z, width] of [
    ['csc-west-arcade', pier, wall, 0.56],
    ['csc-west-gallery', 32.7, 0, 2.58],
    ['csc-east-gallery', 45.05, 0, 2.58],
  ]) {
    const [u, v] = cscPoint(x, z)
    for (const [edges, heading] of [
      [shopsEdges, 180],
      [adminEdges, 360],
    ]) {
      const edge = edges.find((e) => e.id === id)
      assert.ok(Math.hypot(edge.point[0] - u, edge.point[1], edge.point[2] - v) < 0.01)
      assert.equal(edge.width, width)
      assert.ok(Math.abs(edge.heading - heading + (site.angle * 180) / Math.PI) < 0.01)
    }
  }
})

test('Admin faces Lot 26 across the courtyard from the east–west Shops building', () => {
  for (const [code, outline] of [
    ['CSC', site.admin],
    ['CSCS', site.shops],
  ]) {
    const matches = buildings.filter(([name]) => name === code)
    assert.equal(matches.length, 1)
    const ring = matches[0][1][0]
    for (const corner of outline) {
      const [x, z] = cscPoint(...corner)
      assert.ok(ring.some(([u, v]) => Math.hypot(x - u, z - v) < 0.01))
    }
  }
  const [x, z] = cscPoint(32, 25)
  assert.ok(Math.hypot(x - 335.8, z - 816.1) < 0.25)
  const sw = cscPoint(-49.9, -9.35),
    se = cscPoint(75.6, -20.13)
  assert.ok(Math.abs(sw[0] - 253.16) < 0.2 && Math.abs(se[0] - 378.4) < 0.2)
  for (const [u, v] of [
    [6.6, -10.6],
    [30.34, 43.37],
    [-36.3, 25],
    [-16.58, 20],
    [63.21, 44],
    [-1.75, 44],
    [10, 10],
    [60, -33],
  ]) {
    assert.equal(onStreet(...cscPoint(u, v)), false)
  }
})

test('Every surveyed CSC stripe pair has one registered car centre and enough clearance', () => {
  const bays = stalls.filter((b) => b[4] !== undefined && inComplex(b[0], b[1]))
  const used = new Set()
  const counts = { 26: 184, 27: 23, yard: 35 }
  for (const [key, rows] of Object.entries(site.rows)) {
    assert.equal(
      rows.reduce((sum, row) => sum + row[3], 0),
      counts[key],
    )
    for (const [side, x, z, count, width = 2.74] of rows) {
      const vertical = 'EW'.includes(side)
      const a = site.angle + (vertical ? Math.PI / 2 : 0)
      for (let j = 0; j < count; j++) {
        const d = (j + 0.5) * width
        const [u, v] = cscPoint(x + (vertical ? 0 : d), z + (vertical ? d : 0))
        const match = bays.find(([X, Z]) => Math.hypot(X - u, Z - v) < 0.01)
        assert.ok(match && !used.has(match), 'Missing or repeated bay at ' + [u, v])
        assert.equal(match[4], width)
        assert.equal(match[5], key === 'yard' ? 'fleet' : width > 3.5 ? 'accessible' : undefined)
        if (match[5]) assert.equal(nearby(u, v, true, 1), null)
        assert.ok(Math.abs(match[2] - a) < 0.000001)
        used.add(match)
        for (const t of [-2.45, 2.45])
          for (const r of [-1.12, 1.12]) {
            assert.ok(onStreet(u + t * Math.sin(a) + r * Math.cos(a), v + t * Math.cos(a) - r * Math.sin(a)))
          }
      }
    }
  }
  assert.equal(used.size, bays.length)
})

function clearRoute(points) {
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i]
    const len = Math.hypot(u - x, v - z)
    const dx = (u - x) / len,
      dz = (v - z) / len
    for (let j = 0; j <= len; j += 0.25) {
      const X = x + j * dx,
        Z = z + j * dz
      for (const offset of [-1.1, 0, 1.1])
        assert.ok(onStreet(...cscPoint(X - offset * dz, Z + offset * dx)), 'Aisle narrows at ' + [X, Z])
      assert.equal(nearby(...cscPoint(X, Z), false, 3.45), null, 'Parked car in aisle at ' + [X, Z])
    }
  }
}

test('Lot 26 drive-through, east court and Lot 27 remain connected to both avenues', () => {
  clearRoute([
    [-63, 2.43],
    [-46, 2.43],
    [-46, 47],
    [-6, 47],
    [-6, 33.18],
    [88, 33.18],
  ])
  clearRoute([
    [-46, 2.43],
    [-26.2, 2.43],
    [-26.2, 47],
  ])
  clearRoute([
    [-6, 11],
    [-6, 53.3],
    [67.8, 53.3],
    [67.8, 33.18],
  ])
  clearRoute([
    [88, -8.74],
    [72, -8.74],
    [72, 19.2],
  ])
  clearRoute([
    [-63, -66.4],
    [-41.34, -66.4],
    [-41.34, -80.2],
  ])
  clearRoute([
    [-41.34, -66.4],
    [-41.34, -59.4],
  ])
})

test('Named arrivals for both buildings start in the public lot', () => {
  const csc = landingAt(303, 763, 'Campus Support Complex')
  assert.deepEqual(csc.view, coreViews.CSC ?? areas.find((a) => a.code === 'CSC').view)
  const shops = landingAt(277, 765, 'Campus Support Complex Shops')
  for (const { x, z, angle } of [csc, shops]) {
    assert.ok(z > 790 && z < 830)
    for (let m = -2; m <= 23; m++) {
      const X = x + m * Math.sin(angle),
        Z = z + m * Math.cos(angle)
      assert.ok(onStreet(X, Z))
      assert.equal(nearby(X, Z, false, 3.65), null)
    }
  }
})
