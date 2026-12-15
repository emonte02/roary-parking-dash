import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { trace } from '../scripts/sites/checks.mjs'
import { batch } from '../src/art.js'
import { coreViews, groundPlans } from '../src/core-plans.js'
import { fitsGarage, floorAt, garageBays, garages, openGarageBay } from '../src/garages.js'
import { nearby } from '../src/route.js'
import { walkingMap } from '../src/walking.js'
import { streetBridge } from '../src/sites/074-74/model.js'
import { at, bank, bridgeDriveHeight, bridgePlan, enclosure, stair, yaw } from '../src/sites/074-74/plan.js'

const root = new Group()
streetBridge(root)
batch(root)
root.updateMatrixWorld(true)
const [lod] = root.children
const [near, far] = lod.children
const walk = walkingMap(root)

function elevation([x, z], expected, up = false) {
  const ray = new Raycaster(new Vector3(x, up ? 0 : 50, z), new Vector3(0, up ? 1 : -1, 0))
  const actual = ray.intersectObject(near)[0]?.point.y
  assert.ok(Math.abs(actual - expected) < 0.04, `[${x}, ${z}] expected ${expected}, hit ${actual}`)
}

test('SW 8th span, two inclined cores, opposite landings and curved FIU approach', () => {
  elevation([1273.9, 7.9], 31.11)
  elevation([1286.2, 7.55], 31.09)
  elevation([1276.7, 82.2], 13.1)
  elevation([1287.7, -10], 13.1)
  elevation([1278, -14], 7.99)
  elevation([1262, -12], 1.42)
  elevation([1277.3, 75.6], 7.99)
  elevation([1288, 81.55], 4.09)
  elevation([1298.2, 88.31], 0.18)
  elevation([1282.25, 43], 8)
  elevation([1280.9, 45], 12.19)
  elevation([1284.43, 54], 9.11)
  for (const side of [-1, 1]) elevation(at(2.36 * side, 26), 5.65, true)
  elevation(at(0, 26), 7.59, true)
})

test('Only the feet, pier, lift and low flight touch campus grade. The works remain closed', () => {
  assert.equal(coreViews['74'], undefined)
  assert.equal(groundPlans['74'], bridgePlan)
  assert.equal(bridgePlan.length, 5)
  for (const ring of bridgePlan) {
    let twiceArea = 0
    for (const [i, [x, z]] of ring.entries()) {
      const [a, b] = ring.at(i - 1)
      twiceArea += a * z - b * x
      assert.ok(x > 1270 && x < 1305 && z > 0 && z < 96)
    }
    assert.ok(Math.abs(twiceArea) > 20)
  }
  for (const pt of [[1275.65, 15.3], [1284.8, 15.1], [1281.5, 71.4], [1276.7, 82.2], stair(0.74)]) {
    assert.equal(walk.floor(...pt), null)
  }
  for (const fence of [enclosure, bank]) {
    for (const [i, [x, z]] of fence.entries()) {
      const [a, b] = fence.at(i - 1)
      for (const t of [0, 0.25, 0.5, 0.75]) assert.equal(walk.floor(x + t * (a - x), z + t * (b - z)), null)
    }
  }
  assert.equal(walk.floor(1270.8, 82.2), 0)
  assert.equal(walk.floor(1303.4, 91.4), 0)
})

