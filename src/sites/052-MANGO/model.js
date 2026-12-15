import { box, cyl, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { MANGO, columns, eastPiers, lobby, roof } from './plan.js'
import { lawn } from './garden.js'

const panel = 0xf0ebdf,
  shade = 0xa8a69d,
  white = 0xf3f1e9,
  frame = 0x375060,
  seal = 0x536772
const pi = Math.PI
const soffit = 4.52,
  top = 25.43

// Keep long windows at corners and along the two returns into the
// curtain wall. The small windows use separate hoods above the glazing.
function offices(g, width, bays, sun) {
  for (let j = 0; j < 5; j++) {
    const y = 6.54 + 3.87 * j
    for (const [x, w] of bays) {
      const wide = w > 2.75,
        h = wide ? 2.52 : 2.05
      box(g, frame, x, y, 0.024, w + 0.086, h + 0.086, 0.065)
      box(g, glazing, x, y, 0.074, w, h, 0.067)
      if (wide) box(g, seal, x, y, 0.134, 0.065, h, 0.109)
      if (sun && j > 0) box(g, 0x718086, x, y + h / 2 - 0.085, 0.31, w + 0.13, 0.127, 0.64)
    }
    box(g, 0xb7b4ad, width / 2, y - 1.52, 0.009, width, 0.053, 0.022)
  }
}
const bayRow = (count, first, pitch, width) =>
  Array.from({ length: count }, (_, i) => [first + i * pitch, width])
function officeWalls(root) {
  const sw = face(root, 832.88, 478.18)
  offices(
    sw,
    12.37,
    [
      [1.87, 3.49],
      [5.41, 1.61],
      [8.73, 1.61],
      [11.41, 1.88],
    ],
    true,
  )
  const bevel = face(root, 845.25, 478.18, Math.atan2(3.24, 3.9))
  offices(bevel, 5.07, [[1.9, 3.68]], true)
  const se = face(root, 864.45, 478.18)
  offices(se, 31.76, [[2.19, 3.97], ...bayRow(7, 6.08, 3.31, 1.7), [29.86, 3.64]], true)
  const west = face(root, 832.88, 445.31, -pi / 2)
  offices(west, 32.87, [[1.91, 3.68], ...bayRow(8, 5.11, 3.24, 1.65), [31.09, 3.38]], true)
  const north = face(root, 890.97, 445.31, pi)
  offices(
    north,
    58.09,
    [
      [1.81, 3.49],
      ...bayRow(6, 5.37, 3.35, 1.76),
      [24.16, 3.68],
      [45.45, 3.51],
      [49.46, 1.72],
      [52.75, 1.72],
      [56.37, 3.28],
    ],
    false,
  )
  const east = face(root, 896.21, 478.18, pi / 2)
  offices(east, 27.93, [[1.94, 3.65], ...bayRow(7, 5.32, 3.33, 1.73)], true)
  // Continuous return at the east end, visible from the joint with Ryder.
  const corner = face(root, 896.21, 450.25, pi / 2 + Math.atan2(5.24, 4.94))
  offices(corner, 7.2, [[2.43, 3.89]], false)
}

function curtain(g, width, sun) {
  const height = top - soffit - 0.16
  box(g, glazing, width / 2, soffit + height / 2, 0.022, width, height, 0.19)
  for (let i = 0; i <= 8; i++) box(g, frame, (width * i) / 8, soffit + height / 2, 0.14, 0.062, height, 0.122)
  for (let i = 0; i <= 15; i++) {
    const y = soffit + (i * height) / 15
    box(g, frame, width / 2, y, 0.16, width, 0.085, 0.16)
    if (sun && i > 0) box(g, 0x263c45, width / 2, y + 0.078, 0.47, width + 0.11, 0.091, 0.67)
  }
  for (const x of [0, width]) box(g, white, x, soffit + height / 2, 0.12, 0.18, height, 0.35)
  box(g, shade, width / 2, soffit, 0.24, width, 0.4, 0.55)
}
function storefront(g, w, doors) {
  const count = Math.round(w / 1.56)
  box(g, glazing, w / 2, 2.1, 0.046, w, 4.16, 0.1)
  for (let i = 0; i <= count; i++) box(g, seal, (i * w) / count, 2.1, 0.114, 0.062, 4.19, 0.091)
  for (const y of [0.16, 2.74, 3.89]) box(g, seal, w / 2, y, 0.139, w, 0.079, 0.083)
  for (const x of doors) {
    box(g, frame, x, 1.4, 0.17, 2.64, 2.76, 0.16)
    box(g, glazing, x, 1.4, 0.263, 2.46, 2.55, 0.068)
    box(g, white, x, 1.4, 0.316, 0.058, 2.57, 0.079)
    for (const s of [-1, 1]) box(g, white, x + s * 0.157, 1.2, 0.386, 0.041, 0.79, 0.058)
  }
}
function shops(root) {
  mass(root, MANGO[0], 0, soffit, shade)
  const [a, b] = lobby
  const entrance = face(root, a, 474.04)
  storefront(entrance, b - a, [6.68, 9.72])
  box(entrance, 0x7b8787, 7.67, 3.84, 1.82, 15.47, 0.24, 3.89)
  box(entrance, 0xa2adab, 7.67, 3.92, 3.76, 15.57, 0.43, 0.114)
  const west = face(root, 832.9, 474.66)
  storefront(west, 15.46, [5.62])
  label(west, 'COLLEGE OF BUSINESS', 7.3, 3.27, 0.149, 6.82, 0.48, 0, null)
  const east = face(root, 865, 474.66)
  storefront(east, 25.89, [4.92, 15.63, 22.37])
  label(east, 'MANGO', 4.86, 3.39, 0.195, 2.75, 0.55, 0, null)
  storefront(face(root, 890.89, 474.66, pi / 2), 29.21, [6.24, 13.6, 22.2])
  storefront(face(root, 890.89, 445.45, pi), 57.99, [13.12, 33.66, 41])
  storefront(face(root, 832.9, 445.45, -pi / 2), 29.21, [11.5, 23.92])
  for (const x of columns) {
    cyl(root, panel, x, soffit / 2, 477.86, 0.436, soffit)
    cyl(root, shade, x, 0.223, 477.86, 0.47, 0.446)
  }
  for (const z of eastPiers) cyl(root, panel, 895.68, soffit / 2, z, 0.468, soffit)
}
export function mango(root, plant) {
  shops(root)
  mass(root, roof, soffit, top, panel)
  mass(root, roof, top, top + 0.2, white)
  officeWalls(root)
  curtain(face(root, lobby[0], 474.94), lobby[1] - lobby[0], true)
  curtain(face(root, 864.45, 445.31, pi), 15.3, false)
  // White mechanical spine above the horizontal parapet, set back from
  // all four sides. The eastern shade blades bridge across the chamfer.
  box(root, 0xd9dcd8, 863.51, 27.92, 459.48, 50.63, 4.69, 8.16)
  box(root, white, 863.51, 30.32, 459.48, 50.95, 0.19, 8.51)
  for (const x of [849.6, 855, 868.5, 882.21]) {
    box(root, shade, x, 26.5, 463.64, 1.83, 1.66, 0.17)
    for (let j = 0; j < 5; j++) box(root, seal, x, 25.86 + j * 0.306, 463.8, 1.72, 0.087, 0.14)
  }
  for (let j = 0; j < 17; j++) box(root, white, 893.67, 25.91, 446.24 + j * 1.96, 5.42, 0.65, 0.15)
  box(root, white, 891.04, 25.69, 461.66, 0.19, 0.48, 32.52)
  lawn(root, plant)
}
