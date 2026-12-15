import {
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  ShapeUtils,
  SRGBColorSpace,
  Vector2,
} from 'three'
import { mesh } from '../../art.js'

// Original, small repeating details. The frame shadow, overlapping sliding
// rails and partial blinds stay legible at walking distance in one draw.
const white = [237, 229, 8, 8]
export const door = [2, 130, 64, 124]
export const vent = [82, 134, 86, 68]
export const light = [180, 135, 48, 56]
export const slider = (index) => [2 + 128 * (index % 2), 2, 124, 124]

function swatches() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  function paint(color, x, y, w, h) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  paint('#ffffff', 0, 0, 256, 256)
  for (const x of [0, 128]) {
    paint('#fffdf3', x, 0, 128, 128)
    for (const edge of [x + 8, x + 67]) {
      paint('#263633', edge, 8, 53, 111)
      paint(edge === x + 8 ? '#344445' : '#415453', edge + 2, 14, 51, 105)
      paint('#64726a', edge + 2, 14, 2, 105)
      paint('#c1c4b7', edge - 3, 8, 2, 110)
      paint('#737b71', edge, 115, 53, 4)
    }
    if (x) {
      for (let i = 0; i < 10; i++) {
        paint('#889484', x + 10, 15 + 5 * i, 51, 4)
        paint('#606d62', x + 10, 19 + 5 * i, 51, 1)
      }
    }
    paint('#a9ae9e', x + 65, 7, 2, 114)
    paint('#e3e4d6', x + 62, 63, 3, 14)
    paint('#a6a892', x + 5, 120, 118, 2)
  }
  paint('#ebe6cb', 0, 128, 68, 128)
  paint('#2d3431', 6, 134, 56, 122)
  paint('#375154', 8, 138, 52, 116)
  paint('#456164', 10, 141, 48, 110)
  paint('#d2cbb2', 53, 187, 4, 16)
  paint('#f6ecd7', 45, 197, 12, 2)
  paint('#222f32', 33, 168, 2, 2)
  paint('#ada98d', 80, 132, 90, 73)
  for (let i = 0; i < 12; i++) paint('#4d5751', 86, 138 + i * 5, 78, 3)
  paint('#474741', 178, 133, 52, 60)
  paint('#fff5d1', 184, 147, 40, 35)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return new MeshLambertMaterial({ map: texture, vertexColors: true })
}

let finish
export function surfaces(root) {
  const vertices = [],
    colors = [],
    uv = [],
    indices = [],
    tint = new Color()
  function vertex(point, u, v) {
    vertices.push(...point)
    colors.push(tint.r, tint.g, tint.b)
    uv.push(u / 256, 1 - v / 256)
  }
  function quad(color, a, b, c, d, [x, y, w, h] = white) {
    const i = vertices.length / 3
    tint.setHex(color)
    vertex(a, x, y + h)
    vertex(b, x + w, y + h)
    vertex(c, x + w, y)
    vertex(d, x, y)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function flat(color, ring, y) {
    const i = vertices.length / 3
    tint.setHex(color)
    const outline = ring.map(([x, z]) => {
      vertex([x, y, z], 240, 232)
      return new Vector2(x, z)
    })
    for (const [a, b, c] of ShapeUtils.triangulateShape(outline, [])) indices.push(i + a, i + c, i + b)
  }
  function wall(x, z, direction) {
    const a = (direction * Math.PI) / 2,
      c = Math.cos(a),
      s = Math.sin(a)
    const at = (u, y, d) => [x + c * u + s * d, y, z - s * u + c * d]
    function panel(color, u, y, d, w, h, tile) {
      const l = u - w / 2,
        r = u + w / 2,
        b = y - h / 2,
        t = y + h / 2
      quad(color, at(l, b, d), at(r, b, d), at(r, t, d), at(l, t, d), tile)
    }
    function ledge(color, u, y, d, w, back = 0) {
      quad(color, at(u - w / 2, y, d), at(u + w / 2, y, d), at(u + w / 2, y, back), at(u - w / 2, y, back))
    }
    return { at, panel, ledge }
  }
  function geometry() {
    const geo = new BufferGeometry()
    for (const [key, values, n] of [
      ['position', vertices, 3],
      ['color', colors, 3],
      ['uv', uv, 2],
    ])
      geo.setAttribute(key, new Float32BufferAttribute(values, n))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return geo
  }
  function install() {
    const skin = mesh(root, geometry(), (finish ??= swatches()), 0, 0, 0)
    skin.userData.staticPanels = true
    skin.receiveShadow = true
  }
  return { wall, quad, flat, install, geometry }
}

// A single unit reveal for both sash widths. The paired windows themselves
// stay on the permanent skin when the small returns drop out at distance.
export function windowFrames(root) {
  const matrices = []
  function add(point, direction, width) {
    const m = new Matrix4().makeRotationY((direction * Math.PI) / 2)
    m.elements[0] *= width
    m.elements[2] *= width
    matrices.push(m.setPosition(...point))
  }
  function install() {
    const template = surfaces(root)
    const { panel, ledge, at } = template.wall(0, 0, 0)
    for (const sign of [-1, 1]) {
      const u = sign * 0.47,
        a = sign > 0 ? 0.03 : 0.095,
        b = 0.125 - a
      template.quad(0xbeb69f, at(u, -0.61, a), at(u, -0.61, b), at(u, 0.61, b), at(u, 0.61, a))
      panel(0xfffef4, sign * 0.49, 0, 0.095, 0.04, 1.22)
    }
    ledge(0xfffefa, 0, -0.61, 0.145, 1.07)
    panel(0xf7f3e3, 0, -0.632, 0.145, 1.07, 0.044)
    panel(0xfffef9, 0, 0.596, 0.095, 1.02, 0.046)
    const frames = new InstancedMesh(template.geometry(), (finish ??= swatches()), matrices.length)
    matrices.forEach((m, i) => frames.setMatrixAt(i, m))
    frames.userData.lodRange = [0, 56]
    root.add(frames)
  }
  return { add, install }
}
