import { BufferGeometry, Color, Float32BufferAttribute, Mesh } from 'three'
import { masonry } from '../../materials.js'

// Share one vertex-colour mesh for folded precast panels and reveals.
// Corners go counterclockwise as viewed from the public side.
const finish = masonry(true)
export function surfaces() {
  const xyz = [],
    rgb = [],
    indices = []
  const color = new Color()
  function quad(tint, a, b, c, d) {
    const i = xyz.length / 3
    color.setHex(tint)
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      xyz.push(...p)
      rgb.push(color.r, color.g, color.b)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }
  function build() {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    g.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    return new Mesh(g, finish)
  }
  return { quad, build }
}
