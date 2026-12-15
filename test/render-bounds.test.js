import test from 'node:test'
import assert from 'node:assert/strict'
import {
  Group,
  BatchedMesh,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  DoubleSide,
  FrontSide,
  PlaneGeometry,
  Scene,
  Sphere,
  Vector3,
} from 'three'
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

test('A second camera sees the full row after a narrow first frame, with matching colors and collision data', () => {
  const scene = new Scene()
  const camera = new OrthographicCamera(-6, 6, 6, -6, 0.1, 100)
  // Interleave the groups, like opposite rows in a garage.
  for (let i = 0; i < 40; i++) box(scene, i % 2 ? 0xff0000 : 0x0000ff, i % 2 ? 75 : 8, 1, i * 0.2, 1, 2, 1)
  batch(scene)
  const row = scene.children.find((o) => o.isInstancedMesh)
  row.boundingSphere = null
  scene.updateMatrixWorld(true)
  const original = row.instanceMatrix.array
  const colors = row.instanceColor.array
  fixedBatches(scene)
  const matrix = new Matrix4()
  function show(x, n) {
    camera.position.set(x, 1, 30)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(row.visible, n > 0)
    if (n) {
      assert.equal(row.count, n)
      for (let i = 0; i < n; i++) {
        const side = n === 40 ? i % 2 : Number(x === 75)
        row.getMatrixAt(i, matrix)
        assert.equal(matrix.elements[12], side ? 75 : 8)
        assert.equal(row.instanceColor.getX(i), side)
        assert.equal(row.instanceColor.getZ(i), 1 - side)
        assert.ok(row.boundingSphere.containsPoint(new Vector3().setFromMatrixPosition(matrix)))
      }
    }
    scene.onAfterRender()
    assert.equal(row.count, 40)
    assert.equal(row.instanceMatrix.array, original)
    assert.equal(row.instanceColor.array, colors)
    assert.equal(row.visible, true)
  }
  show(8, 20)
  const version = row.instanceMatrix.version
  show(8, 20)
  assert.equal(row.instanceMatrix.version, version)
  show(42, 0)
  show(75, 20)
  show(8, 20)
  camera.zoom = 0.1
  camera.updateProjectionMatrix()
  show(42, 40)
})

test('A side view keeps the edge of a pivoting crown and restores the complete planting row', () => {
  const scene = new Scene()
  const garden = group(scene)
  garden.userData.garden = true
  const row = new InstancedMesh(new PlaneGeometry(), new MeshBasicMaterial({ transparent: true }), 4)
  row.userData.billboard = true
  garden.add(row)
  for (const [i, z] of [5, 17, 23, 40].entries())
    row.setMatrixAt(i, new Matrix4().makeScale(10, 8, 1).setPosition(0, 4, z))
  scene.updateMatrixWorld(true)
  fixedBatches(scene)
  const camera = new OrthographicCamera(-1, 1, 5, -5, 0.1, 50)
  const original = row.instanceMatrix.array
  for (const [offset, expected] of [
    [0, 5],
    [12, 17],
    [45, 40],
  ]) {
    camera.position.set(20, 4, offset)
    camera.lookAt(0, 4, offset)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(row.visible, true)
    assert.equal(row.count, 1)
    assert.equal(row.instanceMatrix.array[14], expected)
    scene.onAfterRender()
    assert.equal(row.count, 4)
    assert.equal(row.instanceMatrix.array, original)
  }
})

test('Opaque instancing keeps six complete faces for shadows, contacts and survey rays', () => {
  const p = new Group()
  const main = new MeshBasicMaterial()
  const front = new MeshBasicMaterial()
  box(p, 0xffffff, 26, 3, 55, 1, 6, 8).rotation.y = 0.54
  box(p, 0xffffff, 35, 3, 55, 1, 6, 8).rotation.x = -0.11
  batch(p, main, front)
  const draw = p.children.find((obj) => obj.isInstancedMesh)
  assert.equal(draw.material, front)
  draw.onBeforeRender()
  const geo = draw.geometry
  assert.equal(geo.drawRange.count, 18)
  const normal = new Vector3()
  const axes = []
  for (let i = 0; i < 36; i += 6) {
    const index = geo.index.getX(i)
    axes.push(normal.fromBufferAttribute(geo.attributes.normal, index).toArray())
  }
  assert.deepEqual(axes, [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, -1, 0],
    [0, 0, -1],
  ])
  draw.onAfterRender()
  assert.equal(geo.drawRange.count, 36)
  assert.equal(geo.type, 'BoxGeometry')
})

