import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { floorAt } from '../src/garages.js'
import { nearby, route } from '../src/route.js'
import edges from '../src/sites/015-BBS/edges.json' with { type: 'json' }
import { baseballPark } from '../src/sites/015-BBS/model.js'
import {
  BBS,
  bbsFloor,
  bullpen,
  deck,
  diagonal,
  flight,
  home,
  mound,
  service,
  view,
  wing,
} from '../src/sites/015-BBS/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const near = (a, b, tol = 0.022) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
const [, title, ...pin] = namedPlaces.find(([code]) => code === 'BBS')

test('BBS west approach supports the full car and an open parking turn', () => {
  assert.equal(landingAt(...point(pin), title).view, view)
  assert.equal(coreViews.BBS, view)
  assert.equal(view.length, 6)
  const aisle = route([
    [374, 825],
    [374.25, 834],
    [374.6, 836.8],
    [375.6, 838.5],
    [377.67, 839.29],
  ])
  const street = route([
    [389.5, 815.5],
    [389.95, 833.5],
    [390.4, 850],
  ])
  for (const path of [street, aisle]) {
    for (let d = 0; d < path.length; d += 0.12) {
      const { x, z, angle } = path.sample(d)
      assert.equal(floorAt(x, z, 0), 0)
      assert.equal(nearby(x, z, false, 2.25), null)
      const s = Math.sin(angle),
        c = Math.cos(angle)
      for (const offset of [-carWidth / 2, carWidth / 2])
        for (const nose of [-carLength / 2, 0, carLength / 2])
          assert.ok(onStreet(x + offset * c + nose * s, z - offset * s + nose * c), 'swept corner at ' + d)
    }
  }
  assert.ok(nearby(377.67, 839.29, true, 0.4))
})

