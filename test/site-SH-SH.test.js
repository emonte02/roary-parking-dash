import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt } from '../src/garages.js'
import { nearby } from '../src/route.js'
import { solarHouse } from '../src/sites/SH-SH/model.js'
import { SH, guards, site, solarFloor, timber } from '../src/sites/SH-SH/plan.js'
import { onStreet } from '../src/streets.js'
import { carLength, carWidth, parkingPose } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const deck = (u, v) => site(...timber(u, v))
function near(a, b, tolerance = 0.015) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`)
}

function fixture() {
  const scene = new Group(),
    palms = []
  solarHouse(scene, (...args) => palms.push(args))
  batch(scene)
  scene.updateMatrixWorld(true)
  const walk = walkingMap(scene)
  // Exercise the hook on the isolated branch before shared registration.
  function floor(x, z, previous = 0) {
    const y = solarFloor(x, z, previous)
    return y === undefined ? walk.floor(x, z, previous) : y
  }
  function cast([x, z], y, [u, v], h) {
    const start = new Vector3(x, y, z)
    const direction = new Vector3(u, h, v).sub(start)
    return new Raycaster(start, direction.normalize()).intersectObject(scene, true)[0]
  }
  const top = (p, y = 12) => cast(p, y, p, -1)?.point.y
  return { scene, floor, walk, cast, top, palms }
}

test('SH keeps only the white house solid, with recessed glass, open corner frames and a notched array', () => {
  const { walk, floor, cast, top } = fixture()
  assert.equal(groundPlans.SH, SH)
  assert.equal(coreViews.SH, undefined)
  assert.equal(SH.length, 1)
  near(SH[0][0][0], 859.91, 0.03)
  near(SH[0][2][1], 227.52, 0.03)
  assert.equal(walk.floor(865.12, 223.52), null)
  for (const s of [-1, 1]) {
    near(cast(site(12 * s, 1), 2.37, site(0, 1), 2.37).distance, 7.025)
    near(cast(site(1.12, 12 * s), 2.37, site(1.12, 0), 2.37).distance, 7.945)
    assert.equal(floor(...site(1.12, s * 4.48), 0.72), null)
    assert.equal(floor(...site(1.12, s * 4.78), 0.72), 0.72)
    assert.equal(floor(...site(s * 5.25, 1), 0.72), null)
    assert.equal(floor(...site(s * 5.68, 1), 0.72), 0.72)
    for (const z of [-2.3, 2.3]) near(top(site(s * 7.8, z)), 3.76, 0.04)
    for (const x of [-3.25, 0, 3.25]) {
      near(top(site(x, s * 6.25)), s > 0 ? 3.57 : 3.75, 0.035)
      assert.ok(top(site(x, s * 5.12)) > 3.32)
    }
    for (const x of [-6.45, 6.45]) assert.ok(top(site(x, s * 5.45)) < 2)
  }
  // Six courses, the middle two stop short on the east.
  for (let i = 0; i < 6; i++) {
    const z = -3.25 + i * 1.27
    near(top(site(-2, z)), 4.52, 0.025)
    near(top(site(3.22, z)), i === 2 || i === 3 ? 4.17 : 4.52, 0.025)
  }
  near(top(site(4.47, 1)), 4.17)
  for (let i = 0; i < 4; i++) near(top(deck(-3.1 + 1.16 * i, 7.92), 2), 0.89, 0.02)
})

test('Both ramp landings reach the closed street entrance from the sidewalk and return at grade', () => {
  const { floor, walk, top } = fixture()
  for (const s of [-1, 1]) {
    const topV = s < 0 ? 2.44 : 1.54
    const foot = s < 0 ? -6.62 : -7.36
    for (const offset of [-0.28, 0, 0.28]) {
      const u = s * 8.32 + offset
      let y = 0
      for (let i = 0; i <= 50; i++) {
        const p = deck(u, foot + 0.001 + ((topV - foot) * i) / 50)
        y = floor(...p, y)
        assert.notEqual(y, null)
        near(y, 0.04 + (0.68 * i) / 50)
        near(top(p, 2.3), y)
      }
      const street = s < 0 ? [852.9, 233.12] : [877.3, 234.25]
      const route =
        s < 0
          ? [
              street,
              site(-11.85, 6),
              site(-11.85, -8.7),
              site(-10, -10.1),
              deck(u, -8.3),
              deck(u, 3.29),
              deck(-6.24, 3.29),
              site(-6.1, 4.91),
              site(-3.5, 5.05),
            ]
          : [
              street,
              site(11.72, 6),
              site(11.72, -6),
              deck(u, -8.62),
              deck(u, 2.65),
              deck(6.58, 2.65),
              site(5.95, 5.13),
            ]
      route.push(site(s * 2, 5.08), site(s * 2, 4.85))
      for (const [points, y] of [
        [route, 0],
        [route.toReversed(), 0.72],
      ]) {
        assert.equal(trace({ mode: 'walk', points, y }, floor), null)
      }
    }
    assert.equal(floor(...deck(s * 8.32, 2.6), 0), null)
    assert.equal(floor(...site(s * 2, 4.16), 0.72), null)
  }
  for (const [a, b, x, z] of guards) {
    const p = deck((a + x) / 2, (b + z) / 2)
    assert.equal(walk.floor(...p), null)
    assert.equal(floor(...p, 0.72), null)
  }
  assert.equal(floor(...deck(-2, 8)), null)
  assert.equal(floor(...site(-10.3, -4)), null)
  near(top(site(-10.3, -4)), 0.28)
  near(top(site(-11.85, -4)), 0.006)
  for (const points of [
    [
      [838.9, 272.48],
      [844, 272.48],
      [847.2, 262.4],
      [845, 258.4],
      [834, 255.8],
      [831, 252.8],
      [832, 247.6],
      [835, 235.6],
      [841, 233.12],
      [852.9, 233.12],
    ],
    [
      [904.6, 256],
      [904.6, 234.3],
      [882, 234.4],
      [877.3, 234.25],
    ],
    [site(-11.85, -8.7), site(-10, -10.1), site(-4, -10.1), site(8.9, -10.1), site(11.72, -6)],
  ])
    for (const path of [points, points.toReversed()])
      assert.equal(trace({ mode: 'walk', points: path }, floor), null)
})

test('University Drive clears the flanking palms, southwest turn and first open bay', () => {
  const { palms, walk } = fixture()
  assert.equal(palms.length, 16)
  for (const [kind, x, z] of palms) {
    assert.equal(kind, 0)
    assert.equal(onStreet(x, z), false)
  }
  function drive(x, z, _, angle) {
    if (!fitsGarage(x, z, angle, 0) || nearby(x, z, false, 2.25)) return null
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const a = x + (s * Math.cos(angle) * carWidth) / 2 + (t * Math.sin(angle) * carLength) / 2
        const b = z - (s * Math.sin(angle) * carWidth) / 2 + (t * Math.cos(angle) * carLength) / 2
        assert.ok(palms.every(([, u, v]) => Math.hypot(u - a, v - b) > 1.25))
      }
    return floorAt(x, z, 0)
  }
  for (const path of [
    [
      [906, 239.8],
      [896, 239.7],
      [883, 241.2],
      [875, 242.95],
      [866, 242.65],
      [851, 240.9],
      [839, 238.6],
      [829, 236.2],
    ],
    [
      [829, 241],
      [840, 243.1],
      [854, 245.6],
      [867, 247.3],
      [876, 247.8],
      [887, 248.5],
      [905, 248.7],
    ],
    [
      [818, 236.1],
      [821, 238.5],
      [823, 242.5],
      [823.3, 251],
      [824.6, 255],
      [828, 258.5],
      [829, 262.5],
      [829, 272.48],
    ],
  ])
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ mode: 'drive', points }, null, drive), null)
  const bay = nearby(835.67, 272.48, true, 1)
  assert.ok(bay)
  const car = { x: 829, z: 272.48, y: 0, angle: 0 }
  for (let i = 0; i <= 50; i++) {
    const p = parkingPose(car, { ...bay, y: 0 }, Math.PI / 2, i / 50)
    assert.equal(drive(p.x, p.z, 0, p.angle), 0)
    if (i === 50) {
      const exit = walk.exit(p)
      assert.ok(exit)
      const points = [
        [exit.x, exit.z],
        [830, exit.z],
        [830, 261],
        [831, 252.8],
      ]
      assert.equal(trace({ mode: 'walk', points }, walk.floor), null)
    }
  }
})

test('Solar House keeps the approach and shade in view in both orientations and at a distance', () => {
  const { scene, cast } = fixture()
  const lod = scene.getObjectByProperty('isLOD', true)
  const triangles = (group) => group.children.reduce((n, m) => n + m.geometry.index.count / 3, 0)
  assert.ok(triangles(lod.levels[0].object) <= 675)
  assert.ok(triangles(lod.levels[1].object) <= 270)
  for (const [eye, aim, fov, aspect] of [
    [[874.5, 1.72, 234.1], [866, 1.95, 227], 66, 390 / 844],
    [[865.2, 2.5, 241.3], [865.1, 2.02, 223.5], 47, 844 / 390],
    [[842, 1.7, 264.7], [865, 2.35, 224], 43, 844 / 390],
  ]) {
    const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
    camera.position.set(...eye)
    camera.lookAt(...aim)
    camera.updateMatrixWorld()
    lod.update(camera)
    assert.equal(lod.getCurrentLevel(), eye[2] > 250 ? 1 : 0)
    for (const [x, y, z] of [
      [867, 1.76, 227.65],
      [867, 3.76, 230.74],
      [869.8, 3.7, 227.7],
    ]) {
      const p = new Vector3(x, y, z).project(camera)
      assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1)
    }
    const distance = cast([eye[0], eye[2]], eye[1], [aim[0], aim[2]], aim[1])?.distance
    assert.ok(distance > 2)
  }
})

test('The walking camera pulls in under the tilted leaves and both driving views clear the road', () => {
  const { walk, cast } = fixture()
  const [x, z] = site(0, 4.78)
  for (const angle of [-Math.PI / 2, Math.PI / 2, Math.PI]) {
    const d = walk.cameraDistance({ x, z, y: 0.72 }, angle, 8, 5.6)
    assert.ok(d > 0 && d < 2.5, `shade clearance ${d}`)
  }
  // Sweep each lane at a 0.4 m driving step, in chase and overhead.
  for (const sign of [-1, 1]) {
    for (let i = 0; i <= 80; i++) {
      const x = 849 + i * 0.4,
        z = 244.5 + 0.127 * (x - 865) + sign * 2.2
      for (const view of [0, 1]) {
        const zoom = 1.62 - view * 0.39
        const dist = (13 - view * 3.4) * zoom
        const camera = [x - sign * dist, z - sign * 0.127 * dist]
        const hit = cast(camera, (11.55 - view * 8.02) * zoom, [x, z], 1.18)
        assert.ok(!hit || hit.distance > dist)
      }
    }
  }
})
