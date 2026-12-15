import { BufferGeometry, Color, Float32BufferAttribute, Mesh, ShapeUtils, Vector2 } from 'three'
import { paint, plain } from './finish.js'

// Outward-facing panels in local court space. Keep the full shell for
// shadows, while the thin trim can be rejected behind the eye.
export function surface(root, material = paint()) {
  const points = [],
    colors = [],
    uv = [],
    index = [],
    tone = new Color()
  function vertex([x, z], y, u, v) {
    points.push(x, y, z)
    colors.push(tone.r, tone.g, tone.b)
    uv.push(u / 512, 1 - v / 512)
  }
  function wall(color, a, b, low, high, [u, v, w, h] = plain, rise = 0, twoSided = false) {
    tone.setHex(color)
    const i = points.length / 3
    vertex(a, low, u, v + h)
    vertex(b, low + rise, u + w, v + h)
    vertex(b, high + rise, u + w, v)
    vertex(a, high, u, v)
    index.push(i, i + 1, i + 2, i, i + 2, i + 3)
    // Use separate vertices on the reverse so computed normals do not cancel.
    if (twoSided) wall(color, b, a, low + rise, high + rise, [u + w, v, -w, h], -rise)
  }
  function flat(color, ring, y, down = false) {
    tone.setHex(color)
    const i = points.length / 3
    for (const p of ring) vertex(p, y, 22, 400)
    const shape = ring.map(([x, z]) => new Vector2(x, z))
    for (const [a, b, c] of ShapeUtils.triangulateShape(shape, []))
      index.push(i + a, i + (down ? b : c), i + (down ? c : b))
  }
  function build(shadows) {
    const geo = new BufferGeometry()
    for (const [key, array, size] of [
      ['position', points, 3],
      ['color', colors, 3],
      ['uv', uv, 2],
    ])
      geo.setAttribute(key, new Float32BufferAttribute(array, size))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const m = new Mesh(geo, material)
    m.userData.staticPanels = true
    m.castShadow = shadows
    m.receiveShadow = true
    root.add(m)
  }
  return { material, wall, flat, build }
}
