import { wallVisibility } from './wall-visibility.js'
import { FrontSide, Box3, Frustum, Matrix4, Vector3 } from 'three'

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
function cellKey({ min, max }) {
  // Two-metre cells. Bound the full object, including overhangs.
  return Math.floor((min.x + max.x) / 4) * 2000 + Math.floor((min.z + max.z) / 4)
}

function sections(obj) {
  const lod = obj.userData.lodRange
  if (
    !lod &&
    (obj.count < 2 || ((obj.material.transparent || obj.material.map) && !obj.parent?.userData.garden))
  )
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
    // Keep the same world origin for all parts of one parked vehicle.
    // The body, wheels and distant silhouette have different extents.
    // The main steelwork and its secondary braces can share one draw.
    // Isolate thin trim so it can fall away without losing a post.
    const detail = obj.userData.detailDistances?.[i]
    const key = lod ? i : detail ? i + 0.5 : cellKey(box)
    if (!cells.has(key)) cells.set(key, { box: new Box3(), count: 0, detail })
    const cell = cells.get(key)
    if (lod) {
      cell.origin = new Vector3().setFromMatrixPosition(transform)
      cell.cover = obj.userData.cover?.[i]
    }
    cell.box.union(box)
    cell.count++
    if (cell !== ranges.at(-1)?.cell) ranges.push({ cell, first: i, end: i + 1 })
    else ranges.at(-1).end++
  }
  if (!lod && cells.size < 2) return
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

// An entire stand, its banners and outfield fence can share one draw.
// Clip its static, unshared index buffer in triangle order. The complete
// extent matters even when a long roof or net spans several cells.
function panels(obj) {
  const { index, attributes, drawRange } = obj.geometry
  if (!index || !obj.userData.staticPanels || drawRange.start || drawRange.count !== Infinity) return
  const cells = new Map(),
    ranges = []
  const box = new Box3(),
    v = new Vector3()
  const a = new Vector3(),
    b = new Vector3()
  const single = obj.material.side === FrontSide && obj.matrixWorld.determinant() > 0
  for (let i = 0; i < index.count; i += 3) {
    box.makeEmpty()
    for (let j = i; j < i + 3; j++) {
      v.fromBufferAttribute(attributes.position, index.getX(j)).applyMatrix4(obj.matrixWorld)
      box.expandByPoint(v)
      if (j === i) a.copy(v)
      if (j === i + 1) b.copy(v)
    }
    // Keep long faces out of small cells at their midpoint.
    const large = box.max.x - box.min.x > 8 || box.max.z - box.min.z > 8
    // Keep edge-on faces out of the same cell as treads and roofs.
    const edge = box.min.x === box.max.x ? 1 : box.min.z === box.max.z ? 2 : 0
    // Whole bays of outward-facing glazing can be culled together.
    // Keep the opposite faces in distinct cells and use the closest
    // plane to avoid rejecting a visible panel at a recessed window.
    let face = 0
    // A panel batch may mix closed hull sides, two-sided wirework and
    // close details. The optional arrays follow the original triangle order.
    const front = single || obj.userData.panelFronts?.[i / 3]
    const detail = obj.userData.panelLimits?.[i / 3]
    if (front) {
      b.sub(a).cross(v.sub(a))
      if (edge === 1) face = Math.sign(b.x)
      else if (edge === 2) face = 3 * Math.sign(b.z)
      else if (box.min.y === box.max.y) face = 2 * Math.sign(b.y)
    }
    // Oblique exterior returns need an actual normal. The narrow
    // sloping faces of a single bay usually occur as two triangles.
    const slanted = front && !face && (b.y === 0 || obj.userData.slopedPanels) && b.lengthSq() > 1e-8
    // Keep distinct triangle keys separate from the integer grid, including
    // cells outside the campus on the negative side of the axes.
    const key = large || slanted || detail ? i + 0.5 : cellKey(box) * 21 + edge * 7 + face + 3
    if (!cells.has(key)) {
      const cell = { box: new Box3(), count: 0, edge, face, detail }
      if (slanted) {
        b.normalize()
        cell.plane = [b.x, b.z, b.dot(a), b.y]
      }
      cells.set(key, cell)
    }
    const cell = cells.get(key)
    cell.box.union(box)
    cell.count += 3
    if (cell !== ranges.at(-1)?.cell) ranges.push({ cell, first: i, end: i + 3 })
    else ranges.at(-1).end += 3
  }
  if (cells.size < 2) return
  for (const c of cells.values()) c.shadow = bounds(c.box).shadow
  return {
    cells: [...cells.values()],
    ranges,
    buffers: [{ attr: index, source: index.array }],
    count: index.count,
    drawRange,
  }
}

