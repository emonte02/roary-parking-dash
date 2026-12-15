import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { groundPlans, coreViews } from '../src/core-plans.js'
import { drivable, nearby } from '../src/route.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { walkingMap } from '../src/walking.js'
import edges from '../src/sites/019CN-LHN/edges.json' with { type: 'json' }
import { lakeviewNorth } from '../src/sites/019CN-LHN/model.js'
import { court, LHN, view } from '../src/sites/019CN-LHN/plan.js'

const root = new Group()
const plants = []
lakeviewNorth(root, (...p) => plants.push(p))
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)

function distance(from, direction, max = 42) {
  const ray = new Raycaster(new Vector3(...from), new Vector3(...direction).normalize(), 0, max)
  return ray.intersectObject(root, true)[0]?.distance ?? Infinity
}
function close(value, target, tolerance = 0.03) {
  assert.ok(Math.abs(value - target) < tolerance, `got ${value}, expected ${target}`)
}
function walkBothWays(points) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, walk.floor)
    assert.equal(blocked, null, 'Obstruction at ' + blocked)
  }
}
function paved([x, z]) {
  const y = 1 - distance([x, 1, z], [0, -1, 0])
  assert.ok(y > 0.065 && y < 0.12, 'Check paving at ' + [x, z])
}

test('19CN uses the lower link, high wings, low porch and separate grade solids', () => {
  for (const ring of LHN) assert.ok(groundPlans.LH.includes(ring))
  for (const [x, z, h] of [
    [1097, 770, 19.96],
    [1123, 781, 19.96],
    [1070, 815, 13.68],
    [1095, 804, 13.68],
    [1077, 767, 3.65],
  ])
    close(32 - distance([x, 32, z], [0, -1, 0]), h)
  for (const [x, z] of [
    [1097, 770],
    [1123, 781],
    [1070, 815],
    [1148, 782],
    [1051, 816],
    [1083, 766],
  ])
    assert.equal(walk.floor(x, z), null)
  close(distance([1158, 6, 782], [-1, 0, 0]), 9.65)
  close(distance([1134, 8, 800], [0, 0, -1]), 8.84)
  // The two recessed windows ride 2.2 m ahead of the paired return.
  for (const y of [1.4, 5, 8, 11, 14.7, 17.9]) {
    const depth = (x) => distance([x, y, 800], [0, 0, -1]) - (x - 1123) * 0.0125
    close(depth(1121) - depth(1123), 0.115, 0.02)
    close(depth(1125) - depth(1123), 0.115, 0.02)
    close(depth(1129) - depth(1123), 2.3, 0.11)
  }
})

test('The porch back stays inside its roof and the two upper wings share a seam', () => {
  assert.equal(walk.floor(1082.8, 768.3), null)
  close(32 - distance([1082.8, 32, 768.3], [0, -1, 0]), 3.65)
  assert.equal(walk.floor(1085, 769.2), 0)
  assert.equal(distance([1085, 32, 769.2], [0, -1, 0]), Infinity)
  for (const v of [6.2, 7, 8, 9, 10]) {
    for (const u of [14.59, 14.6, 14.61]) {
      const [x, z] = court(u, v)
      const h = 32 - distance([x, 32, z], [0, -1, 0])
      assert.ok(h >= 13.67 && h < 20.91)
      if (u < 14.6) close(h, 13.705)
      if (u > 14.6) close(h, 20.87)
    }
  }
})

test('Recessed window banks share a continuous shadow from return to return', () => {
  const panels = root.children.filter((o) => o.userData.staticPanels)
  const casters = panels.filter((o) => o.castShadow)
  assert.ok(panels.every((o) => o.receiveShadow))
  const triangles = (meshes) => meshes.reduce((n, o) => n + o.geometry.index.count / 3, 0)
  assert.ok(triangles(casters) < triangles(panels) / 2)
  const ray = new Raycaster(new Vector3(), new Vector3(0, 0, -1), 0, 2)
  for (const y of [1.4, 5, 8, 11, 14.7, 17.9]) {
    for (let i = 0; i < 80; i++) {
      const t = (i + 0.5) / 80
      ray.ray.origin.set(1119 + 8 * t, y, 792.4 - 0.1 * t)
      const hit = ray.intersectObjects(casters)[0]
      assert.ok(hit && hit.distance <= 1.161)
      if (i === 0 || i === 79) assert.ok(hit.distance < 1.07)
    }
  }
})

test('Three open lanes under both rows of court piers lead to closed glass', () => {
  for (const v of [-2, 9.95]) {
    for (const u of [-5.76, -1.92, 1.92, 5.76]) {
      assert.equal(walk.floor(...court(u, v)), null)
      const [x, z] = court(u, v + 1.5)
      close(distance([x, 1.4, z], [-1, 0, -1]), 1.11)
    }
  }
  for (const u of [-3.84, 0, 3.84]) {
    for (const offset of [-0.64, 0, 0.64]) walkBothWays([court(u + offset, -7), court(u + offset, 16)])
    for (const v of [-6, -2, 2, 6, 9.95, 13, 15.5]) {
      const [x, z] = court(u, v)
      paved([x, z])
      if (v >= -2 && v <= 10) close(1 + distance([x, 1, z], [0, 1, 0]), 3.1, 0.49)
    }
  }
  walkBothWays([[1105, 813], court(0, 3.2), court(5.5, 3.2)])
  walkBothWays([court(0, 4), court(-7, 4)])
  for (const u of [6.15, -7.7]) assert.equal(walk.floor(...court(u, 3.2)), null)
  const [x, z] = court(0, 3.2)
  close(distance([x, 1.6, z], [1, 0, -1]), 6.24)
  for (const [kind, x, z] of plants) if (kind < 2) assert.ok(Math.hypot(x - 1097, z - 805) > 12)
})

