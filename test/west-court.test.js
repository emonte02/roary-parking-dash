import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3 } from 'three'
import { batch } from '../src/art.js'
import { nearby, route } from '../src/route.js'
import { namedPlaces, onStreet, point } from '../src/streets.js'
import { landingAt } from '../src/teleport.js'
import { artAnnex } from '../src/sites/W01A-W01A/model.js'
import { westTwo } from '../src/sites/W02-W02/model.js'
import { at as two } from '../src/sites/W02-W02/plan.js'
import { westTwoA } from '../src/sites/W02A-W02A/model.js'
import { westTwoC } from '../src/sites/W02C-W02C/model.js'
import { westThree } from '../src/sites/W03-W03/model.js'
import { at as three, rows, stations } from '../src/sites/W03-W03/plan.js'
import { drive } from './drive.js'
import { courtDriveHeight } from '../src/west-court-site.js'
import { courtTurn } from './west-court-turn.js'

test('West 3 releases on the street and each court has a usable parking approach', () => {
  const [, name, ...pin] = namedPlaces.find(([code]) => code === 'W03')
  const { x, z, angle } = landingAt(...point(pin), name)
  assert.deepEqual([x, z, angle], [329, 865, Math.PI / 2])
  assert.equal(drive(x, z, 0, angle), 0)
  for (const [u, v] of [
    [340.32, 850.22],
    [368.64, 928.72],
    [387.728, 920.54],
    [369.3, 679.28],
  ])
    assert.ok(nearby(u, v, true, 0.06), [u, v].join(','))
})

test('the driving surface stops before both halls’ individual canopies and posts', () => {
  const checks = [
    ...rows.flatMap((v) => stations.map((u) => three(u, v))),
    ...[1.45, 7.65, 12.6, 18.5, 24.3, 30.2, 36.1, 41.3, 46.6].map((u) => two(u, 15.55)),
    ...[1.45, 7.65].map((u) => two(u, 21.04)),
    ...[47.55, 51.8, 57.7, 63, 68.2, 73.8].map((u) => two(u, 15.65)),
    two(82.5, 11.72),
    ...[56.05, 63.7, 67.6, 76, 83.78].map((u) => two(u, -6.5)),
    ...[2.7, 8.95, 14.98].map((u) => two(u, -11.05)),
  ]
  assert.deepEqual(
    checks.filter(([x, z]) => onStreet(x, z)),
    [],
  )
})

test('a car can round the return to West 1A with both camera arms clear of the adjoining buildings', () => {
  const root = new Group()
  for (const build of [westTwo, westTwoA, westTwoC, artAnnex, westThree]) build(root, () => {})
  batch(root)
  root.updateMatrixWorld(true)
  const ray = new Raycaster()
  for (const points of [
    courtTurn,
    [
      [268.5, 912.3],
      [320, 912.3],
      [350, 912.3],
      [354.5, 913],
      [357.5, 915],
      [359, 918],
      [359, 939.15],
    ],
    [
      [375.6, 913],
      [375.6, 924.2],
      [375, 926.4],
      [373.5, 928.1],
      [371, 928.65],
      [368.64, 928.72],
    ],
  ]) {
    const lane = route(points)
    for (let i = 0; i <= Math.ceil(lane.length / 0.08); i++) {
      const { x, z, angle } = lane.sample(Math.min(i * 0.08, lane.length))
      assert.equal(drive(x, z, 0, angle), 0, 'Pavement at ' + [x, z])
      for (const chase of [0, 1])
        for (const zoom of [1.08, 1.62 - 0.39 * chase])
          for (const side of [1, -1]) {
            const d = side * (13 - 3.4 * chase) * zoom
            const delta = new Vector3(
              d * Math.sin(angle),
              courtDriveHeight(
                x,
                z,
                side === 1 ? angle + Math.PI : angle,
                Math.abs(d),
                (11.55 - 8.02 * chase) * zoom,
              ) - 1,
              d * Math.cos(angle),
            )
            ray.far = delta.length()
            ray.set(new Vector3(x, 1, z), delta.normalize())
            const hit = ray.intersectObject(root, true)[0]
            assert.ok(!hit, 'View from ' + [x, z] + ' blocked at ' + hit?.point.toArray())
          }
    }
  }
})
