import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Matrix4, OrthographicCamera, Scene, Sphere, Vector3 } from 'three'
import { batch, box, group } from '../src/art.js'
import { fixedBatches } from '../src/render-bounds.js'

test('render bounds keep every transformed facade corner without including empty land', () => {
  const root = new Group()
  const row = group(root, 55, 0, 55)
  row.rotation.y = Math.PI / 6
  for (const [x, z] of [
    [-36, 0],
    [36, 0],
    [0, -36],
    [0, 36],
  ]) {
    box(row, 0xffffff, x, 5, z, 9, 10, 3).rotation.y = 0.3
  }
  batch(root)
  const instanced = root.children.find((item) => item.isInstancedMesh)
  assert.equal(instanced.count, 4)
  const { boundingBox, boundingSphere, geometry } = instanced
  assert.ok(boundingSphere.radius < boundingBox.getBoundingSphere(new Sphere()).radius)
  const transform = new Matrix4()
  const corner = new Vector3()
  for (let i = 0; i < instanced.count; i++) {
    instanced.getMatrixAt(i, transform)
    for (let j = 0; j < geometry.attributes.position.count; j++) {
      corner.fromBufferAttribute(geometry.attributes.position, j).applyMatrix4(transform)
      assert.ok(boundingSphere.distanceToPoint(corner) < 1e-6)
    }
  }
})

test('Static rows cull outside the view but still cast into it and respect cutaways', () => {
  const scene = new Scene()
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 100)
  camera.position.set(0, 0, 30)
  camera.updateMatrixWorld()
  const row = group(scene, -7, 0, 0)
  for (const z of [8, 24]) box(row, 0xffffff, 0, 2, z, 1, 4, 1)
  batch(row)
  const mesh = row.children[0]
  scene.updateMatrixWorld(true)
  fixedBatches(scene)
  const check = (during, after) => {
    scene.onBeforeRender(null, scene, camera)
    assert.equal(mesh.visible, during)
    scene.onAfterRender()
    assert.equal(mesh.visible, after)
  }
  check(false, true)
  mesh.castShadow = true
  check(true, true)
  mesh.visible = false
  check(false, false)
  camera.position.x = -7
  camera.updateMatrixWorld()
  mesh.visible = true
  mesh.castShadow = false
  check(true, true)
})
