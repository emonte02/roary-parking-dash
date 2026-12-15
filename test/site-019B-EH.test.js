import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Texture, TextureLoader, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { route } from '../src/route.js'
import { EH, view } from '../src/sites/019B-EH/plan.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carLength, carWidth } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

function close(value, target, tolerance = 0.03) {
  assert.ok(Math.abs(value - target) < tolerance, `${value} vs ${target}`)
}

test('019B Everglades Hall', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const old = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ scale() {}, fillText() {} }) }) }
  t.after(() => {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  })
  const { evergladesHall } = await import('../src/sites/019B-EH/model.js')
  const root = new Group(),
    plants = []
  evergladesHall(root, (...p) => plants.push(p))
  batch(root)
  root.updateMatrixWorld(true)
  const walk = walkingMap(root)
  function distance(from, dir, far = 45) {
    return (
      new Raycaster(new Vector3(...from), new Vector3(...dir).normalize(), 0, far).intersectObject(
        root,
        true,
      )[0]?.distance ?? Infinity
    )
  }
  function cross(points) {
    for (const path of [points, points.toReversed()]) {
      const block = trace({ mode: 'walk', points: path }, walk.floor)
      assert.equal(block, null, 'Blocked at ' + block)
    }
  }
  function paved(x, z) {
    const y = 1 - distance([x, 1, z], [0, -1, 0])
    assert.ok(y > 0.035 && y < 0.13, 'Unpaved or obstructed at ' + [x, z])
  }
  await t.test('Roof tiers, stair shoulders and both sides of the diagonal match the walking solids', () => {
    assert.equal(groundPlans.EH, EH)
    for (const [x, z, y] of [
      [990, 868, 13.96],
      [1026, 830, 13.96],
      [1020, 861, 20.11],
      [1048, 883, 20.11],
      [1026, 868, 23.33],
    ]) {
      close(32 - distance([x, 32, z], [0, -1, 0]), y, 0.17)
      assert.equal(walk.floor(x, z), null)
    }
    close(distance([1030, 8, 799], [0, 0, 1]), 4.3)
    close(distance([958, 8, 871], [1, 0, 0]), 5.1, 0.1)
    close(distance([1036, 7, 893], [1, 0, -1]), 7.2, 0.2)
    close(distance([1052, 7, 868], [-1, 0, 1]), 26 * Math.SQRT1_2 - 13.7, 0.03)
  })
  await t.test('Both ten-bay arcades have real piers, curved soffits and recessed back walls', () => {
    for (const side of [0, 1]) {
      const at = (u, d) => (side ? [1017.64 + d, 806.48 + u] : [966.15 + u, 859.62 + d])
      const up = (u) => {
        const [x, z] = at(u, 0)
        return 1 + distance([x, 1, z], [0, 1, 0])
      }
      for (let i = 0; i <= 10; i++) {
        assert.equal(walk.floor(...at(4.64 * i, 0)), null)
        if (i === 10) break
        const mid = 4.64 * (i + 0.5)
        close(up(mid), 3.7)
        assert.ok(up(mid - 1.7) < 3.24)
        cross([at(mid, -1.6), at(mid, 1.87)])
        assert.equal(walk.floor(...at(mid, 4.4)), null)
        const [x, z] = at(mid, 0)
        close(distance([x, 1.4, z], side ? [1, 0, 0] : [0, 0, 1]), 3.95, 0.35)
      }
    }
    cross([
      [960, 861.5],
      [1010, 861.5],
      [1011, 856],
      [1014, 856],
      [1019.6, 853],
      [1019.6, 801.6],
    ])
    cross([
      [1011, 803],
      [1017.2, 801.62],
      [1034.8, 801.62],
      [1038.06, 805.73],
      [1042.8, 805.73],
    ])
    cross([
      [960, 850],
      [960, 882],
    ])
    assert.equal(walk.floor(1020.94, 846.15), null)
    cross([
      [1019.6, 841.28],
      [1020.95, 841.28],
    ])
  })
  await t.test('Thresholds stop at closed glass and their aprons reach the shared walks', () => {
    for (const [a, b, c] of [
      [
        [1012, 854],
        [1014.9, 856.9],
        [1015.75, 857.75],
      ],
      [
        [1021, 880],
        [1021, 875.68],
        [1021, 874.8],
      ],
      [
        [1036, 861],
        [1032.9, 860],
        [1031.95, 860],
      ],
      [
        [1073.4, 912.34],
        [1071.55, 911.57],
        [1070.9, 910.9],
      ],
      [
        [960, 870],
        [962.4, 870],
        [963.17, 870],
      ],
      [
        [1027, 801.6],
        [1027, 802.55],
        [1027, 803.32],
      ],
      [
        [1035.6, 820],
        [1034.95, 820],
        [1034, 820],
      ],
    ]) {
      cross([a, b])
      paved(...b)
      assert.equal(walk.floor(...c), null, String(c))
    }
    for (const p of [
      [1012, 854],
      [1011.9, 858.7],
      [1013.33, 861.8],
      [1018, 854.6],
      [1021, 880],
      [1036, 861],
      [1072, 911],
      [965.8, 861.5],
      [1019.5, 806],
    ])
      paved(...p)
    for (const [, x, z] of plants) assert.ok((z > 876 && Math.abs(x - 1021) > 2.7) || (x > 1034 && z < 859))
  })
  await t.test('Paired lights, east recess depth, entrance sight line and on-foot map landing', () => {
    for (const y of [5.57, 8.65, 11.73]) {
      const row = (z) => distance([1040, y, z], [-1, 0, 0])
      close(row(856.51) - row(857.4), 0.15)
      close(row(853.5) - row(853.1), 0.15)
    }
    const [, name, x, z] = namedPlaces.find(([code]) => code === 'EH')
    const stop = landingAt(...point([x, z]), name)
    assert.equal(stop.view, coreViews.EH)
    assert.equal(stop.view, view)
    const p = walk.landing(stop.x, stop.z, stop, name)
    close(walk.cameraDistance(p, p.angle, 8, 5.6), 8)
    cross([
      [p.x, p.z],
      [1014.85, 856.85],
    ])
    close(distance([1008, 1.5, 850], [1, 0, 1]), 10.6, 0.06)
    close(distance([1008, 7.17, 850], [1, 0, 1]), 10.6, 0.12)
  })
  await t.test('The swept south bend and outbound camera flight clear the building', () => {
    const bend = [
      [1022, 885],
      [1026, 886],
      [1029.5, 889],
      [1030, 893],
      [1029.3, 899],
      [1029.6, 903.6],
      [1031.8, 906.2],
      [1042, 916],
      [1050, 924],
    ]
    for (const points of [bend, bend.toReversed()]) {
      const road = route(points)
      for (let d = 0; d < road.length; d += 0.15) {
        const { x, z, angle } = road.sample(d)
        const c = Math.cos(angle),
          s = Math.sin(angle)
        for (const f of [-carLength / 2, 0, carLength / 2])
          for (const k of [-carWidth / 2, carWidth / 2]) {
            assert.ok(onStreet(x + f * s + k * c, z + f * c - k * s), 'Curb at ' + [x, z])
          }
      }
    }
    const s = Math.sin(0.79),
      c = Math.cos(0.79)
    for (const v of [0, 0.5, 1])
      for (const zoom of [1.08, 1.62 - v * 0.39]) {
        const back = (13 - 3.4 * v) * zoom
        const chase = new Vector3(1031.8 - back * s, (11.55 - 8.02 * v) * zoom, 906.2 - back * c)
        let prev = chase
        for (let i = 1; i <= 60; i++) {
          const t = i / 60,
            r = 1.18 * t,
            m = t * t * (3 - 2 * t)
          const cam = chase.clone().lerp(new Vector3(view[0] - 2 * r, view[1] + r, view[2]), m)
          cam.y += revealLift(view, m)
          const delta = cam.clone().sub(prev)
          assert.equal(distance(prev.toArray(), delta.toArray(), delta.length() + 0.18), Infinity)
          prev = cam
        }
      }
  })
})