// Horizontal distance keeps the overhead view independent of camera elevation.
function inRange({ min, max }, x, z, range) {
  const dx = Math.max(0, min.x - x, x - max.x)
  const dz = Math.max(0, min.z - z, z - max.z)
  return dx * dx + dz * dz <= range * range
}

function backFacing({ face, box }, world, ortho) {
  const axis = Math.abs(face) - 1
  if (ortho) return face * world[8 + axis] < -1e-7
  const bound = face > 0 ? box.min : box.max
  return face * (world[12 + axis] - bound.getComponent(axis)) < -0.001
}

function behind([nx, nz, d, ny], world, ortho) {
  if (!ortho) return nx * world[12] + ny * world[13] + nz * world[14] < d - 0.001
  // Rotated walls also project to a line when looking straight down.
  const facing = nx * world[8] + ny * world[9] + nz * world[10]
  return facing < -1e-7 || Math.abs(facing) < 1e-12
}

function select(obj, parts, frustum, camera, walls, eyePoint) {
  const world = camera.matrixWorld.elements
  const x = world[12],
    z = world[14]
  const range = obj.userData.range
  const lod = obj.userData.lodRange
  const min = lod && (lod[0] * camera.zoom) ** 2,
    max = lod && (lod[1] * camera.zoom) ** 2
  let count = 0,
    changed = false
  for (const cell of parts.cells) {
    // A zero-width projection cannot cover a pixel. Never discard a
    // potential shadow caster, even when only its edge faces the lens.
    const edgeOn =
      cell.edge &&
      !obj.castShadow &&
      camera.isOrthographicCamera &&
      Math.abs(world[cell.edge === 1 ? 8 : 10]) < 1e-12
    let d = lod ? (x - cell.origin.x) ** 2 + (world[13] - cell.origin.y) ** 2 + (z - cell.origin.z) ** 2 : 0
    if (cell.cover) d = cell.cover(cell.origin, world, d)
    const visible =
      (!lod || (d >= min && d < max)) &&
      !edgeOn &&
      (!cell.detail || cell.box.distanceToPoint(eyePoint) <= cell.detail * camera.zoom) &&
      !(cell.plane && !obj.castShadow && behind(cell.plane, world, camera.isOrthographicCamera)) &&
      !(cell.face && !obj.castShadow && backFacing(cell, world, camera.isOrthographicCamera)) &&
      frustum.intersectsBox(obj.castShadow ? cell.shadow : cell.box) &&
      (!range || inRange(cell.box, x, z, range)) &&
      !walls.hidden(obj.castShadow ? cell.shadow : cell.box)
    if (visible !== cell.visible) changed = true
    cell.visible = visible
    if (visible) count += cell.count
  }
  if (!count) return false
  if (parts.drawRange) parts.drawRange.count = count
  else obj.count = count
  for (const buffer of parts.buffers) {
    const { attr, source } = buffer
    if (count !== parts.count) {
      buffer.compact ??= new source.constructor(source.length)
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
    if (changed) {
      if (lod) {
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, count * attr.itemSize)
      }
      attr.needsUpdate = true
    }
  }
  return true
}

