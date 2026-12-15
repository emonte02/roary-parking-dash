import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { drivable, lotSpaces, nearby, route } from '../src/route.js'
import { ceramics } from '../src/sites/W01C-W01C/model.js'
import { W01C, view } from '../src/sites/W01C-W01C/plan.js'
import { namedPlaces, point } from '../src/streets.js'
import { landingAt, revealLift } from '../src/teleport.js'
import { carWidth, carLength } from '../src/vehicle.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
const palms = []
ceramics(root, (...tree) => palms.push(tree))
batch(root)
root.updateMatrixWorld(true)
const walk = walkingMap(root)

function hit(from, to) {
  const start = new Vector3(...from)
  const vector = new Vector3(...to).sub(start)
  const far = vector.length()
  return new Raycaster(start, vector.normalize(), 0, far).intersectObject(root, true)[0]?.point
}
const top = (x, z, y = 12) => hit([x, y, z], [x, -0.2, z])?.y
function close(actual, expected, tolerance = 0.04) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' expected near ' + expected)
}
function both(...path) {
  for (const points of [path, path.toReversed()]) {
    assert.equal(trace({ mode: 'walk', points }, walk.floor), null, 'blocked ' + points)
    for (const [, x, z] of palms)
      for (let i = 1; i < points.length; i++) {
        const [a, b] = points[i - 1],
          [u, v] = points[i]
        const t = Math.min(
          1,
          Math.max(0, ((x - a) * (u - a) + (z - b) * (v - b)) / ((u - a) ** 2 + (v - b) ** 2)),
        )
        assert.ok(Math.hypot(x - a - t * (u - a), z - b - t * (v - b)) > 0.59, 'trunk on path at ' + [x, z])
      }
  }
}

test('W01C has a low studio, sloped kiln canopy and single raised lantern', () => {
  assert.equal(groundPlans.W01C, W01C)
  close(top(398, 972), 3.96)
  close(top(413, 967.56), 4.32)
  close(top(418, 984), 3.45)
  close(top(428, 985), 3.41)
  close(top(428, 977.86), 6.11)
  close(top(429.19, 977.86), 5.24)
  // A second eye-level ray above the wire passes through the entire yard.
  assert.equal(hit([387, 2.61, 984], [432, 2.61, 984]), undefined)
  close(hit([433, 1.6, 982.4], [427, 1.6, 982.4]).x, 429)
  for (const [x, z] of [
    [391, 983],
    [429, 982.4],
    [395.45, 987.9],
    [424.5, 987.38],
    [430.6, 970.46],
  ])
    assert.equal(walk.floor(x, z), null, 'solid fence, gate or marker ' + [x, z])
  // Two tilted windows on the tower, a recessed sash and a solid pier on the long side.
  for (const y of [2.9, 4.23]) {
    const east = hit([432, y, 977.94], [426, y, 977.94]).x
    const north = hit([427.98, y, 974], [427.98, y, 978]).z
    close(east, y < 3 ? 429.44 : 429.26)
    close(north, y < 3 ? 976.39 : 976.56)
  }
  close(hit([424.5, 2, 966], [424.5, 2, 969]).z, 967.47)
  close(hit([422.75, 2, 966], [422.75, 2, 969]).z, 967.36)
})

test('Lot 7 and west yard walks reach closed recessed thresholds in both directions', () => {
  assert.equal(palms.filter(([kind, , z]) => kind === 0 && z < 967).length, 5)
  both(
    [375.65, 991.2],
    [375.65, 963.5],
    [388.8, 963.5],
    [406.55, 963.35],
    [427.6, 963.25],
    [428.15, 969],
    [428.15, 976.12],
  )
  both([406.55, 963.35], [406.55, 967.18])
  both([388.8, 963.5], [388.8, 969.22], [389.94, 969.22], [388.8, 969.22], [388.8, 972.5], [389.94, 972.5])
  both([395.45, 988.51], [395.45, 991.4], [424.5, 991.4], [424.5, 988.02])
  for (const x of [427.57, 428.15, 428.68]) {
    both([437.4, 963.2], [432.2, 966.72], [x, 969.35], [x, 976])
    close(top(x, 975, 2), 0.063, 0.005)
    close(hit([x, 1.6, 971], [x, 1.6, 979]).z, 976.71)
  }
  close(hit([427.1, 1.6, 971], [427.1, 1.6, 979]).z, 976.51)
  close(hit([406.55, 1.6, 965], [406.55, 1.6, 970]).z, 967.83)
  for (const z of [969.25, 972.5]) close(hit([388, 1.6, z], [392, 1.6, z]).x, 390.6, 0.07)
  for (const [x, z] of [
    [428.15, 976.5],
    [427.11, 976.4],
    [390.47, 969.24],
    [390.5, 972.51],
    [406.55, 967.74],
    [421, 967.36],
  ])
    assert.equal(walk.floor(x, z), null, 'closed wall or door ' + [x, z])
})

