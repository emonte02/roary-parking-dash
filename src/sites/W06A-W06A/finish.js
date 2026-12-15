import * as T from 'three'
import { mesh } from '../../art.js'
import { back, cabinet, ends, posts } from './plan.js'

// One small local sheet for the wire screen and the surfaces visible through it.
// The thin strands fade to a faint tint as the screen recedes.
function finish() {
  const data = new Uint8Array(512 * 256 * 4)
  function fill(x, y, w, h, rgb, alpha = 255) {
    for (let row = y; row < y + h; row++)
      for (let i = (row * 512 + x) * 4, end = i + w * 4; i < end; i += 4) {
        data[i] = rgb >> 16
        data[i + 1] = rgb >> 8
        data[i + 2] = rgb
        data[i + 3] = alpha
      }
  }
  // Exterior backing behind the rail, with high dark vents, shadow under
  // the beam, a light service panel and the shaded strip below the seat.
  fill(0, 0, 512, 96, 0xd2d1c8)
  fill(0, 0, 512, 17, 0x62636a)
  for (let x = 8; x < 490; x += 97) {
    fill(x, 58, 82, 34, 0x121922)
    for (let j = 60; j < 92; j += 4) fill(x, j, 82, 1, 0x29333c)
  }
  fill(219, 1, 35, 83, 0x777d81)
  fill(221, 2, 31, 80, 0xe5e6e3)
  fill(224, 33, 3, 2, 0x454e58)
  fill(0, 86, 512, 10, 0x404652)

  // White piping on the navy returns, louvred south grille and cabinet doors.
  fill(0, 96, 512, 64, 0x25354b)
  fill(3, 99, 59, 56, 0xe4e5de)
  fill(4, 100, 57, 54, 0x25354b)
  fill(71, 104, 44, 48, 0x848b94)
  fill(74, 107, 38, 42, 0x151d26)
  for (let y = 112; y < 148; y += 8) fill(74, y, 38, 3, 0xb2b6b3)
  fill(120, 96, 64, 64, 0xc3cacf)
  fill(150, 98, 1, 60, 0x686f75)
  fill(146, 122, 2, 7, 0x555c62)
  fill(120, 154, 64, 3, 0x76838a)
  fill(190, 96, 322, 64, 0x354864)
  fill(190, 96, 322, 3, 0x213042)
  fill(190, 154, 322, 6, 0x1b2637)
  for (let x = 196; x + 53 <= 512; x += 60) {
    fill(x, 138, 53, 13, 0x1d2837)
    for (let y = 141; y < 151; y += 3) fill(x, y, 53, 1, 0x455668)
  }
  // Use the end of the same row for the slab and roof, with room for filtering.
  fill(480, 0, 32, 48, 0xbebbb2)
  fill(480, 48, 32, 48, 0xd7e0e2)
  for (let x = 0; x < 512; x += 3) fill(x, 160, 1, 96, 0x172738, 52)
  for (let y = 160; y < 256; y += 3) fill(0, y, 512, 1, 0x172738, 52)

  const map = new T.DataTexture(data, 512, 256)
  map.colorSpace = T.SRGBColorSpace
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide, transparent: true, forceSinglePass: true })
}

let material
export function panels(root) {
  const points = [],
    uv = [],
    indices = []
  function wall([x, z], [u, v], low, high, left, bottom, right, top) {
    const i = points.length / 3
    points.push(x, low, z, u, low, v, u, high, v, x, high, z)
    for (const [a, b] of [
      [left, bottom],
      [right, bottom],
      [right, top],
      [left, top],
    ])
      uv.push(a / 512, b / 256)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  const [[west, n], , [east, s]] = back
  wall([east + 0.015, s], [east + 0.015, n], 0.08, 2.81, 3, 2, 478, 93)
  wall([west - 0.015, n], [west - 0.015, s], 0.08, 2.81, 192, 97, 510, 158)
  for (const [, , [x, south], [, north]] of ends)
    wall([x + 0.015, south], [x + 0.015, north], 0.08, 2.58, 1, 97, 65, 158)
  wall([273.48, 392.57], [273.87, 392.57], 2.03, 2.48, 69, 102, 117, 154)
  const [[left], , [right, z]] = cabinet
  wall([left + 0.01, z + 0.01], [right - 0.01, z + 0.01], 0.14, 2.01, 122, 98, 182, 158)

  function sheet(x, z, u, v, westY, eastY, row) {
    const i = points.length / 3
    points.push(x, westY, z, x, westY, v, u, eastY, v, u, eastY, z)
    for (let j = 0; j < 4; j++) uv.push(496 / 512, row / 256)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  // Meet W06H paving at the rear and infield clay at the screen.
  sheet(272, 370, 276, 393, 0.056, 0.062, 24)
  sheet(272.8, 370.05, 275.85, 392.95, 3.04, 3.04, 72)
  // Draw the see-through net after the opaque panels in this same mesh.
  wall([276, posts[0]], [276, posts.at(-1)], 0.26, 2.82, 2, 163, 510, 253)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const surface = mesh(root, geo, (material ??= finish()), 0, 0, 0)
  surface.receiveShadow = true
  surface.userData.staticPanels = true
}
