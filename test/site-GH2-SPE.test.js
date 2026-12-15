import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { nearby } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import {
  jelkeEye,
  jelkeFloor,
  nose,
  porch,
  ramp,
  side,
  site,
  SPE,
  stair,
  tread,
  upper,
  view,
} from '../src/sites/GH2-SPE/plan.js'

function close(a, b, e = 0.01) {
  assert.ok(Math.abs(a - b) < e, `${a} expected near ${b}`)
}
async function scene(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { jelke } = await import('../src/sites/GH2-SPE/model.js')
  const root = new Group(),
    trees = []
  jelke(
    root,
    (kind, x, z) => {
      if (kind < 2) trees.push([x, z])
    },
    [],
    new Set(),
  )
  batch(root)
  root.updateMatrixWorld(true)
  const map = walkingMap(root)
  // Exercise the shared dispatcher contract on the building branch too.
  const floor = (x, z, y = 0) => {
    if (trees.some(([a, b]) => Math.hypot(x - a, z - b) < 0.72)) return null
    const level = jelkeFloor(x, z, y, 0.4)
    return level === undefined ? map.floor(x, z, y) : level
  }
  const [near, far] = root.children[0].levels.map((level) => level.object.children[0])
  function height(x, z, y = 20, mesh = near) {
    const [u, v] = site(x, z)
    return new Raycaster(new Vector3(u, y, v), new Vector3(0, -1, 0)).intersectObject(mesh)[0]?.point.y
  }
  function both(path, start = 0, end = 0) {
    const pts = path.map((p) => site(...p))
    for (const [points, y, target] of [
      [pts, start, end],
      [pts.toReversed(), end, start],
    ]) {
      let last
      assert.equal(
        trace({ points, y, mode: 'walk' }, (...args) => (last = floor(...args))),
        null,
      )
      close(last, target)
    }
  }
  return { map, near, far, floor, height, both }
}

test('GH2 is the diagonal southwest house. Both detail levels preserve the three roof breaks and cap', async (t) => {
  const { height, floor, near, far } = await scene(t)
  const pin = namedPlaces.find(([code]) => code === 'SPE')
  const [x, z] = point(pin.slice(2))
  assert.ok(Math.hypot(x - 1566, z - 879) < 3)
  assert.equal(groundPlans.SPE, SPE)
  assert.equal(coreViews.SPE, view)
  assert.equal(landingAt(x, z, pin[1]).view, view)
  assert.ok(view[0] < view[3] && view[2] < view[5])
  for (const mesh of [near, far]) {
    close(height(0, -6.36, 21, mesh), 13.56)
    close(height(0, 1, 21, mesh), 9.45)
    close(height(0, -26, 21, mesh), 5.64)
    close(height(5.8, -6.3, 21, mesh), 9.71, 0.3)
  }
  assert.equal(near.material, far.material)
  assert.ok(near.geometry.index.count / 3 < 1250)
  assert.ok(far.geometry.index.count / 3 < 510)
  for (const p of [
    [0, -6],
    [7.2, -16],
    [5.25, -36],
    [0, 0.4],
    [9.18, side.center],
    [3.1, 21.64],
    [-8, 14.5],
    [-6, 23],
    [3.71, 10],
  ]) {
    assert.equal(floor(...site(...p)), null, p.join())
  }
  for (const p of [
    [9.6, -9],
    [8.1, -16],
    [6.05, -34],
    [0, -37.4],
  ])
    assert.equal(floor(...site(...p)), 0)
})

test('The center aisle passes under the balcony. Both stair flights reach the upper door and reject side entry', async (t) => {
  const { height, both, floor } = await scene(t)
  both(
    [
      [0, 24.5],
      [0, 0.84],
    ],
    0,
    porch,
  )
  close(height(0, 1, 3), porch)
  close(height(0, 1, 7), upper)
  for (const sign of [-1, 1]) {
    const x = sign * 2.35
    both(
      [
        [x, 12.7],
        [x, 1.6],
        [0, 1.6],
        [0, 0.84],
      ],
      0,
      upper,
    )
    for (let i = 1; i <= stair.count; i++) {
      const z = stair.top + ((i - 0.5) * (stair.toe - stair.top)) / stair.count
      close(height(x, z, 6), tread(i))
      close(floor(...site(x, z), tread(i - 1)), tread(i))
    }
    for (let i = 0; i <= 3; i++) {
      const z = nose(x) + (i - 0.5) * 0.32
      close(height(x, z, 2), porch - 0.15 * i)
    }
    assert.equal(floor(...site(x, 6)), null)
    assert.equal(floor(...site(sign * 1.5, 2.7), upper), null)
    assert.equal(floor(...site(sign * stair.inner, 11), 0.45), null)
    assert.equal(jelkeEye(...site(x, 7)), true)
  }
  assert.equal(floor(...site(0, 0.28), upper), null)
  assert.equal(floor(...site(0, 4), upper), null)
  assert.equal(jelkeEye(...site(0, 21)), false)
})

test('The public walk meets the front pavement, the continuous ramp, and the side steps', async (t) => {
  const { height, both, map, floor } = await scene(t)
  const landing = map.landing(1566, 879, undefined, 'Jelke Learning Community')
  close(landing.x, view[0])
  close(landing.z, view[2])
  for (const [u, v, x, z] of [
    [0, 23.75, 1539.92, 861.15],
    [14.22, 3.6, 1546.82, 884.84],
    [side.join, side.center, 1555.34, 891.49],
  ]) {
    const [a, b] = site(u, v)
    close(a, x, 0.03)
    close(b, z, 0.03)
  }
  for (const x of [-1.1, 0, 1.1]) for (const z of [13, 18, 20.4, 23.71]) close(height(x, z, 1), 0.085)
  both(
    [
      [14.8, ramp.center],
      [5.8, ramp.center],
      [5.8, 1.55],
      [0, 1.55],
      [0, 0.86],
    ],
    0,
    porch,
  )
  both(
    [
      [-5.8, 9.8],
      [-5.8, 1.55],
      [0, 1.55],
    ],
    0,
    porch,
  )
  both(
    [
      [14.8, side.center],
      [9.6, side.center],
    ],
    0,
    porch,
  )
  for (let i = 0; i < 20; i++) {
    const u = ramp.head + ((ramp.foot - ramp.head) * i) / 20
    const h = porch * (1 - i / 20)
    close(height(u, ramp.center, 1), h, 0.09)
    close(floor(...site(u, ramp.center), h), h)
  }
  assert.equal(floor(...site(10, ramp.center + 0.72), 0.32), null)
})

test('Both SW 17th Street lanes clear the full car width at the Jelke crossing', () => {
  for (const lane of [31.6, 35.4])
    for (let u = -12; u < 18; u += 0.2) {
      for (const offset of [-1.1, 0, 1.1]) {
        const p = site(u, lane + offset)
        assert.ok(onStreet(...p))
        assert.equal(nearby(...p, false, 2.25), null)
      }
    }
})
