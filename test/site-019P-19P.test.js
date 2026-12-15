import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, ShapeUtils, Vector2, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { water } from '../src/court-site.js'
import { pantherPool } from '../src/sites/019P-19P/model.js'
import { apron, fence, gate, join, poolPlan, poolWater } from '../src/sites/019P-19P/plan.js'
import { namedPlaces, onStreet } from '../src/streets.js'
import { walkingMap } from '../src/walking.js'

const root = new Group()
const palms = []
pantherPool(root, (type, x, z) => {
  if (!type) palms.push([x, z])
})
batch(root)
root.updateMatrixWorld(true)

// Exercise the integration contract before the shared water cut lands. Restore
// the collection immediately after the walking index has consumed the rings.
function withBasin() {
  const old = water.findIndex(([ring]) => ring.every(([x, z]) => x > 928 && x < 949 && z > 761 && z < 787))
  const index = old < 0 ? water.length : old
  const saved = water.splice(index, 1, [poolWater])
  try {
    return walkingMap(root)
  } finally {
    water.splice(index, 1, ...saved)
  }
}
const walk = withBasin()
const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, a + ' vs ' + b)
const down = ([x, z], y = 8) =>
  new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0)).intersectObject(root, true)[0]?.point.y

function both(points) {
  for (const path of [points, points.toReversed()]) {
    const blocked = trace({ mode: 'walk', points: path }, walk.floor)
    assert.equal(blocked, null, 'Blocked at ' + blocked)
  }
}

test('19P maps only the two wings and leaves the check-in route open', () => {
  assert.equal(groundPlans['19P'], poolPlan)
  assert.equal(poolPlan.length, 2)
  assert.equal(coreViews['19P'], undefined)
  assert.ok(!namedPlaces.some(([code]) => code === '19P'))
  for (const wing of poolPlan) {
    for (const [x, z] of wing) {
      assert.equal(walk.floor(x, z), null)
      assert.equal(onStreet(x, z), false)
    }
  }
  near(down([952, 783]), 3.39)
  near(down([940.3, 798]), 3.39)
  near(down(gate(0, 0)), 5.79)
  near(down(gate(0, -2.7), 3), 2.48)
  for (let i = -3; i <= 3; i++) {
    const u = i * 2.32
    const v = 16.5 - Math.sqrt(16.5 ** 2 - u ** 2) - 0.76
    // One roof over the entry, three open bays to each side.
    const top = down(gate(u, v), 4.5)
    if (!i) near(top, 3.35)
    else assert.ok((top ?? 0) < 1)
  }
  for (const u of [-0.5, 0, 0.5]) both([gate(u, 6), gate(u, -9)])
  for (const u of [-2, 2]) assert.equal(walk.floor(...gate(u, -3.65)), null)
  assert.equal(walk.floor(...gate(-3.45, -3.8)), 0)
})

test('19P joins the hub on a diagonal and blocks all screened edges', () => {
  near(join.point[0], (apron[1][0] + apron[2][0]) / 2)
  near(join.point[1], (apron[1][1] + apron[2][1]) / 2)
  const [dx, dz] = apron[2].map((v, i) => v - apron[1][i])
  near(Math.hypot(dx, dz), join.width)
  near((Math.atan2(-dz, -dx) * 180) / Math.PI, join.heading)
  both([[960, 760], [960, 799], [958, 804.3], join.point, gate(0, 0), gate(0, -10)])
  both([[905, 805], [945, 805], [953, 801], join.point])
  for (let i = 1; i < fence.length; i++) {
    const [x, z] = fence[i - 1],
      [u, v] = fence[i]
    for (let j = 0; j <= 8; j++) assert.equal(walk.floor(x + ((u - x) * j) / 8, z + ((v - z) * j) / 8), null)
  }
  assert.equal(palms.length, 12)
})

test('the swimming basin includes the steps and excludes the deck circuit', () => {
  const area = ShapeUtils.area(poolWater.map(([x, z]) => new Vector2(x, z)))
  near(area, 217.6, 7.4)
  near(Math.min(...poolWater.map((p) => p[1])), 762.4, 0.32)
  const surface = root.children.find((o) => o.userData.ground)
  assert.ok(surface)
  const pos = surface.geometry.attributes.position
  assert.equal(pos.count, poolWater.length)
  poolWater.forEach(([x, z], i) => {
    near(pos.getX(i), x)
    near(pos.getZ(i), z)
    assert.equal(walk.floor(x, z), null)
  })
  for (const [x, z] of [
    [938, 771],
    [936, 784],
    [930.9, 770.4],
    [946.5, 773],
  ]) {
    assert.equal(walk.floor(x, z), null)
    const landing = walk.landing(x, z)
    assert.ok(landing && walk.floor(landing.x, landing.z) === 0)
  }
  near(down([938, 771], 1), 0.038)
  assert.equal(walk.floor(927.6, 789.7), null)
  both([
    [940.1, 785.4],
    [942.9, 782.6],
    [941.6, 779.4],
    [946.3, 776.4],
    [949, 775],
    [944, 761.4],
    [937, 764],
    [928.95, 769.9],
    [930.25, 772.15],
    [932.68, 775.03],
    [928.4, 779.8],
    [935.8, 787.5],
    [940.1, 785.4],
  ])
})

test('both walking cameras clear the gate lintels on entry and exit', () => {
  for (const [reach, height] of [
    [8, 5.6],
    [5.65, 2.55],
  ]) {
    for (const dir of [1, -1]) {
      for (let v = -7; v <= 3; v += 0.1) {
        const [x, z] = gate(0, v)
        const distance = walk.cameraDistance(
          { x, y: 0, z },
          dir > 0 ? -0.75 * Math.PI : 0.25 * Math.PI,
          reach,
          height,
        )
        if (distance <= 2.15) continue // First person under the canopy.
        const [u, w] = gate(0, v + distance * dir)
        const eye = new Vector3(u, 1.3 + ((height - 1.3) * distance) / reach, w)
        const head = new Vector3(x, 2.11, z).sub(eye)
        const ray = new Raycaster(eye, head.clone().normalize(), 0, head.length())
        assert.equal(ray.intersectObject(root, true).length, 0, 'Camera clipped at ' + v)
      }
    }
  }
})

test('pool furniture drops out at distance, with one water draw and two indexed batches', () => {
  let triangles = 0,
    count = 0
  root.traverse((o) => {
    if (!o.isMesh) return
    count++
    triangles += o.geometry.index.count / 3
    o.geometry.computeBoundingBox()
    const { min, max } = o.geometry.boundingBox
    assert.ok(min.x >= 920 && min.z >= 756.5 && max.x <= 957.2 && max.z <= 803.2)
  })
  assert.ok(count <= 3 && triangles <= 3800)
  const lod = root.children.find((o) => o.isLOD)
  assert.equal(lod.getObjectForDistance(90).children.length, 0)
  assert.ok(lod.getObjectForDistance(20).isMesh)
})