test('Roof and grille patterns stay with the correct panels when the visible subset changes', () => {
  const scene = new Scene()
  const camera = new OrthographicCamera(-3, 3, 4, -4, 0.1, 70)
  const geometry = new PlaneGeometry()
  const pattern = new InstancedBufferAttribute(new Float32Array([13, 0.3, -5, 6, 17, 0.3, 0, 0]), 2)
  geometry.setAttribute('pattern', pattern)
  const panels = new InstancedMesh(geometry, new MeshBasicMaterial(), 4)
  for (const [i, x] of [0, 12, 0, 12].entries()) panels.setMatrixAt(i, new Matrix4().makeTranslation(x, i, 0))
  scene.add(panels)
  scene.updateMatrixWorld(true)
  const original = pattern.array
  fixedBatches(scene)
  for (const [x, expected] of [
    [0, [13, 17]],
    [12, [-5, 0]],
    [0, [13, 17]],
  ]) {
    camera.position.set(x, 1, 10)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(panels.count, 2)
    assert.deepEqual([pattern.getX(0), pattern.getX(1)], expected)
    scene.onAfterRender()
    assert.equal(pattern.array, original)
    assert.equal(panels.count, 4)
  }
})

test('One stand can cull faces outside either end without losing a long railing or its shadow', () => {
  const scene = new Scene()
  const geo = new BufferGeometry()
  const positions = []
  for (const x of [-20, 0, 20]) positions.push(x - 1, -1, 0, x + 1, -1, 0, x, 1, 0)
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 6, 4]
  geo.setIndex(order)
  const original = geo.index.array
  const stand = new Mesh(geo, new MeshBasicMaterial())
  stand.position.x = 7
  stand.userData.staticPanels = true
  scene.add(stand)
  scene.updateMatrixWorld(true)
  fixedBatches(scene)
  const check = (x, half, expected) => {
    const camera = new OrthographicCamera(-half, half, 4, -4, 0.1, 100)
    camera.position.set(x, 0, 20)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(stand.visible, expected.length > 0)
    if (stand.visible) {
      assert.ok(geo.index.array instanceof Uint16Array)
      assert.deepEqual(Array.from(geo.index.array.slice(0, geo.drawRange.count)), expected)
    }
    scene.onAfterRender()
    assert.ok(stand.visible)
    assert.equal(geo.index.array, original)
    assert.equal(geo.drawRange.count, Infinity)
    assert.deepEqual(Array.from(original), order)
  }
  check(7, 2, [3, 4, 5, 0, 6, 4])
  check(7, 2, [3, 4, 5, 0, 6, 4])
  check(27, 2, [6, 7, 8, 0, 6, 4])
  check(-55, 3, [])
  check(7, 30, order)
  check(-13, 2, [0, 1, 2, 0, 6, 4])
  check(29, 0.5, [])
  stand.castShadow = true
  check(29, 0.5, [6, 7, 8])
})

