import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Raycaster, Vector3, Texture, TextureLoader } from 'three'
import { batch } from '../src/art.js'
import { arcEdge, ryderWalk, postWidth, postOffset } from '../src/sites/CW8-CW8/plan.js'
import edges from '../src/sites/CW8-CW8/edges.json' with { type: 'json' }
import { walkingMap } from '../src/walking.js'
import { trace } from '../scripts/sites/checks.mjs'
test('CW8 is tangent to the MANGO arcade and curves into Ryder', () => {
  for (const [j, k] of [
    [0, 0],
    [1, -1],
  ]) {
    const edge = edges[j],
      [x, z] = ryderWalk.at(k)
    assert.ok(Math.hypot(x - edge.point[0], z - edge.point[2]) < 0.01)
    assert.equal(edge.width, 2 * postOffset - postWidth)
    const [u, v] = arcEdge(1).at(k)
    const heading = (Math.atan2(v - z, u - x) * 180) / Math.PI
    assert.ok(Math.abs((j ? heading : heading + 180) - edge.heading) < 0.01)
  }
  for (let j = 1; j < ryderWalk.length; j++) {
    const [x, z] = ryderWalk[j - 1],
      [u, v] = ryderWalk[j]
    assert.ok(u > x && v <= z && z - v < 0.93)
  }
})
test('Both shoulders stay covered and walkable through the bend', async (t) => {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const { curvingWalk } = await import('../src/sites/CW8-CW8/model.js')
  const root = new Group()
  curvingWalk(root)
  batch(root)
  root.updateMatrixWorld(true)
  const map = walkingMap(root, new Group())
  for (const offset of [-0.93, 0, 0.93]) {
    const path = arcEdge(offset)
    for (const points of [path, path.toReversed()])
      assert.equal(trace({ points, mode: 'walk' }, map.floor), null)
    for (const [x, z] of path.slice(1, -1)) {
      const hits = new Raycaster(new Vector3(x, 1, z), new Vector3(0, 1, 0)).intersectObject(root)
      assert.ok(hits[0].point.y >= 3.7 && hits[0].point.y < 4)
    }
  }
})
