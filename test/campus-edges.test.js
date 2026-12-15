import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { lotSpaces } from '../src/route.js'
import { onStreet } from '../src/streets.js'
import { gazeboTen } from '../src/sites/GZ10-GZ10/model.js'
import { gazeboEleven } from '../src/sites/GZ11-GZ11/model.js'
import { walkingMap } from '../src/walking.js'

test('The four boat groups and the Empowerment Center ramp stay outside the parking grid', () => {
  for (const [x, z, u, v] of [
    [251.8, 574.5, 264.5, 581],
    [255.4, 585, 263, 590.5],
    [252.5, 609, 255.5, 616],
    [257, 605, 264.5, 614],
    [1486.35, 182, 1495, 203.3],
  ]) {
    assert.ok(!lotSpaces.some((b) => b.x >= x && b.x <= u && b.z >= z && b.z <= v))
    // Half-metre raster. Probe cells inside the surveyed edges.
    for (let a = x + 0.35; a < u - 0.3; a += 0.5)
      for (let b = z + 0.35; b < v - 0.3; b += 0.5) assert.equal(onStreet(a, b), false, 'drive at ' + [a, b])
  }
  const bay = lotSpaces.find((b) => b.x === 1497.54 && b.z === 202.9)
  assert.ok(bay?.open && !bay.use)
  for (const [x, z] of [
    [1497.4, 183],
    [1497.4, 195],
    [256, 595.5],
    [264.8, 586],
  ])
    assert.ok(onStreet(x, z))
})

test('Both Panther Garage picnic roofs share a draw and preserve the separate pad and roof hits', () => {
  const joined = new Group(),
    separate = new Group()
  gazeboTen(joined, gazeboEleven(joined, { join: true }))
  gazeboTen(separate)
  gazeboEleven(separate)
  for (const scene of [joined, separate]) scene.updateMatrixWorld(true)
  const roof = joined.children.find((o) => o.isMesh)
  const independent = []
  separate.traverse((o) => {
    if (o.geometry?.attributes.shelterPoint) independent.push(o)
  })
  assert.equal(independent.length, 2)
  assert.equal(
    roof.userData.barriers.length,
    independent.reduce((n, m) => n + m.userData.barriers.length, 0),
  )
  const walk = walkingMap(joined)
  const original = roof.geometry.index
  const cast = new Raycaster()
  for (const [x, z, y] of [
    [507.36, 333.25, 3.54],
    [507.18, 355.15, 3.5],
  ]) {
    assert.equal(walk.floor(x, z, 0), 0)
    const camera = new PerspectiveCamera(50, 390 / 844, 0.1, 80)
    camera.position.set(x, 10, z + 2)
    camera.lookAt(x, 0, z)
    camera.updateMatrixWorld()
    roof.onBeforeRender(null, null, camera)
    assert.ok(roof.geometry.drawRange.count < original.count)
    for (const u of [-2, -1, 0, 1, 2])
      for (const v of [-3, 0, 3]) {
        cast.set(new Vector3(x + u, 9, z + v), new Vector3(0, -1, 0))
        const top = cast.intersectObject(roof)[0]?.point.y
        assert.ok(Math.abs(top - cast.intersectObjects(independent)[0]?.point.y) < 0.001)
        if (!u && !v) assert.ok(Math.abs(top - y) < 0.001)
      }
    roof.onAfterRender()
    assert.equal(roof.geometry.index, original)
    assert.equal(roof.geometry.drawRange.count, Infinity)
  }
})