test('Camera changes select thin ground strips without changing their survey or hidden state', () => {
  const scene = new Scene()
  const road = new BatchedMesh(3, 4, 6, new MeshBasicMaterial())
  road.sortObjects = false
  road.userData.ground = true
  road.position.x = 100
  const lane = road.addGeometry(new PlaneGeometry(2, 80))
  for (const x of [0, 12, 24]) {
    const id = road.addInstance(lane)
    road.setMatrixAt(id, new Matrix4().makeTranslation(x, 0, 0))
  }
  road.setVisibleAt(2, false)
  scene.add(road)
  scene.updateMatrixWorld(true)
  fixedBatches(scene)
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 60)
  const visibility = () => [0, 1, 2].map((i) => road.getVisibleAt(i))
  for (const x of [100, 124, 112, 100]) {
    camera.position.set(x, 0, 20)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(road.visible, x !== 124)
    assert.deepEqual(visibility(), [x === 100, x === 112, false])
    scene.onAfterRender()
    assert.equal(road.perObjectFrustumCulled, true)
    assert.equal(road.visible, true)
    assert.deepEqual(visibility(), [true, true, false])
  }
})

test('Only distant paint drops out at a low angle, then returns with elevation and zoom', () => {
  const scene = new Scene()
  const road = new BatchedMesh(2, 4, 6, new MeshBasicMaterial())
  road.sortObjects = false
  road.userData.ground = road.userData.roadPaint = true
  const lane = road.addGeometry(new PlaneGeometry(1, 1))
  for (const z of [-40, -145]) {
    const id = road.addInstance(lane)
    road.setMatrixAt(id, new Matrix4().makeTranslation(0, 0, z))
  }
  scene.add(road)
  scene.updateMatrixWorld(true)
  fixedBatches(scene)
  const camera = new PerspectiveCamera(55, 1, 0.1, 400)
  for (const [y, zoom, far] of [
    [2, 1, false],
    [10, 1, true],
    [2, 4, true],
    [2, 1, false],
  ]) {
    camera.position.y = y
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(road.getVisibleAt(0), true)
    assert.equal(road.getVisibleAt(1), far)
    scene.onAfterRender()
    assert.equal(road.getVisibleAt(1), true)
  }
})

test('Foliage range uses horizontal distance to the nearest crown edge across a large tile', () => {
  const scene = new Scene()
  const camera = new OrthographicCamera(-100, 100, 100, -100, 0.1, 500)
  const trees = new InstancedMesh(new PlaneGeometry(8, 12), new MeshBasicMaterial(), 4)
  trees.userData.billboard = true
  trees.userData.range = 45
  for (const [i, x] of [0, 47, 52, 66].entries()) trees.setMatrixAt(i, new Matrix4().makeTranslation(x, 0, 0))
  scene.add(trees)
  scene.updateMatrixWorld(true)
  fixedBatches(scene)
  camera.position.set(0, 240, 0)
  camera.up.set(0, 0, -1)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  scene.onBeforeRender(null, scene, camera)
  assert.equal(trees.count, 2)
  scene.onAfterRender()
  assert.equal(trees.count, 4)
})

test('Each parked car selects one profile per camera and retains the full row between views', () => {
  for (const distances of [[22], [106], [12, 22, 42, 106, 109]]) {
    const scene = new Scene()
    const camera = new OrthographicCamera(-20, 20, 20, -20, 0.1, 300)
    const row = group(scene, 0, 0, -4)
    const tiers = [
      [0, 22],
      [22, 106],
      [106, Infinity],
    ].map(([min, max]) => {
      const cars = new InstancedMesh(new PlaneGeometry(), new MeshBasicMaterial(), distances.length)
      cars.userData.lodRange = [min, max]
      for (const [i, d] of distances.entries()) {
        cars.setMatrixAt(i, new Matrix4().makeTranslation(0, 0, 4 - d))
      }
      row.add(cars)
      return cars
    })
    scene.updateMatrixWorld(true)
    fixedBatches(scene)
    const originals = tiers.map((o) => o.instanceMatrix.array)
    for (const [z, zoom] of [
      [0, 1],
      [0, 2],
      [0, 2],
      [99, 1],
      [0, 1],
    ]) {
      camera.position.z = z
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      scene.onBeforeRender(null, scene, camera)
      for (const car of tiers) {
        const [min, max] = car.userData.lodRange
        const expected = distances.filter((d) => (z + d) / zoom >= min && (z + d) / zoom < max)
        const seen = []
        if (car.visible)
          for (let i = 0; i < car.count; i++) {
            const m = new Matrix4()
            car.getMatrixAt(i, m)
            seen.push(4 - m.elements[14])
          }
        assert.deepEqual(seen, expected)
      }
      scene.onAfterRender()
      for (const [i, car] of tiers.entries()) {
        assert.equal(car.count, distances.length)
        assert.equal(car.instanceMatrix.array, originals[i])
        assert.ok(car.visible)
      }
    }
  }
})

