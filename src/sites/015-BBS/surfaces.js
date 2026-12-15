import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LOD,
  InstancedMesh,
  Matrix4,
  Vector3,
  Mesh,
  MeshLambertMaterial,
  ShapeUtils,
  Vector2,
} from 'three'

import { labelPanel } from '../../art.js'

const finish = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })

// Fold the roof, rake and painted faces into indexed sheets. Omit backs
// against solid masonry. Ground solids, piers and fences are indexed separately.
export function surfaces() {
  const positions = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new Color()
  function vertex(p, u, v) {
    positions.push(...p)
    colors.push(tint.r, tint.g, tint.b)
    uv.push(u, v)
  }
  function quad(color, a, b, c, d, region = [0, 0, 1, 1]) {
    const n = positions.length / 3
    tint.setHex(color)
    const [l, t, r, h] = region
    vertex(a, l, 1 - h)
    vertex(b, r, 1 - h)
    vertex(c, r, 1 - t)
    vertex(d, l, 1 - t)
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function ground(color, ring, y) {
    const n = positions.length / 3
    tint.setHex(color)
    const points = ring.map(([x, z]) => new Vector2(x, z))
    for (const [x, z] of ring) vertex([x, y, z], 0, 0)
    for (const [a, b, c] of ShapeUtils.triangulateShape(points, [])) indices.push(n + a, n + c, n + b)
  }
  function install(root, material = finish, detail) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const part = new Mesh(geometry, material)
    part.userData.staticPanels = true
    part.receiveShadow = true
    installPart(root, part, detail)
  }
  return { quad, ground, install }
}

function installPart(root, part, detail) {
  if (!detail) root.add(part)
  else {
    const lod = new LOD()
    const [x, z, distance] = detail
    lod.position.set(x, 4, z)
    part.position.copy(lod.position).negate()
    lod.addLevel(new Group().add(part), 0)
    lod.addLevel(new Group(), distance, 0.05)
    root.add(lod)
  }
}

export function wall(sheet, color, [x, z], [u, v], low, top, region) {
  sheet.quad(color, [x, low, z], [u, low, v], [u, top, v], [x, top, z], region)
}

// Repeated aisle treads, rails, benches and trim can share the campus
// visibility cells. The whole bank need not draw behind a player on foot.
const metal = new MeshLambertMaterial({ side: DoubleSide })
export function fittings() {
  const parts = []
  function quad(color, a, b, c, d) {
    const start = new Vector3(...a)
    const right = new Vector3(...b).sub(start)
    const up = new Vector3(...d).sub(start)
    const normal = new Vector3().crossVectors(right, up).normalize()
    const basis = new Matrix4().makeBasis(right, up, normal)
    parts.push([basis.setPosition(start.lerp(new Vector3(...c), 0.5)), color])
  }
  function ground(color, ring, y) {
    const [a, b, c, d] = ring.map(([x, z]) => [x, y, z])
    quad(color, a, b, c, d)
  }
  function install(root) {
    const mesh = new InstancedMesh(labelPanel, metal, parts.length)
    const tint = new Color()
    parts.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, tint.setHex(color))
    })
    installPart(root, mesh, [438, 816, 135])
  }
  return { quad, ground, install }
}