test('Both walks, five lane tracks, garage turns and parking remain usable', () => {
  const drive = (x, z, y, a) =>
    floorAt(x, z, y) === 0 && fitsGarage(x, z, a, 0) && !nearby(x, z, false, 2.25) ? 0 : null
  function both(mode, route) {
    for (const points of [route, route.toReversed()]) {
      assert.equal(trace({ mode, points }, walk.floor, drive), null)
    }
  }
  both('walk', [
    [1250, 21.45],
    [1280, 20.75],
    [1299, 20.33],
  ])
  both('walk', [
    [1232, 62.5],
    [1281, 61.5],
    [1300, 61.12],
  ])
  both('walk', [
    [1299, 116],
    [1302, 108],
    [1306, 99],
    [1306, 92.7],
    [1303.4, 91.4],
  ])
  for (const z of [28, 31, 47, 51, 54]) {
    const track = [1220, 1335].map((x) => [x, z - (x - 1281) * 0.022])
    both('drive', track)
    both('walk', track)
  }
  both('drive', [
    [1261, 51.5],
    [1305, 50.5],
    [1312, 52],
    [1316.5, 56],
    [1317.5, 66],
    [1319.5, 104],
    [1318, 111],
    [1314, 115],
    [1307, 116],
    [1285, 116],
  ])
  both('drive', [
    [1329, 69],
    [1330, 106],
    [1332, 112],
    [1338, 116],
    [1365, 116],
  ])
  for (const number of [4, 5]) {
    const g = garages.find((g) => g.number === number)
    const bay = garageBays(g).find((b) => b.open && !b.target)
    assert.equal(openGarageBay(g, { x: bay.aimX, z: bay.aimZ, y: g.y }), bay)
  }
})

test('The full driving camera boom clears the steel in either direction and both phone orientations', () => {
  const ray = new Raycaster()
  let uncorrected = 0
  for (const dir of [-1, 1]) {
    const a = (dir * Math.PI) / 2 + yaw
    for (const portrait of [true, false])
      for (const v of [0, 0.25, 0.5, 0.75, 1]) {
        const zoom = portrait ? 1.62 - v * 0.39 : 1.08
        const distance = (13 - v * 3.4) * zoom,
          normal = (11.55 - v * 8.02) * zoom
        let prev = normal
        for (let i = -110; i <= 160; i++) {
          const x = 1281 + dir * i * 0.4,
            z = (dir > 0 ? 51 : 28) - (x - 1281) * 0.022
          const eye = bridgeDriveHeight(x, z, a, distance, normal)
          assert.ok(Math.abs(prev - eye) < 0.3)
          if (v === 1 || i === 160) assert.ok(Math.abs(eye - normal) < 1e-6)
          prev = eye
          if (i % 4 || i < -16 || i > 76) continue
          function clipped(h) {
            ray.ray.origin.set(x - distance * Math.sin(a), h, z - distance * Math.cos(a))
            const target = ray.ray.direction.set(x, 1.3, z).sub(ray.ray.origin)
            ray.far = target.length()
            target.normalize()
            return ray.intersectObject(near).length > 0
          }
          if (clipped(normal)) uncorrected++
          assert.ok(!clipped(eye), `obstruction at ${x}, ${z} blend ${v}`)
        }
      }
  }
  assert.ok(uncorrected > 0)
  assert.equal(bridgeDriveHeight(1281, 135, 0, 20, 17), 17)
})

test('The clinic sees a single low-cost silhouette while collisions stay active', () => {
  const camera = new PerspectiveCamera(53, 390 / 844)
  function view(x, y, z) {
    camera.position.set(x, y, z)
    camera.updateMatrixWorld()
    const meshes = []
    root.traverseVisible((obj) => {
      if (obj.isLOD) obj.update(camera)
      if (obj.isMesh) meshes.push(obj)
    })
    return meshes
  }
  const distant = view(1454, 1.75, 80.5)
  assert.equal(distant.length, 1)
  assert.equal(distant[0].parent, far)
  assert.ok(distant[0].geometry.index.count / 3 <= 110)
  assert.equal(walkingMap(root).floor(1272, 75), null)
  const close = view(1303, 1.75, 91.4)
  assert.ok(near.visible && !far.visible)
  assert.ok(close.length <= 5 && close.some((o) => o.isInstancedMesh))
  const across = view(1265, 4, -3)
  const middle = view(1280, 4, 51)
  assert.equal(close.length, middle.length + 1)
  assert.equal(across.length, middle.length + 1)
  assert.equal(close.filter((o) => across.includes(o)).length, middle.length)
})
