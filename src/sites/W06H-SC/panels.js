import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'
import { mesh } from '../../art.js'
import { paint } from './paint.js'

let surface, wire
function material() {
  if (surface) return surface
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  paint(canvas.getContext('2d'))
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return (surface = new MeshLambertMaterial({ map, vertexColors: true, side: DoubleSide, alphaTest: 0.42 }))
}

// The field and stand share one opaque draw, including cutouts in the
// railings. Keep the physical screens in the same coordinates as their art.
export function panels(root, net = false) {
  const xyz = [],
    colors = [],
    uv = [],
    indices = [],
    barriers = []
  const ink = new Color()
  function quad(c, a, b, e, f) {
    const n = xyz.length / 3
    xyz.push(...a, ...b, ...e, ...f)
    const textured = Array.isArray(c)
    ink.setHex(textured ? 0xffffff : c)
    const [x, y, w, h] = textured ? c : [1008, 1008, 0, 0]
    for (const [u, v] of [
      [x, y],
      [x, y + h],
      [x + w, y + h],
      [x + w, y],
    ]) {
      colors.push(ink.r, ink.g, ink.b)
      uv.push(u / 1024, 1 - v / 1024)
    }
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function flat(c, x, z, u, v, y) {
    quad(c, [x, y, z], [x, y, v], [u, y, v], [u, y, z])
  }
  function panel(c, [x, z], [u, v], low, high, solid = false) {
    quad(c, [x, high, z], [x, low, z], [u, low, v], [u, high, v])
    if (solid)
      barriers.push([(x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z), Math.atan2(z - v, u - x), low, high])
  }
  // Back printed fabric with an offset opaque face on the outside.
  function backed(c, a, b, low, high, reverse) {
    panel(c, a, b, low, high, true)
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      k = 0.048 / Math.hypot(dx, dz)
    const offset = ([x, z]) => [x + k * dz, z - k * dx]
    panel(reverse, offset(b), offset(a), low, high)
  }
  function install() {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    // Use ordinary mip filtering for fine strands. A hard alpha test
    // leaves only the knots at the distance of the bleachers.
    const mat = material()
    if (net && !wire)
      wire = new MeshLambertMaterial({
        map: mat.map,
        side: DoubleSide,
        transparent: true,
        forceSinglePass: true,
        opacity: 0.31,
        depthWrite: false,
      })
    const o = mesh(root, g, net ? wire : mat, 0, 0, 0)
    o.userData.staticPanels = true
    o.receiveShadow = true
    o.userData.barriers = barriers
  }
  return { quad, flat, panel, backed, install }
}
