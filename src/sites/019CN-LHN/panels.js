import { BufferGeometry, Color, Float32BufferAttribute, Mesh, ShapeUtils, Vector2 } from 'three'

const plain = [1010, 500, 2, 2]
export const length = ([x, z], [u, v]) => Math.hypot(u - x, v - z)
export function axis([x, z], [u, v]) {
  const d = Math.hypot(u - x, v - z)
  const c = (u - x) / d,
    s = (v - z) / d
  return (along, out = 0) => [x + c * along - s * out, z + s * along + c * out]
}

// Indexed, opaque panels. Keep the normal discontinuities at each reveal
// and let the campus renderer trim the panel indices to each phone camera.
export function panels(root, material) {
  const positions = [],
    colors = [],
    indices = [],
    uv = []
  const tint = new Color()
  function point([x, z], y, u = 1010, v = 500) {
    positions.push(x, y, z)
    colors.push(tint.r, tint.g, tint.b)
    uv.push(u / 1024, 1 - v / 512)
  }
  function wall(color, a, b, low, high, [x, y, w, h] = plain) {
    const i = positions.length / 3
    tint.setHex(color)
    point(a, low, x, y + h)
    point(b, low, x + w, y + h)
    point(b, high, x + w, y)
    point(a, high, x, y)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function flat(color, ring, y, down = false) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const p of ring) point(p, y)
    const outline = ring.map(([x, z]) => new Vector2(x, z))
    for (const [a, b, c] of ShapeUtils.triangulateShape(outline, []))
      indices.push(i + a, i + (down ? b : c), i + (down ? c : b))
  }
  function sides(ring, draw) {
    ring.forEach((a, i) => draw(a, ring[(i + 1) % ring.length], i))
  }
  function block(color, ring, low, high, bottom = false) {
    sides(ring, (a, b) => wall(color, a, b, low, high))
    flat(color, ring, high)
    if (bottom) flat(color, ring, low, true)
  }
  function finish(castShadow = true) {
    const geo = new BufferGeometry()
    for (const [key, array, size] of [
      ['position', positions, 3],
      ['color', colors, 3],
      ['uv', uv, 2],
    ])
      geo.setAttribute(key, new Float32BufferAttribute(array, size))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const hall = new Mesh(geo, material)
    hall.name = 'Lakeview Hall North'
    hall.userData.staticPanels = true
    hall.castShadow = castShadow
    hall.receiveShadow = true
    root.add(hall)
  }
  return { wall, flat, sides, block, finish }
}