test('Leaving the kiln gates keeps both walking cameras clear of the roof edge', () => {
  // From the service lane the high camera can clear the fence but hit
  // the open truss. Trace the actual eye ray up to the game camera limit.
  for (const [length, height] of [
    [8, 5.6],
    [5.65, 2.55],
  ]) {
    for (let z = 988.6; z < 996; z += 0.1) {
      const p = { x: 410, y: 0, z }
      assert.equal(walk.floor(p.x, z), 0)
      const distance = walk.cameraDistance(p, 0, length, height)
      if (distance <= 2.15) continue
      const y = 1.3 + ((height - 1.3) * distance) / length
      assert.equal(hit([p.x, 1.3, z], [p.x, y, z - distance]), undefined, 'camera blocked at ' + z)
    }
  }
})

test('Ceramics reveal frames the entrance on phone and lands at a clear crossing', () => {
  const [, name, u, v] = namedPlaces.find(([code]) => code === 'W01C')
  const pin = point([u, v])
  const car = landingAt(...pin, name)
  assert.equal(view, coreViews.W01C)
  assert.equal(car.view, view)
  assert.ok(walk.exit(car))
  const start = walk.landing(...pin, car, name)
  close(start.x, 437.4)
  close(start.z, 963.2)
  // A player holding forward from the named stop also clears the verge.
  const length = (976 - start.z) / Math.cos(start.angle)
  both([start.x, start.z], [start.x + length * Math.sin(start.angle), 976])
  for (const [distance, height] of [
    [5.65, 2.55],
    [8, 5.6],
  ])
    assert.ok(walk.cameraDistance(start, start.angle, distance, height) >= 4)
  for (const aspect of [390 / 844, 844 / 390]) {
    for (const t of [0, 1.18, 2.8]) {
      const fov = 52 + (t ? Math.max(0, Math.min(43, (1.1 - aspect) * 65)) : 0)
      const camera = new PerspectiveCamera(fov, aspect, 0.18, 420)
      camera.position.set(view[0] - 2 * t, view[1] + t, view[2])
      camera.lookAt(...view.slice(3))
      camera.updateMatrixWorld()
      for (const xyz of [
        [428.15, 1.32, 976.44],
        [428, 6.11, 977.86],
      ]) {
        const q = new Vector3(...xyz).project(camera)
        assert.ok(Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)) < 1)
        assert.equal(hit(camera.position.toArray(), xyz), undefined)
      }
    }
  }
  for (const [distance, height] of [
    [21.06, 18.71],
    [11.81, 4.34],
    [14.04, 12.47],
    [10.37, 3.81],
  ]) {
    const eye = new Vector3(
      car.x - Math.sin(car.angle) * distance,
      height,
      car.z - Math.cos(car.angle) * distance,
    )
    assert.equal(hit(eye.toArray(), [car.x, 1, car.z]), undefined)
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        m = t * t * (3 - 2 * t)
      const a = eye.clone().lerp(new Vector3(view[0] - 2.36 * t, view[1] + 1.18 * t, view[2]), m)
      a.y += revealLift(view, m)
      assert.equal(hit(a.toArray(), [a.x, a.y + 5, a.z]), undefined)
    }
  }
})

test('The full car clears the north bend and can park and exit in Lot 7', () => {
  function sweep(points) {
    const path = route(points)
    for (let i = 0; i <= path.length; i += 0.16) {
      const { x, z, angle } = path.sample(i)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      assert.equal(nearby(x, z, false, 2.25), null)
      for (const dx of [-carWidth / 2, carWidth / 2])
        for (const dz of [-carLength / 2, 0, carLength / 2])
          assert.ok(drivable(x + dx * c + dz * s, z - dx * s + dz * c), 'off street ' + [x, z])
    }
  }
  sweep([
    [409, 959.8],
    [424, 959.8],
    [427.8, 960.1],
    [430.8, 961.35],
    [433, 963.45],
    [434.8, 966.4],
    [435.15, 971],
    [435.6, 985],
  ])
  const bay = lotSpaces.find((p) => p.open && !p.use && p.x > 444 && p.x < 455 && p.z > 968 && p.z < 970)
  assert.ok(bay)
  sweep([
    [436, 974.5],
    [bay.x, 974.5],
  ])
  sweep([
    [bay.x, 974.5],
    [bay.x, bay.z],
  ])
  assert.equal(nearby(bay.x, bay.z, true, 0.4), bay)
  const passenger = walk.exit(bay)
  assert.ok(passenger)
  both([passenger.x, passenger.z], [passenger.x, 964.1], [437.4, 963.2])
})
