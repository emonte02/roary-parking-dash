import {
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
} from 'three'
import { box, mesh } from '../../art.js'
import { front, back, returnDoor, length, depth, west, east, rear, recess, chamfer } from './plan.js'

// One tiny repeating strip. Filter the seams in the distance instead of
// submitting hundreds of narrow ribs and shutter slats to the phone.
const plain = 0,
  folded = 1,
  rolled = 2,
  paving = 3
function finish() {
  const pixels = new Uint8Array(128 * 16 * 4)
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 128; x++) {
      const row = Math.floor(y / 4)
      let light = 1
      if (row === folded) light = x < 5 ? 0.56 : x < 10 ? 1 : 0.88 + 0.04 * Math.cos((x * Math.PI) / 16)
      if (row === rolled) light = x < 14 ? 0.38 : 0.57 + 0.43 * (x / 128)
      if (row === paving && x < 2) light = 0.55
      const p = 4 * (y * 128 + x)
      pixels.fill(Math.round(255 * light), p, p + 3)
      pixels[p + 3] = 255
    }
  const map = new DataTexture(pixels, 128, 16)
  map.wrapS = RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.needsUpdate = true
  return new MeshLambertMaterial({ map, vertexColors: true })
}

const material = finish()
const hem = 0xd4dbd5,
  shadow = 0x445250,
  hardware = 0x9baca9

