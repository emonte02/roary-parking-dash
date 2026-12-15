import { Group, LOD, BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three'

// One indexed, opaque draw per distance band. The campus visibility pass
// can discard individual faces of the arcade, roofs and glazing.
const finish = new MeshLambertMaterial({ vertexColors: true })
export function surfaces() {
  const positions = [],
    colors = [],
    indices = [],
    color = new Color()
  function facet(tint, ...points) {
    const i = positions.length / 3
    for (const [j, point] of points.entries()) {
      color.setHex(Array.isArray(tint) ? tint[j] : tint)
      positions.push(...point)
      colors.push(color.r, color.g, color.b)
    }
    for (let j = 2; j < points.length; j++) indices.push(i, i + j - 1, i + j)
  }
  function top(tint, ...points) {
    const [a, b, c] = points
    if ((b[0] - a[0]) * (c[2] - a[2]) > (b[2] - a[2]) * (c[0] - a[0])) points.reverse()
    facet(tint, ...points)
  }
  function slab(tint, y, x, z, u, v) {
    top(tint, [x, y, z], [u, y, z], [u, y, v], [x, y, v])
  }
  // +U runs to the right as seen from outside, depth projects towards the eye.
  function face(x, z, dx = 1, dz = 0) {
    const at = (u, h, d = 0) => [x + u * dx - d * dz, h, z + u * dz + d * dx]
    function panel(tint, a, b, low, high, d = 0) {
      facet(tint, at(a, low, d), at(b, low, d), at(b, high, d), at(a, high, d))
    }
    function lip(tint, a, b, y, back, front) {
      facet(tint, at(a, y, front), at(b, y, front), at(b, y, back), at(a, y, back))
    }
    return { at, panel, lip }
  }
  function install(g, range) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const mesh = new Mesh(geo, finish)
    mesh.userData.staticPanels = true
    if (!range) return g.add(mesh)
    // Omit tiny mouldings and muntins above the roofs on the map, too.
    mesh.userData.range = 38
    const lod = new LOD()
    lod.addLevel(new Group().add(mesh), 0)
    lod.addLevel(new Group(), range, 0.05)
    g.add(lod)
  }
  return { facet, top, slab, face, install }
}
