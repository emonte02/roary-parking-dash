import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three'
import { mesh } from '../../art.js'
import { masonry } from '../../materials.js'

const finish = masonry(true)

// One indexed surface for the opaque envelope, paving and recessed returns.
// The campus culler can still skip individual panels as the camera turns.
export function skin(root) {
  const vertices = [],
    colors = [],
    index = [],
    tint = new Color()
  function vertex(p) {
    vertices.push(...p)
    colors.push(tint.r, tint.g, tint.b)
  }
  function quad(color, a, b, c, d) {
    const i = vertices.length / 3
    tint.setHex(color)
    vertex(a)
    vertex(b)
    vertex(c)
    vertex(d)
    index.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function flat(ring, y, color, below = false) {
    const i = vertices.length / 3
    tint.setHex(color)
    const outline = ring.map(([x, z]) => {
      vertex([x, y, z])
      return new Vector2(x, z)
    })
    for (const [a, b, c] of ShapeUtils.triangulateShape(outline, [])) {
      if (below) index.push(i + a, i + b, i + c)
      else index.push(i + a, i + c, i + b)
    }
  }
  // Exterior rings run clockwise on the map. The lighter top and darker
  // undersides are visible simultaneously on the folded canopy.
  function solid(ring, low, high, color, bottom = color) {
    flat(ring, high, color)
    if (low > 0) flat(ring, low, bottom, true)
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [u, v] = ring[(i + 1) % ring.length]
      quad(color, [u, low, v], [x, low, z], [x, high, z], [u, high, v])
    }
  }
  function install() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const walls = mesh(root, geo, finish, 0, 0, 0)
    walls.userData.staticPanels = true
    walls.receiveShadow = true
  }
  return { quad, flat, solid, install }
}

// Follow the face's local x axis. Positive depth projects toward the player.
export function elevation(sheet, g) {
  const c = Math.cos(g.rotation.y),
    s = Math.sin(g.rotation.y)
  function at(x, y, z) {
    return [g.position.x + x * c + z * s, y, g.position.z - x * s + z * c]
  }
  function panel(color, l, r, b, t, d) {
    sheet.quad(color, at(l, b, d), at(r, b, d), at(r, t, d), at(l, t, d))
  }
  function jamb(color, x, b, t, front, back) {
    sheet.quad(color, at(x, b, front), at(x, b, back), at(x, t, back), at(x, t, front))
  }
  return { at, panel, jamb }
}