export function finishWestTwo(g, roofs, ends) {
  const xyz = [],
    uv = [],
    rgb = [],
    faces = []
  const tint = new Color()
  // Each quad has its own normal and an independent falloff into shade.
  function panel(a, b, c, d, color, strip = plain, repeats = 1, shade = 1, base = 1, farRepeat = repeats) {
    const start = xyz.length / 3
    xyz.push(...a, ...b, ...c, ...d)
    const v = (strip + 0.5) / 4
    uv.push(0, v, repeats, v, farRepeat, v, 0, v)
    const bright = tint.setHex(color).multiplyScalar(base).toArray()
    const dark = tint.setHex(color).multiplyScalar(shade).toArray()
    rgb.push(...bright, ...bright, ...dark, ...dark)
    faces.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }

  function facade(x0, x1, z, sign, top, doors) {
    const plane = (x, y, out = 0) => [x, y, z + sign * out]
    function patch(color, a, b, bottom, h, out = 0, shade = 1, base = 1) {
      if (sign < 0) [a, b] = [b, a]
      panel(
        plane(a, bottom, out),
        plane(b, bottom, out),
        plane(b, h, out),
        plane(a, h, out),
        color,
        plain,
        1,
        shade,
        base,
      )
    }
    function field(a, b, bottom = 0) {
      patch(0xc4c1ac, a, b, bottom, top, 0, 0.49, 1 - (0.51 * bottom) / top)
      if (!bottom) patch(0x837f70, a, b, 0, 0.25, 0.01, 0.82)
    }

    let start = x0
    for (const [x, w] of doors) {
      const a = x - w / 2,
        b = x + w / 2,
        shutter = w > 2.5,
        h = shutter ? 3.04 : 2.18
      field(start, a)
      field(a, b, h)
      start = b
      // Fold both jambs into the recess and close the head below the lintel.
      for (const s of [-1, 1]) {
        const edge = s < 0 ? a : b
        const outer = s === sign ? -recess : 0,
          inner = -recess - outer
        panel(
          plane(edge, 0, outer),
          plane(edge, 0, inner),
          plane(edge, h, inner),
          plane(edge, h, outer),
          hardware,
          plain,
          1,
          0.42,
        )
        patch(hem, Math.min(edge, edge + s * 0.067), Math.max(edge, edge + s * 0.067), 0, h, 0.022)
      }
      const v = Math.min(z, z - sign * recess)
      panel([a, h, v], [b, h, v], [b, h, v + recess], [a, h, v + recess], shadow)
      patch(hem, a - 0.105, b + 0.105, h, h + 0.08, 0.03)
      patch(shadow, a - 0.105, b + 0.105, h - 0.025, h, 0.021)
      patch(0x2c383a, a, b, 0, h, -recess + 0.003)
      if (shutter) {
        const left = x - sign * (w / 2 - 0.08),
          right = 2 * x - left,
          face = -recess + 0.015
        panel(
          plane(right, 0.12, face),
          plane(right, h - 0.11, face),
          plane(left, h - 0.11, face),
          plane(left, 0.12, face),
          0x98a6a4,
          rolled,
          21,
        )
        patch(0x697571, a + 0.06, b - 0.06, 0.09, 0.22, face + 0.01)
        patch(shadow, x - 0.21, x + 0.21, 0.45, 0.52, face + 0.02)
      } else {
        const pair = w > 1.5
        for (const side of pair ? [-1, 1] : [1]) {
          const l = pair && side > 0 ? x : a + 0.05,
            r = pair && side < 0 ? x : b - 0.05
          patch(0x607675, l + 0.012, r - 0.012, 0.09, h - 0.055, -0.18, 0.61)
          patch(hardware, l + 0.025, r - 0.025, 0.1, 0.26, -0.166)
          const pull = side > 0 ? l + 0.12 : r - 0.12
          patch(shadow, pull - 0.046, pull + 0.046, 0.9, 1.17, -0.162)
          patch(hem, pull - 0.067, pull + 0.067, 1, 1.04, -0.135)
        }
      }
      const step = z + 0.235
      panel([a, 0.082, step], [b, 0.082, step], [b, 0.082, step - 0.47], [a, 0.082, step - 0.47], hardware)
    }
    field(start, x1)
    patch(shadow, x0, x1, top - 0.14, top, 0.025)
    return patch
  }

  facade(0, west, depth, 1, 3.43, [])
  const north = facade(0, length, 0, -1, 3.43, front)
  const south = facade(east, length - chamfer, depth, 1, 3.43, back)
  facade(west, east, rear, 1, 2.98, returnDoor)
  // Interrupted groups of high lights along the back, well below the lower roof.
  for (const [patch, x, w] of [
    [north, 44.5, 1.4],
    [south, 7.98, 1.66],
    [south, 35.4, 1.9],
    [south, 40.5, 1.9],
    [south, 65.4, 1.6],
    [south, 69.5, 1.8],
    [south, 73.7, 1.8],
  ]) {
    const a = x - w / 2,
      b = x + w / 2
    patch(shadow, a, b, 1.44, 2.42, 0.026)
    patch(0x52696c, a + 0.08, b - 0.08, 1.53, 2.31, 0.04, 0.48)
    patch(hardware, x - 0.024, x + 0.024, 1.49, 2.31, 0.06)
    patch(hem, a - 0.045, b + 0.045, 1.42, 1.5, 0.08)
  }

  function corner(bottom, top, color, offset) {
    const x = length + offset,
      z = depth + offset
    panel(
      [x - chamfer, bottom, z],
      [x, bottom, z - chamfer],
      [x, top, z - chamfer],
      [x - chamfer, top, z],
      color,
      plain,
      1,
      0.78,
    )
  }
  corner(0, 3.4, 0xd4cfba, 0)
  corner(0, 0.29, 0x989487, 0.008)
  corner(3.28, 3.42, hardware, 0.012)

  // A narrow vertical seam along each gable cheek, plus the folded rake
  // above it. The end walls are blind, unlike the bank facing the court.
  for (const sign of [-1, 1]) {
    const x = sign < 0 ? -0.01 : length + 0.01
    function end(a, b, bottom, top, color, offset = 0) {
      if (sign > 0) [a, b] = [b, a]
      const u = x + sign * offset
      panel([u, bottom, a], [u, bottom, b], [u, top, b], [u, top, a], color)
    }
    const span = sign > 0 ? depth - chamfer : depth
    end(0, span, 0, 3.42, 0xd4cfba)
    end(0, span, 0, 0.3, 0x989487, 0.012)
    for (const z of [0, span - 0.18]) end(z, z + 0.18, 0, 3.48, hem, 0.024)
    for (const z of [0.22, 3.2, 6.3, span - 0.24]) end(z, z + 0.034, 0.31, 3.42, 0x9e9e91, 0.016)
    end(0, depth, 3.32, 3.46, hardware, 0.034)
    const side = x + sign * 0.145
    for (const z of [0, depth]) {
      const eave = [side, 3.46, z],
        peak = [side, 5.99, depth / 2]
      const [a, b] = (z === 0) === sign > 0 ? [eave, peak] : [peak, eave]
      panel(a, b, [side, b[1] - 0.2, b[2]], [side, a[1] - 0.2, a[2]], hem)
    }
  }

  // Put the seam spacing in metres along the ridge on each pitched sheet.
  for (const [color, a, b, near, h, far, top] of roofs) {
    panel(
      [a, top + 0.014, far],
      [b, top + 0.014, far],
      [b, h + 0.014, near],
      [a, h + 0.014, near],
      color,
      folded,
      (b - a) / 0.53,
    )
  }
  // The clipped corner has the same seam spacing as its neighbor.
  panel(
    [47.35, 4.595, 15.82],
    [74, 4.595, 15.82],
    [81.62, 5.375, 12.6],
    [47.35, 5.375, 12.6],
    0xcbd6d3,
    folded,
    26.65 / 0.53,
    1,
    1,
    (81.62 - 47.35) / 0.53,
  )

  // Expansion joints continue from under the posts to the edge of the
  // shared pavement. Shade intensifies toward the enclosed wall.
  function apron(a, b, edge, wall) {
    box(g, 0xb6b2a5, (a + b) / 2, 0, (edge + wall) / 2, b - a, 0.14, Math.abs(wall - edge))
    if (edge < wall) [a, b] = [b, a]
    panel(
      [a, 0.077, edge],
      [b, 0.077, edge],
      [b, 0.077, wall],
      [a, 0.077, wall],
      0xbdb9ad,
      paving,
      Math.abs(b - a) / 3.2,
      0.46,
    )
  }
  apron(2.05, 16.33, -11.8, 0)
  apron(16.33, 55, -2.4, 0)
  apron(55, length, -9.94, 0)
  apron(1.1, 47.35, 15.88, depth)
  apron(1.1, 8, 21.44, 15.88)
  apron(47.35, 74.1, 15.88, depth)
  apron(74.1, 83.1, 12.1, depth)
  panel(
    [74.1, 0.076, 15.88],
    [83.1, 0.076, 12.1],
    [83.1, 0.076, 12.05],
    [74.1, 0.076, 12.05],
    0xbab6aa,
    plain,
    1,
    0.74,
  )

  // The cut returns and gable ends share the plain band of the sheet.
  const start = xyz.length / 3
  xyz.push(...ends.attributes.position.array)
  rgb.push(...ends.attributes.color.array)
  for (let i = 0; i < ends.attributes.position.count; i++) {
    uv.push(0, 0.125)
    faces.push(start + i)
  }
  const geometry = new BufferGeometry()
  for (const [key, array, size] of [
    ['position', xyz, 3],
    ['color', rgb, 3],
    ['uv', uv, 2],
  ])
    geometry.setAttribute(key, new Float32BufferAttribute(array, size))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  const part = mesh(g, geometry, material, 0, 0, 0)
  part.userData.staticPanels = true
  part.userData.range = 205
  part.receiveShadow = true
  return part
}