test('Oblique faces keep their winding, two-sided signs and shadow casters in both projections', () => {
  for (const perspective of [false, true])
    for (const twoSided of [false, true]) {
      const scene = new Scene()
      const geo = new BufferGeometry()
      // The two sides of the return overlap, with opposite normals.
      geo.setAttribute('position', new Float32BufferAttribute([-2, -1, 2, 2, -1, -2, 0, 1, 0], 3))
      geo.setIndex([0, 1, 2, 2, 1, 0])
      const panel = new Mesh(geo, new MeshBasicMaterial({ side: twoSided ? DoubleSide : FrontSide }))
      panel.userData.staticPanels = true
      scene.add(panel)
      scene.updateMatrixWorld(true)
      fixedBatches(scene)
      const camera = perspective
        ? new PerspectiveCamera(50, 1, 0.1, 90)
        : new OrthographicCamera(-5, 5, 5, -5, 0.1, 90)
      const order = geo.index.array
      if (!perspective) {
        camera.up.set(0, 0, -1)
        camera.position.set(0, 10, 0)
        camera.lookAt(0, 0, 0)
        camera.updateMatrixWorld()
        for (const caster of [false, true]) {
          panel.castShadow = caster
          scene.onBeforeRender(null, scene, camera)
          assert.equal(panel.visible, twoSided || caster)
          scene.onAfterRender()
        }
        camera.up.set(0, 1, 0)
      }
      for (const sign of [1, -1])
        for (const caster of [false, true]) {
          panel.castShadow = caster
          camera.position.set(0, 0, sign * 10)
          camera.lookAt(0, 0, 0)
          camera.updateMatrixWorld()
          scene.onBeforeRender(null, scene, camera)
          assert.ok(panel.visible)
          const expected = twoSided || caster ? [0, 1, 2, 2, 1, 0] : sign > 0 ? [0, 1, 2] : [2, 1, 0]
          assert.deepEqual(Array.from(geo.index.array.slice(0, geo.drawRange.count)), expected)
          scene.onAfterRender()
          assert.equal(geo.index.array, order)
          assert.equal(geo.drawRange.count, Infinity)
        }
    }
})

test('Only boxes fully behind a wall can be hidden, including projected shadows', () => {
  const scene = new Scene()
  const panel = (x, z) => {
    const m = new Mesh(new PlaneGeometry(1, 2), new MeshBasicMaterial())
    m.userData.ground = true
    m.position.set(x, 0, z)
    scene.add(m)
    return m
  }
  const hidden = panel(0, -3),
    side = panel(2.4, -3),
    front = panel(0, 1),
    caster = panel(0, -3)
  caster.castShadow = true
  scene.updateMatrixWorld(true)
  fixedBatches(scene, [[-2, 0, 2, 0, -1.25, 1.25]])
  const camera = new PerspectiveCamera(65, 1, 0.1, 100)
  for (const z of [10, 1, 10]) {
    camera.position.set(0, 0, z)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(hidden.visible, z === 1)
    if (z > 1) assert.ok(side.visible && front.visible && caster.visible)
    scene.onAfterRender()
    assert.ok(scene.children.every((o) => o.visible))
  }
  const ortho = new OrthographicCamera(-5, 5, 5, -5, 0.1, 60)
  ortho.position.z = 10
  ortho.updateMatrixWorld()
  scene.onBeforeRender(null, scene, ortho)
  assert.ok(hidden.visible)
  scene.onAfterRender()
})