test('BBS field, covered entry, seating and service cuts in campus metres', async (t) => {
  const prior = globalThis.document
  const ctx = {
    translate() {},
    rotate() {},
    save() {},
    restore() {},
    beginPath() {},
    rect() {},
    clip() {},
    fill() {},
    fillRect() {},
    arc() {},
    lineTo() {},
    moveTo() {},
    quadraticCurveTo() {},
    stroke() {},
    strokeText() {},
    fillText() {},
    transform() {},
  }
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    if (prior === undefined) delete globalThis.document
    else globalThis.document = prior
  })
  const scene = new Group(),
    trees = []
  baseballPark(scene, (type, x, z) => {
    if (!type) trees.push([x, z])
  })
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  function floor(x, z, h = 0) {
    if (trees.some(([a, b]) => Math.hypot(x - a, z - b) < 0.59)) return null
    const level = bbsFloor(x, z, h, 0.4)
    return level === undefined ? walk.floor(x, z, h) : level
  }
  const cross = (points) => {
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, floor), null, JSON.stringify(path))
  }
  const ray = (x, z, y = 36) =>
    new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0)).intersectObject(scene, true)[0]?.point.y
  function front(u, y, start = 10) {
    const [x, z] = diagonal(u, start)
    const hit = new Raycaster(new Vector3(x, y, z), new Vector3(1, 0, -1).normalize()).intersectObject(
      scene,
      true,
    )[0]
    return start - hit.distance
  }
  await t.test('diagonal portal, shoulders, canopy, tower crown and ticket windows', () => {
    assert.equal(groundPlans.BBS, BBS)
    near(ray(426, 833), 11.76, 0.1)
    near(ray(419.2, 826.3), 10.71)
    near(ray(432.6, 840.1), 10.91)
    near(ray(...diagonal(0, 4.67)), 12.92)
    for (const side of [-1, 1]) {
      assert.ok(front(side * 2, 1.5) < 2)
      assert.equal(floor(...diagonal(side * 2.88, 4.9)), null)
      near(front(side * 2.9, 2.1), 4.88)
      near(front(side * 1.2, 3.8), 5.33)
      assert.ok(front(side * 1.2, 5.2) < 4)
      near(front(side * 1.2, 6.52), 4.91)
    }
    for (const u of [-11.48, -8.88, -6.28, 6.28]) near(front(u, 8.94), 4.86)
    for (const u of [8.59, 11.06]) {
      near(front(u, 1.23), 5.32)
      assert.equal(floor(...diagonal(u, 5.22)), null)
      assert.equal(floor(...diagonal(u, 5.98)), 0)
    }
    assert.equal(trees.length, 8)
  })
  await t.test('named walk from the verge, west and south plaza edges and return past ticketing', () => {
    const p = walk.landing(...point(pin), undefined, title)
    assert.ok(p)
    near(p.x, view[0])
    near(p.z, view[2])
    assert.equal(walk.cameraDistance(p, p.angle, 4, 2.6), 4)
    cross([
      [p.x, p.z],
      [423, 836],
    ])
    cross([
      [398, 837],
      [412, 837],
      [417.4, 840],
      [420, 839],
      [423.5, 835.5],
    ])
    cross([
      [421, 853],
      [421, 845],
      [420.4, 838.6],
      [423.5, 835.5],
    ])
    cross([
      [421, 845],
      [424, 843.8],
      [427.5, 842.7],
    ])
    cross([
      [412.4, 789],
      [412.4, 827],
      [416, 833],
      [420, 839],
      [427, 845],
      [432, 846.8],
      [470.5, 846.8],
    ])
    // Grass is traversable too. Check that the entire entry actually has paving.
    for (const u of [-1.92, 0, 1.92])
      for (let v = 2.64; v < 10; v += 0.12) near(ray(...diagonal(u, v), 0.14), 0.072, 0.003)
    for (const z of [833.82, 837, 840.21]) near(ray(412.05, z), 0.071)
    for (const x of [419.21, 421, 422.8]) near(ray(x, 844.95), 0.071)
  })
  await t.test('all risers match the walking floor, with an uninterrupted aisle in each stand', () => {
    for (const u of [-1.7, 0, 1.7]) {
      let h = 0
      for (let j = 0; j < flight.count; j++) {
        const [x, z] = diagonal(u, flight.start - (j + 0.5) * flight.tread)
        h = floor(x, z, h)
        near(h, ((j + 1) * deck) / flight.count)
        near(ray(x, z, h + 0.32), h)
      }
      near(h, deck)
    }
    for (const west of [true, false]) {
      const bend = wing(west, -2.48, 6)
      const end = wing(west, 29.6, 6)
      cross([diagonal(0, 8), diagonal(0, -5.17), bend, end, bend, diagonal(0, -5.17), diagonal(0, 8)])
      near(ray(...end, 5.4), deck)
      assert.equal(floor(...end, 0), null)
      for (const d of [4.65, 7.6]) assert.equal(floor(...wing(west, 12, d), deck), null)
      for (let i = 0; i < 5; i++) near(ray(...wing(west, 9, i * 0.9 + 0.54), 5.4), 2.9 + i * 0.224)
      for (let i = 0; i < 8; i++) near(ray(...wing(west, 9, 8.1 + i * 0.84), 8.3), 4.78 + i * 0.245)
    }
  })
  await t.test('paired bullpen throat, south service route and recessed dugouts', () => {
    assert.deepEqual(edges, [
      {
        id: 'bbs-bullpen',
        kind: 'gate',
        point: [bullpen.x, 0, bullpen.z],
        width: bullpen.width,
        heading: 0,
        owner: '015-BBS',
      },
    ])
    for (const gate of [bullpen, service]) {
      for (const sign of [-1, 1]) {
        const offset = (sign * gate.width) / 2
        assert.equal(floor(gate.x + offset, gate.z), null)
        const x = gate.x + offset - sign * 0.51
        cross([
          [x, gate.z - 1],
          [x, gate.z + 1],
        ])
      }
    }
    cross([
      [418, 779],
      [418, 785.2],
      [435, 785.2],
      [435, 800],
    ])
    cross([
      [494.7, 849.8],
      [495, 845.8],
      [495, 838],
      [509.2, 838],
      [509.2, 840.1],
    ])
    cross([[495, 848], [495, 829], [491, 821], home])
    for (const west of [true, false]) {
      cross([
        wing(west, 12, -2),
        wing(west, 12, 1.25),
        wing(west, 27, 1.25),
        wing(west, 27.65, 1.25),
        wing(west, 27.65, -2),
      ])
      for (const [s, d] of [
        [7, 1],
        [21, -0.28],
        [15, 3.4],
        [29, 1],
      ])
        assert.equal(floor(...wing(west, s, d)), null)
    }
  })
  await t.test('painted bags, mound, track, foul poles, padded wall and scoreboard', () => {
    for (const dx of [0, 27.43]) for (const dz of [0, 27.43]) near(ray(home[0] + dx, home[1] - dz), 0.12)
    near(ray(...mound), 0.29)
    near(floor(...mound), 0.2)
    cross([
      [455, 799],
      [465, 799],
    ])
    for (const [x, z] of [
      [447, 712],
      [545.1, 812],
    ])
      near(ray(x, z), 10.2)
    for (const [x, z] of [
      [450, 712],
      [545.1, 798],
      [429, 766],
      [522, 822.5],
    ]) {
      near(ray(x, z), 2.7, 0.04)
      assert.equal(floor(x, z), null)
    }
    near(ray(488, 709.5), 12.65)
    near(ray(451, 714), 0.057)
    near(ray(451, 719), 0.068)
  })
})
