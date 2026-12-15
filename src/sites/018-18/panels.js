import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three'

const finish = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })

// Thin sheet metal, paint and shade fabric. Give each fold its own normal
// without drawing the six faces of a solid box or indexing it as a wall.
export function panels() {
  const xyz = [],
    rgb = [],
    indices = []
  const tint = new Color()

  function quad(color, a, b, c, d) {
    const n = xyz.length / 3
    xyz.push(...a, ...b, ...c, ...d)
    tint.setHex(color)
    for (let j = 0; j < 4; j++) rgb.push(tint.r, tint.g, tint.b)
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }

  function flat(color, x, z, y, w, d) {
    quad(color, [x, y, z], [x, y, z + d], [x + w, y, z + d], [x + w, y, z])
  }

  function face(color, x, y, z, h, d) {
    quad(color, [x, y, z], [x, y + h, z], [x, y + h, z + d], [x, y, z + d])
  }

  function install(root) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    root.add(new Mesh(geometry, finish))
  }
  return { quad, flat, face, install }
}
