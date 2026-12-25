import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Matrix4, Raycaster, Vector3 } from 'three'
import { garages } from '../src/garages.js'
import { stalls } from '../src/streets.js'
import { roofStripes } from '../src/roof-stripes.js'
import { walkingMap } from '../src/walking.js'
import { crossings, inCrossing } from '../src/markings.js'
import { mockTextures } from './textures.js'

test('Rooftop paint follows the actual slabs on both inclines and all flat landings', async (t) => {
  mockTextures(t)
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.05)
  const matrix = new Matrix4()
  for (const [number, count, sloped, lift] of [
    [3, 498, 207, 0.03],
    [4, 492, 158, 0.034],
    [6, 614, 186, 0.034],
  ]) {
    const { upper, roofProfile } = await import(`../src/sites/PG${number}-PG${number}/model.js`)
    const g = garages.find((g) => g.number === number)
    const roof = new Group()
    roof.position.set(g.cx, 3.82, g.cz)
    const paint = roofStripes(g, upper(roof, g, 3.82), stalls, roofProfile)
    const slabs = []
    roof.updateMatrixWorld(true)
    roof.traverse((o) => {
      if (o.isMesh && o.scale.y <= 0.5 && o.scale.x > 1 && o.scale.z > 1) slabs.push(o)
    })
    assert.equal(paint.count, count)
    let tilted = 0
    for (let i = 0; i < paint.count; i++) {
      paint.getMatrixAt(i, matrix)
      if (Math.hypot(matrix.elements[1], matrix.elements[9]) > 0.001) tilted++
      // Inspect both edges and the centerline at the tips and midpoint.
      // Include the GPU instance's float32 conversion and the deck offset.
      for (const side of [-0.0525, 0, 0.0525])
        for (const tip of [-2.675, 0, 2.675]) {
          ray.ray.origin.set(side, 0, tip).applyMatrix4(matrix).add(paint.position).add(roof.position)
          const hits = ray.intersectObjects(slabs, false)
          assert.ok(
            hits.some(({ distance }) => Math.abs(distance - lift) < 0.001),
            'Unsupported stripe ' + i + ' on PG' + number + ' near ' + ray.ray.origin.toArray(),
          )
        }
    }
    assert.equal(tilted, sloped)
  }
})

test('Pedestrian crossings span the Panther approach and the road between Tech Station and Red', () => {
  for (const [x, z] of [
    [641.03, 318.34],
    [1182.27, 197.4],
  ]) {
    const crossing = crossings.find((c) => Math.hypot(x - c.x, z - c.z) < 0.01)
    assert.ok(crossing?.bars.length >= 10)
    assert.ok(inCrossing(x, z))
    for (const sign of [-1, 1]) {
      assert.ok(inCrossing(x + sign * 4, z))
      assert.ok(!inCrossing(x, z + sign * 3))
    }
  }
})

test('Tech Station foot camera stays under the canopies, leaving each vehicle approach open', () => {
  const { cameraDistance } = walkingMap()
  const view = (x, z) => cameraDistance({ x, y: 0, z }, 0, 6, 3)
  for (const x of [1056, 1102, 1157]) for (const z of [194.34, 194.85, 195.36]) assert.equal(view(x, z), 0)
  for (const [x, z] of [
    [1046, 155],
    [1163, 173],
  ])
    assert.equal(view(x, z), 0)
  for (const [x, z] of [
    [1046, 127],
    [1163, 147.5],
    [1157, 200],
    [1102, 199],
  ])
    assert.ok(view(x, z) > 0)
})