test('A new view cannot reuse the last shadow upload after a camera change', () => {
  const scene = new Scene()
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 100)
  const renderer = { isWebGLRenderer: true, shadowMap: { enabled: true }, info: { render: { frame: 12 } } }
  const row = group(scene)
  for (const x of [20, 40, 60, 80]) box(row, 0xffffff, x, 1, 0, 1, 1, 1)
  batch(row)
  scene.updateMatrixWorld(true)
  const mesh = row.children[0]
  mesh.castShadow = true
  fixedBatches(scene)
  // Model Three's per-frame cache. Projection consumes the current frame
  // number, then WebGLShadowMap runs after the renderer increments it.
  let lastUpload, xOnGPU
  const stats = renderer.info.render
  function upload() {
    if (lastUpload === stats.frame) return
    lastUpload = stats.frame
    xOnGPU = mesh.instanceMatrix.array[12]
  }
  for (const x of [20, 60, 40, 20]) {
    camera.position.set(x, 0, 20)
    camera.updateMatrixWorld()
    scene.onBeforeRender(renderer, scene, camera)
    upload()
    stats.frame++
    // The last caster is outside the shadow camera on the next view.
    if (x === 20) upload()
    assert.equal(xOnGPU, x)
    scene.onAfterRender(renderer)
    assert.equal(mesh.count, 4)
  }
})

test('Trim can drop out of a row without hiding its structural posts or changing the next camera', () => {
  const scene = new Scene()
  const rig = new Group()
  const camera = new PerspectiveCamera(60, 1, 0.1, 100)
  rig.add(camera)
  box(scene, 0x1144ff, 0, 0, 0, 0.04, 0.3, 0.3).userData.detailDistance = 10
  box(scene, 0xffffff, 0, 0, 0, 0.1, 2, 0.1)
  batch(scene)
  const row = scene.children.find((o) => o.isInstancedMesh)
  const sign = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial())
  sign.userData.detailDistance = 10
  scene.add(sign)
  scene.updateMatrixWorld(true)
  fixedBatches(scene)
  for (const [distance, zoom, count] of [
    [15, 1, 1],
    [8, 1, 2],
    [15, 2, 2],
    [16, 1, 1],
  ]) {
    rig.position.z = distance
    rig.updateMatrixWorld(true)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    scene.onBeforeRender(null, scene, camera)
    assert.equal(row.count, count)
    assert.equal(sign.visible, count === 2)
    scene.onAfterRender()
    assert.equal(sign.visible, true)
    assert.equal(row.count, 2)
  }
})

test('Inclined panels use the camera elevation and keep shared two-sided details at close range', () => {
  const scene = new Scene()
  const geo = new BufferGeometry()
  // Two opposite faces in the same cell, plus a two-sided insert.
  geo.setAttribute('position', new Float32BufferAttribute([0, 0, 1, 1, 0, 1, 0, 1, 0], 3))
  geo.setIndex([0, 1, 2, 2, 1, 0, 0, 1, 2])
  const mesh = new Mesh(geo, new MeshBasicMaterial({ side: DoubleSide }))
  mesh.userData.staticPanels = true
  mesh.userData.panelFronts = [true, true, false]
  mesh.userData.slopedPanels = true
  mesh.userData.panelLimits = [0, 0, 4]
  scene.add(mesh)
  fixedBatches(scene)
  for (const [y, expected] of [
    [2, [0, 1, 2, 0, 1, 2]],
    [-2, [2, 1, 0, 0, 1, 2]],
    [10, [0, 1, 2]],
    [-10, [2, 1, 0]],
  ]) {
    const eye = new PerspectiveCamera(67, 1, 0.01, 30)
    eye.position.set(0.5, y, 1.5)
    eye.lookAt(0.5, 0.5, 0.5)
    eye.updateMatrixWorld()
    scene.onBeforeRender(null, scene, eye)
    assert.deepEqual(Array.from(geo.index.array.slice(0, geo.drawRange.count)), expected)
    scene.onAfterRender()
    assert.equal(geo.drawRange.count, Infinity)
    assert.equal(geo.index.count, 9)
  }
})