// The camera and its shadow pass use the same subset. Restore the complete
// arrays before a collision index, cutaway or survey ray reads the scene.
export function fixedBatches(scene, partitions = []) {
  const walls = wallVisibility(partitions)
  const candidates = []
  // Flat tiles have very loose bounding spheres, especially on long drives.
  // Use their actual world extents and skip empty multi-draw submissions.
  const surfaces = []
  scene.traverse((obj) => {
    if (!obj.isMesh) return
    if (obj.isBatchedMesh) {
      if (!obj.userData.ground || obj.castShadow) return
      const tiles = [],
        transform = new Matrix4()
      for (let id = 0; id < obj.instanceCount; id++) {
        const box = obj.getBoundingBoxAt(obj.getGeometryIdAt(id), new Box3())
        obj.getMatrixAt(id, transform)
        tiles.push(box.applyMatrix4(transform.premultiply(obj.matrixWorld)))
      }
      surfaces.push({ obj, tiles, skipped: [], cull: obj.perObjectFrustumCulled })
      return
    }
    if (!obj.isInstancedMesh) {
      if (
        obj.userData.staticPanels ||
        obj.userData.detailDistance ||
        obj.geometry.type === 'RingGeometry' ||
        obj.geometry.type === 'ShapeGeometry' ||
        obj.userData.barriers ||
        obj.userData.ground ||
        (obj.geometry.type === 'BufferGeometry' && obj.material.vertexColors && !obj.material.transparent)
      ) {
        if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox()
        candidates.push({
          obj,
          ...bounds(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld)),
          parts: panels(obj),
        })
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
    frustum = new Frustum(),
    eyePoint = new Vector3()
  // WebGLRenderer projects the main scene, advances its frame counter,
  // then uploads shadow casters. On the next projection WebGLObjects
  // can reuse that same counter and skip our new index and instance
  // buffers. Only advance if the previous shadow pass still owns it.
  let shadowFrame = -1
  scene.onBeforeRender = (renderer, __, camera) => {
    if (renderer?.isWebGLRenderer && renderer.info.render.frame === shadowFrame) {
      renderer.info.render.frame++
    }
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    walls.update(camera, frustum)
    eyePoint.setFromMatrixPosition(camera.matrixWorld)
    for (const { obj, tiles, skipped } of surfaces) {
      if (!obj.visible) continue
      obj.perObjectFrustumCulled = false
      // At grazing angles the thin curb and stripe strokes vanish
      // within a pixel. Keep the full markings in aerial views and
      // extend their range as the player raises or zooms the camera.
      const eye = camera.matrixWorld.elements
      const paintRange =
        obj.userData.roadPaint && !camera.isOrthographicCamera
          ? 60 * Math.sqrt(Math.max(2, Math.abs(eye[13])) * camera.zoom)
          : Infinity
      let any = false
      for (let i = 0; i < tiles.length; i++) {
        if (!obj.getVisibleAt(i)) continue
        if (
          frustum.intersectsBox(tiles[i]) &&
          !walls.hidden(tiles[i]) &&
          (paintRange === Infinity || inRange(tiles[i], eye[12], eye[14], paintRange))
        ) {
          any = true
          continue
        }
        obj.setVisibleAt(i, false)
        skipped.push(i)
      }
      if (!any) {
        hidden.push(obj)
        obj.visible = false
      }
    }
    for (const candidate of candidates) {
      const { obj, box, shadow, parts } = candidate
      if (!obj.visible) continue
      if (
        (obj.userData.detailDistance &&
          box.distanceToPoint(eyePoint) > obj.userData.detailDistance * camera.zoom) ||
        !frustum.intersectsBox(obj.castShadow ? shadow : box) ||
        walls.hidden(obj.castShadow ? shadow : box) ||
        (parts && !select(obj, parts, frustum, camera, walls, eyePoint))
      ) {
        hidden.push(obj)
        obj.visible = false
      } else if (parts && (parts.drawRange || obj.count !== parts.count)) selections.push(candidate)
    }
  }
  scene.onAfterRender = (renderer) => {
    shadowFrame = renderer?.isWebGLRenderer && renderer.shadowMap.enabled ? renderer.info.render.frame : -1
    for (const { obj, skipped, cull } of surfaces) {
      obj.perObjectFrustumCulled = cull
      for (const id of skipped) obj.setVisibleAt(id, true)
      skipped.length = 0
    }
    for (const obj of hidden) obj.visible = true
    for (const { obj, parts } of selections) {
      if (parts.drawRange) parts.drawRange.count = Infinity
      else obj.count = parts.count
      for (const { attr, source } of parts.buffers) attr.array = source
    }
    hidden.length = selections.length = 0
  }
}
