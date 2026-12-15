import { skin } from './skin.js'
import { ExtrudeGeometry, Shape, Vector2 } from 'three'
import { box, group, mesh } from '../../art.js'
import { at, origin, yaw, depth, length, store, end, elbow, returnDepth, recess } from './plan.js'

const siding = 0xe8e9e5,
  edge = 0xf7f8f4,
  sheet = 0xc8ced0,
  shade = 0x929c9d
const eave = 4.17,
  ridge = 5.43,
  half = depth / 2
const low = 3.63

const roofLevel = (z) => ridge - (Math.abs(z - half) * (ridge - eave)) / half

function roof(g, panels) {
  const slope = Math.atan((ridge - eave) / half)
  const shape = new Shape([
    new Vector2(-half, eave - 0.13),
    new Vector2(0, ridge - 0.1),
    new Vector2(half, eave - 0.13),
  ])
  const infill = new ExtrudeGeometry(shape, { depth: length, bevelEnabled: false })
  mesh(panels, infill, siding, 0, 0, half).rotation.y = Math.PI / 2
  for (const s of [-1, 1]) {
    const z = half + (s * half) / 2,
      mid = (eave + ridge) / 2
    const width = (half + 0.26) / Math.cos(slope)
    box(g, sheet, length / 2, mid - 0.065, z, length + 0.36, 0.13, width).rotation.x = s * slope
    for (const x of [-0.16, length + 0.16])
      box(g, edge, x, mid - 0.078, z, 0.09, 0.19, width).rotation.x = s * slope
    box(g, edge, length / 2, eave - 0.075, half + s * (half + 0.15), length + 0.42, 0.2, 0.1)
  }
  box(g, edge, length / 2, ridge, half, length + 0.47, 0.07, 0.29)
}

function cover(g) {
  // The longer northern run turns back at the open southeast work pad.
  function span(to, a, b) {
    const width = to - length
    box(g, sheet, length + width / 2, low - 0.066, (a + b) / 2, width, 0.132, b - a)
    box(g, edge, to, low - 0.1, (a + b) / 2, 0.12, 0.24, b - a)
    box(g, shade, to - 0.24, low - 0.21, (a + b) / 2, 0.14, 0.22, b - a)
    box(g, edge, length + width / 2, low - 0.105, b, width, 0.23, 0.13)
    box(g, 0xb7b2a6, length + width / 2, 0, (a + b) / 2, width, 0.15, b - a)
  }
  span(end + 0.15, -0.13, returnDepth)
  span(elbow + 0.13, returnDepth, depth + 0.12)
  box(g, edge, (length + end) / 2, low - 0.1, -0.13, end - length + 0.3, 0.22, 0.1)
  for (const v of [0.2, 6.25, returnDepth, 18.4, depth - 0.18]) {
    box(g, edge, elbow - 0.16, 1.68, v, 0.16, 3.36, 0.16)
    box(g, shade, (length + elbow) / 2, low - 0.23, v, elbow - length, 0.23, 0.1)
  }
  box(g, edge, length + 0.36, 1.68, depth - 0.18, 0.16, 3.36, 0.16)
  // Knee braces and folded gutters visible from the southeast.
  for (const v of [returnDepth, 18.4, depth - 0.18]) {
    box(g, edge, elbow - 0.16, 3.02, v - 0.36, 0.1, 1.02, 0.1).rotation.x = -Math.PI / 4
    box(g, shade, elbow - 0.16, 0.15, v, 0.25, 0.3, 0.25)
  }
  box(g, 0x56605e, (length + store) / 2, 1.68, 0.181, store - length, 3.36, 0.026)
  box(g, siding, (length + store) / 2, 1.73, 0.085, store - length, 3.46, 0.17)
  box(g, shade, (elbow + store) / 2, 1.73, returnDepth - 0.075, store - elbow, 3.46, 0.15)
}

export function sculpture(root, plant) {
  const g = group(root, origin[0], 0, origin[1])
  g.rotation.y = yaw
  box(g, siding, length / 2, 2.04, half, length - 2 * recess, 4.08, depth - 2 * recess)
  box(
    g,
    siding,
    (store + end) / 2,
    1.77,
    returnDepth / 2,
    end - store - 2 * recess,
    3.54,
    returnDepth - 2 * recess,
  )
  const panels = group(g)
  roof(g, panels)
  cover(g)
  services(g)
  skin(panels, fans, roofLevel)
  plant(0, ...at(15.85, 26.05), 5.35)
}

// The two runs of rooftop equipment are staggered across the ridge.
// Fan grilles and screen rails share the door panel draw.
const fans = [
  [14.6, 3.1, 5.89],
  [37.3, 3.15, 5.89],
  [22.4, 14.9, 6.38],
  [37.2, 18.35, 6.38],
]
function services(g) {
  for (const [u, v, top] of fans) {
    // Seat the entire curb, including its downhill edge, into the metal deck.
    const bottom = roofLevel(v) - 0.18
    box(g, 0x868d8b, u, (bottom + top - 1) / 2, v, 2.32, top - 1 - bottom, 1.43)
    box(g, 0xa8b0b1, u, top - 0.5, v, 2.15, 1, 1.7)
    box(g, 0xc2c7c4, u, top - 0.044, v, 2.19, 0.088, 1.75)
  }
  for (const [x, z] of [
    [27, 3.5],
    [29.6, 8.1],
    [29.9, 13.1],
    [29.9, 16.3],
    [33.4, 17.6],
  ]) {
    const h = roofLevel(z)
    box(g, shade, x, h + 0.31, z, 0.33, 0.83, 0.33)
    box(g, 0x616966, x, h + 0.71, z, 0.45, 0.13, 0.45)
  }
  // Small projecting shelter below the two wall packs on the south wall.
  box(g, 0x858c89, 36.94, 1.17, depth + 0.89, 5.1, 2.34, 1.74)
  box(g, edge, 36.94, 2.4, depth + 0.9, 5.32, 0.17, 1.91).rotation.x = 0.055
  box(g, 0xa1a7a5, 13.16, 0.59, depth + 0.59, 2.57, 1.18, 1.18)
  box(g, 0xc4c9c6, 13.16, 1.2, depth + 0.59, 2.7, 0.12, 1.25)
  for (const u of [31.6, 40, 44.7]) {
    box(g, 0x52595a, u, 3.27, depth + 0.12, 0.34, 0.24, 0.25)
    box(g, 0xe4e1c9, u, 3.19, depth + 0.205, 0.28, 0.073, 0.16)
  }
  for (const u of [11.6, 14.65, 34.12, 39.74, 44.05]) {
    box(g, 0xdba336, u, 0.57, depth + 2.05, 0.136, 1.14, 0.136)
    box(g, 0xffdc7a, u, 1.08, depth + 2.05, 0.142, 0.08, 0.142)
  }
}
