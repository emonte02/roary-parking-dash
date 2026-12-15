import { Box3, Frustum, Matrix4, Vector3 } from 'three'

// The sun follows the player, keeping the same direction during flyovers.
export const daylight = new Vector3(-45, 57, -36)

function bounds(box) {
  const shadow = box.clone()
  const floor = Math.min(shadow.min.y, -0.25)
  shadow.expandByPoint(shadow.max.clone().addScaledVector(daylight, (floor - shadow.max.y) / daylight.y))
  shadow.expandByScalar(0.28)
  return { box, shadow }
}

// A single draw can contain several buildings. Partition by the horizontal
// centers, but use the full transformed extents to reject a group. Preserve
// the original order even when two walls share a face.
function sections(obj) {
  if (obj.count < 4 || ((obj.material.transparent || obj.material.map) && !obj.parent?.userData.garden))
    return
  const cells = new Map()
  const transform = new Matrix4(),
    box = new Box3()
  const ranges = []
  for (let i = 0; i < obj.count; i++) {
    obj.getMatrixAt(i, transform)
    transform.premultiply(obj.matrixWorld)
    box.copy(obj.geometry.boundingBox).applyMatrix4(transform)
    // Include every horizontal orientation of these camera-facing crowns.
    if (obj.userData.billboard) {
      const radius = (box.max.x - box.min.x) / 2
      box.min.z -= radius
      box.max.z += radius
    }
    const key = Math.floor((box.min.x + box.max.x) / 8) * 1000 + Math.floor((box.min.z + box.max.z) / 8)
    if (!cells.has(key)) cells.set(key, { box: new Box3(), count: 0 })
    const cell = cells.get(key)
    cell.box.union(box)
    cell.count++
    if (cell !== ranges.at(-1)?.cell) ranges.push({ cell, first: i, end: i + 1 })
    else ranges.at(-1).end++
  }
  if (cells.size < 2) return
  // Three otherwise caches a sphere of only the first visible subset.
  if (!obj.boundingSphere) obj.computeBoundingSphere()
  for (const c of cells.values()) c.shadow = bounds(c.box).shadow
  const buffers = [
    obj.instanceMatrix,
    obj.instanceColor,
    ...Object.values(obj.geometry.attributes).filter((a) => a.isInstancedBufferAttribute),
  ]
    .filter(Boolean)
    .map((attr) => ({ attr, source: attr.array }))
  return { cells: [...cells.values()], ranges, buffers, count: obj.count }
}

function select(obj, parts, frustum) {
  let count = 0,
    changed = false
  for (const cell of parts.cells) {
    const visible = frustum.intersectsBox(obj.castShadow ? cell.shadow : cell.box)
    if (visible !== cell.visible) changed = true
    cell.visible = visible
    if (visible) count += cell.count
  }
  if (!count) return false
  obj.count = count
  for (const buffer of parts.buffers) {
    const { attr, source } = buffer
    if (count !== parts.count) {
      buffer.compact ??= new Float32Array(source.length)
      attr.array = buffer.compact
      if (changed) {
        const stride = attr.itemSize
        let dst = 0
        for (const { cell, first, end } of parts.ranges) {
          if (!cell.visible) continue
          for (let i = first * stride; i < end * stride; i++) attr.array[dst++] = source[i]
        }
      }
    }
    if (changed) attr.needsUpdate = true
  }
  return true
}

// The camera and its shadow pass use the same subset. Restore the complete
// arrays before a collision index, cutaway or survey ray reads the scene.
export function fixedBatches(scene) {
  const candidates = []
  scene.traverse((obj) => {
    if (!obj.isMesh || obj.isBatchedMesh) return
    if (!obj.isInstancedMesh) {
      if (
        obj.geometry.type === 'RingGeometry' ||
        obj.geometry.type === 'ShapeGeometry' ||
        obj.userData.barriers ||
        (obj.userData.ground && obj.geometry.type === 'PlaneGeometry') ||
        (obj.geometry.type === 'BufferGeometry' && obj.material.vertexColors && !obj.material.transparent)
      ) {
        if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox()
        candidates.push({ obj, ...bounds(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld)) })
      }
      return
    }
    if (!obj.boundingBox) obj.computeBoundingBox()
    const box = obj.boundingBox.clone().applyMatrix4(obj.matrixWorld)
    if (obj.userData.billboard) {
      // Billboards pivot around the vertical axis in the vertex shader.
      // The flat geometry already spans the full width on X, but not Z.
      let radius = 0
      for (let i = 0; i < obj.count; i++) radius = Math.max(radius, obj.instanceMatrix.array[16 * i] / 2)
      box.min.z -= radius
      box.max.z += radius
    }
    candidates.push({ obj, ...bounds(box), parts: sections(obj) })
  })
  const hidden = [],
    selections = []
  const matrix = new Matrix4(),
    frustum = new Frustum()
  scene.onBeforeRender = (_, __, camera) => {
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    for (const candidate of candidates) {
      const { obj, box, shadow, parts } = candidate
      if (!obj.visible) continue
      if (!frustum.intersectsBox(obj.castShadow ? shadow : box) || (parts && !select(obj, parts, frustum))) {
        hidden.push(obj)
        obj.visible = false
      } else if (parts && obj.count !== parts.count) selections.push(candidate)
    }
  }
  scene.onAfterRender = () => {
    for (const obj of hidden) obj.visible = true
    for (const { obj, parts } of selections) {
      obj.count = parts.count
      for (const { attr, source } of parts.buffers) attr.array = source
    }
    hidden.length = selections.length = 0
  }
}
