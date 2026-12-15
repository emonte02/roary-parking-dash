import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LOD,
  Mesh,
  MeshLambertMaterial,
  ShapeUtils,
  SRGBColorSpace,
  Vector2,
} from 'three'

// A shared sheet for the windscreen, pale stucco courses and poolside inlays.
export const screen = [2, 2, 252, 148]
export const stucco = [262, 4, 245, 165]
export const tiles = [2, 157, 245, 25]
export const warning = [2, 192, 170, 26]
export const deep = [2, 225, 165, 26]
export const shallow = [181, 225, 165, 26]

let finish
function material() {
  const m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide, alphaTest: 0.36 })
  if (typeof document === 'undefined') return m
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const g = canvas.getContext('2d')
  function paint(color, ...rect) {
    g.fillStyle = color
    g.fillRect(...rect)
  }
  paint('#fff', 258, 0, 254, 256)
  paint('#fff', 0, 153, 258, 103)
  paint('#424c4e', 0, 72, 256, 80)
  for (let x = 1; x < 256; x += 9) paint('#202a34', x, 0, 2, 151)
  for (const y of [1, 10, 68, 141]) paint('#16202b', 0, y, 256, 4)
  for (let x = 0; x < 256; x += 24) paint('#7e9fb1', x, 156, 1.4, 28)
  for (let x = 260; x < 511; x += 49) paint('#cdc7ba', x, 0, 1, 174)
  for (const y of [65, 122]) paint('#d2ccc0', 258, y, 254, 1.3)
  for (let i = 0; i < 2800; i++) {
    const v = Math.sin(i * 745.8)
    paint('#0000000f', 263 + 242 * Math.abs(v), 170 * Math.abs(Math.sin(137 * i)), 1, 1)
  }
  g.fillStyle = '#152336'
  g.font = 'bold 22px sans-serif'
  g.textAlign = 'center'
  g.fillText('NO DIVING', 87, 213)
  g.fillText('5 FT 6 IN', 84, 246)
  g.fillText('3 FT 3 IN', 263, 246)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  m.map = map
  return m
}

export const at = ([x, z], y) => [x, y, z]
export const mix = ([x, z], [u, v], t) => [x + (u - x) * t, z + (v - z) * t]
export const distance = ([x, z], [u, v]) => Math.hypot(x - u, z - v)

// Local right and forward axes for an arbitrary run of wall or furniture.
export function frame([x, z], [u, v]) {
  const length = Math.hypot(u - x, v - z)
  const c = (u - x) / length,
    s = (v - z) / length
  return (a, b = 0) => [x + c * a - s * b, z + s * a + c * b]
}

export function panels() {
  const positions = [],
    colors = [],
    uv = [],
    indices = [],
    barriers = []
  const tint = new Color()
  function vertex(p, u, v) {
    positions.push(...p)
    colors.push(tint.r, tint.g, tint.b)
    uv.push(u / 512, 1 - v / 256)
  }
  function face(color, a, b, c, d, [u, v, w, h] = [446, 212, 2, 2]) {
    tint.setHex(color)
    const i = positions.length / 3
    vertex(a, u, v + h)
    vertex(b, u + w, v + h)
    vertex(c, u + w, v)
    indices.push(i, i + 1, i + 2)
    if (d) {
      vertex(d, u, v)
      indices.push(i, i + 2, i + 3)
    }
  }
  function wall(color, a, b, low, high, pattern) {
    face(color, at(a, low), at(b, low), at(b, high), at(a, high), pattern)
  }
  function flat(color, ring, y, hole) {
    const offset = positions.length / 3
    tint.setHex(color)
    function points(list) {
      return list.map(([x, z]) => {
        vertex([x, y, z], 447, 213)
        return new Vector2(x, z)
      })
    }
    for (const [a, b, c] of ShapeUtils.triangulateShape(points(ring), hole ? [points(hole)] : [])) {
      indices.push(offset + a, offset + c, offset + b)
    }
  }
  function barrier([x, z], [u, v], low, high) {
    barriers.push([(x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z), Math.atan2(z - v, u - x), low, high])
  }
  // Vertical faces and top. Add a soffit where the underside is exposed.
  function block(color, a, b, width, low, high, bottom = false) {
    const f = frame(a, b),
      w = width / 2,
      l = distance(a, b)
    const ring = [f(0, -w), f(l, -w), f(l, w), f(0, w)]
    for (let i = 0; i < 4; i++) wall(color, ring[i], ring[(i + 1) % 4], low, high)
    flat(color, ring, high)
    if (bottom) flat(color, ring, low)
  }
  function install(root, range) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const mesh = new Mesh(geo, (finish ??= material()))
    mesh.userData.staticPanels = true
    mesh.userData.barriers = barriers
    mesh.receiveShadow = mesh.castShadow = true
    if (!range) root.add(mesh)
    else {
      const lod = new LOD()
      lod.position.set(938, 1, 780)
      mesh.position.copy(lod.position).negate()
      lod.addLevel(mesh, 0)
      lod.addLevel(new Group(), range, 0.05)
      root.add(lod)
    }
  }
  return { face, flat, wall, block, barrier, install }
}
