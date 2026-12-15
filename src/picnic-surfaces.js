import { Box3, Frustum, BufferGeometry, Color, Float32BufferAttribute, Matrix4, Mesh, Vector3 } from 'three'

// The opaque hip hides most of the structure in raised views. Collect faces
// once, keeping their full index for shadow casting and collision queries.
export function surfaces() {
  const vertices = [],
    colors = [],
    local = [],
    indices = [],
    faces = []
  const color = new Color()
  function panel(tint, points, underRoof = false, stations = points) {
    const start = indices.length,
      first = vertices.length / 3
    for (const v of stations) local.push(...v)
    color.setHex(tint)
    for (const point of points) {
      vertices.push(...point)
      colors.push(color.r, color.g, color.b)
    }
    for (let i = 2; i < points.length; i++) indices.push(first, first + i - 1, first + i)
    const a = new Vector3(...points[0])
    const b = new Vector3(...points[1]).sub(a)
    const normal = b.cross(new Vector3(...points[2]).sub(a)).normalize()
    faces.push({ start, end: indices.length, normal, d: normal.dot(a), points, underRoof })
  }
  function block(tint, x, y, z, w, h, d) {
    const top = [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([u, v]) => [x + (u * w) / 2, y + h / 2, z + (v * d) / 2])
    const bottom = top.map(([a, b, c]) => [a, b - h, c])
    panel(tint, top, true)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      panel(tint, [top[i], bottom[i], bottom[j], top[j]], true)
    }
    if (y > h / 2 + 0.02) panel(tint, bottom.reverse(), true)
  }

  // Transform only the positions. The sheet seams and slab joints use
  // each pad's local coordinates, including its independent rotation.
  let split, southBox
  function append(other, x, z, angle) {
    split = faces.length
    const dx = other.east - x,
      dz = other.south - z
    const u = dx * Math.cos(angle) + dz * Math.sin(angle)
    const v = dz * Math.cos(angle) - dx * Math.sin(angle)
    const c = Math.cos(other.turn - angle),
      s = Math.sin(other.turn - angle)
    southBox = new Box3()
    other.canopy((tint, points) => {
      const moved = points.map(([a, y, b]) => [u + a * c - b * s, y, v + a * s + b * c])
      for (const point of moved) southBox.expandByPoint(new Vector3(...point))
      panel(tint, moved, false, points)
    })
  }
  function finish(material, width, length, lip, peak) {
    const geo = new BufferGeometry()
    geo.setAttribute('shelterPoint', new Float32BufferAttribute(local, 3))
    geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const shell = new Mesh(geo, material)
    shell.castShadow = shell.receiveShadow = true
    const full = geo.index,
      visible = full.clone()
    const eye = new Vector3(),
      inverse = new Matrix4()
    const northBox = new Box3(new Vector3(-width, -0.1, -length), new Vector3(width, peak, length))
    const clip = new Matrix4(),
      frustum = new Frustum()
    let ortho
    // Test convex faces under the canopy against its projected rim. Posts
    // end inside the roof shell, so their upper corners are concealed too.
    function covered([x, y, z]) {
      if (ortho) {
        const t = (lip - y) / eye.y
        return Math.abs(x + eye.x * t) < width && Math.abs(z + eye.z * t) < length
      }
      const t = (lip - y) / (eye.y - y)
      return Math.abs(x + (eye.x - x) * t) < width && Math.abs(z + (eye.z - z) * t) < length
    }
    shell.onBeforeRender = (_, scene, camera) => {
      ortho = camera.isOrthographicCamera
      if (ortho)
        eye
          .setFromMatrixColumn(camera.matrixWorld, 2)
          .transformDirection(inverse.copy(shell.matrixWorld).invert())
      else shell.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
      // The near plane can cut through the roof in a tilted map view.
      // Only use its silhouette when the whole near plane clears the peak.
      const near = inverse.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse).elements
      const lowest = (near[13] - near[9] - Math.abs(near[1]) - Math.abs(near[5])) / (near[15] - near[11])
      const above = lowest > peak && eye.y > (ortho ? 0 : peak)
      let count = 0,
        changed = false
      let start = 0,
        end = faces.length
      if (southBox) {
        frustum.setFromProjectionMatrix(
          clip
            .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
            .multiply(shell.matrixWorld),
        )
        if (!frustum.intersectsBox(northBox)) start = split
        if (!frustum.intersectsBox(southBox)) end = split
      }
      for (let j = start; j < end; j++) {
        const face = faces[j]
        if (face.normal.dot(eye) <= (ortho ? 1e-10 : face.d)) continue
        if (above && face.underRoof && face.points.every(covered)) continue
        for (let i = face.start; i < face.end; i++) {
          if (visible.array[count] !== indices[i]) changed = true
          visible.array[count++] = indices[i]
        }
      }
      if (changed) visible.needsUpdate = true
      geo.setIndex(visible)
      geo.setDrawRange(0, count)
    }
    shell.onAfterRender = () => {
      geo.setIndex(full)
      geo.setDrawRange(0, Infinity)
    }
    return shell
  }
  return { panel, block, finish, append }
}