test('North paving meets the four-metre shared plaza section across its full width', () => {
  const [seam] = edges
  assert.equal(seam.id, 'lakeview-plaza')
  assert.equal(seam.kind, 'sidewalk')
  assert.equal(seam.owner, '019CN-LHN')
  assert.equal(seam.width, 4)
  assert.equal(seam.heading, 135)
  assert.deepEqual(seam.point, [1105, 0, 813])
  const [x, , z] = seam.point
  const a = (seam.heading * Math.PI) / 180
  const s = Math.sin(a),
    c = Math.cos(a)
  for (const offset of [-seam.width / 2, 0, seam.width / 2]) {
    const at = (d) => [x + s * d + c * offset, z - c * d + s * offset]
    walkBothWays([at(-0.5), at(0.5)])
    paved(at(-0.04))
    // The shared grounds continue the walk on the far side of this cut.
    const [u, v] = at(0.04)
    assert.equal(distance([u, 1, v], [0, -1, 0]), Infinity)
  }
})

test('The porch and service aprons reach the common walks and stop at the doors', () => {
  for (const [a, b, c] of [
    [
      [1072, 768],
      [1077.3, 766.5],
      [1080.4, 764.65],
    ],
    [
      [1113, 772],
      [1113, 776.2],
      [1113, 777.6],
    ],
    [
      [1139, 773],
      [1139, 774.3],
      [1139, 775.1],
    ],
    [
      [1049, 816],
      [1049.6, 814.5],
      [1050.5, 814.5],
    ],
    [
      [1068, 826.98],
      [1068, 826.53],
      [1068, 825.7],
    ],
  ]) {
    walkBothWays([a, b])
    paved(a)
    paved(b)
    assert.equal(walk.floor(...c), null)
  }
})

test('Named camera, shared court and both foot cameras clear the arcade ceiling', () => {
  const name = 'Lakeview Hall North',
    car = landingAt(1105, 786, name)
  assert.equal(car.view, view)
  assert.equal(coreViews.LHN, view)
  const p = walk.landing(1105, 786, car, name)
  close(p.x, view[0])
  close(p.z, view[2])
  close(p.angle, (-3 * Math.PI) / 4)
  for (let step = 0; step < 146; step++) walk.move(p, car, 0.19)
  assert.ok(p.x < 1088 && p.z < 796)
  for (const a of [Math.PI / 4, (-3 * Math.PI) / 4]) {
    for (let v = -4; v <= 12; v += 0.5) {
      const [x, z] = court(0, v)
      for (const [d, h] of [
        [8, 5.6],
        [5.65, 2.55],
      ]) {
        const clear = walk.cameraDistance({ x, z, y: 0 }, a, d, h)
        if (h < 3) close(clear, d)
        if (v === 4 && h > 3) assert.ok(clear > 2.15 && clear < 3.2)
        const vec = new Vector3(-d * Math.sin(a), h - 1.3, -d * Math.cos(a))
        assert.ok(distance([x, 1.3, z], vec.toArray()) > (clear * vec.length()) / d)
      }
    }
  }
})

test('East parking aisle, northbound exit and both phone reveal paths stay clear', () => {
  const angle = Math.PI + 0.03,
    s = Math.sin(angle),
    c = Math.cos(angle)
  for (let d = -2; d <= 13; d += 0.2) {
    const x = 1158 + s * d,
      z = 778 + c * d
    for (const k of [-1.1, 0, 1.1]) assert.ok(drivable(x + k * c, z - k * s))
    assert.equal(nearby(x, z, false, 2.25), null)
  }
  const car = { x: 1158, z: 778, angle, y: 0 }
  assert.ok(walk.exit(car))
  // The integration branch also supplies the Lot 5 stalls.
  const bay = nearby(car.x, car.z, true, 12)
  if (bay) assert.ok(walk.exit({ ...bay, y: 0 }))
  for (const v of [0, 0.5, 1])
    for (const zoom of [1.08, 1.62 - 0.39 * v]) {
      const d = (13 - v * 3.4) * zoom
      const drive = new Vector3(car.x - s * d, (11.55 - v * 8.02) * zoom, car.z - c * d)
      let previous = drive
      for (let i = 1; i <= 80; i++) {
        const t = i / 80,
          r = 1.18 * t,
          m = t * t * (3 - 2 * t)
        const cam = drive.clone().lerp(new Vector3(view[0] - 2 * r, view[1] + r, view[2]), m)
        cam.y += revealLift(view, m)
        const delta = cam.clone().sub(previous)
        assert.equal(distance(previous.toArray(), delta.toArray(), delta.length() + 0.18), Infinity)
        previous = cam
      }
    }
})
