import { courts } from './courts.js'
import { grounds } from './grounds.js'
import { screen } from './screens.js'
import { box, combine, cyl, group, label, labelPanel, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { glazing } from '../../materials.js'
import {
  blade,
  canopy,
  curve,
  drum,
  enclosure,
  fan,
  lowerFan,
  gym,
  inset,
  north,
  oldCourt,
  original,
  portico,
  south,
  track,
  west,
  WRC,
} from './plan.js'

const chalk = 0xf3f0e5,
  buff = 0xebe2cc,
  stone = 0xc6bfb0,
  grey = 0x84817a,
  red = 0xac3e34
const aluminum = 0xdbded7,
  charcoal = 0x35424a,
  teal = 0x276072

// Run from the viewer's left to right. Positive local Z faces outdoors.
function along(root, a, b) {
  const [x, z] = a,
    [u, v] = b
  const g = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
  g.span = Math.hypot(x - u, z - v)
  return g
}

function panel(g, color, x, y, z, w, h) {
  return mesh(g, labelPanel, color, x, y, z, w, h)
}

function windows(g, bottom, top, cols, rows, finish = aluminum, depth = 0.04) {
  const w = g.span,
    h = top - bottom,
    y = (bottom + top) / 2
  box(g, glazing, 0, y, depth, w, h, 0.1)
  for (let i = 0; i <= cols; i++) panel(g, finish, w * (i / cols - 0.5), y, depth + 0.09, 0.095, h)
  for (let j = 0; j <= rows; j++) panel(g, finish, 0, bottom + (j * h) / rows, depth + 0.1, w, 0.095)
}

function roof(p, r, base, h, wall, finish) {
  mass(p, r, base, h - 0.14, wall)
  mass(p, r, h - 0.14, h, finish)
}

function volumes(p) {
  for (const r of WRC) {
    if (r === enclosure) continue
    mass(p, r, 0, 3.9, r === drum ? red : r === WRC[0] ? chalk : buff)
  }
  roof(p, blade, 3.9, original, chalk, grey)
  roof(p, rect(772, 598, 800.4, 633.4), 3.9, oldCourt, chalk, grey)
  roof(p, drum, 3.9, 6.73, red, stone)
  mass(p, lowerFan, 3.9, 8.55, buff)
  // Lower seam between the two roof fields visible from the street reveal.
  mass(
    p,
    [
      [729.7, 642.9],
      [730.1, 645.4],
      [772, 633.4],
      [772, 630.2],
    ],
    3.9,
    8.68,
    grey,
  )
  roof(p, fan, 8.55, track, buff, 0xf7f5ed)
  roof(p, rect(772, 633.4, 786, 645.2), 3.9, 11.6, buff, chalk)
  roof(p, rect(772, 645.2, 826, 674.6), 3.9, gym, buff, 0xf9f9ef)
  mass(
    p,
    [
      [757, 674.5],
      [755, 684],
      [755, 694],
      [775, 694],
      [775, 684],
      [773, 674.5],
    ],
    3.9,
    13.75,
    teal,
  )
  roof(p, portico, 13.75, canopy, stone, chalk)
}

// Shallow, walkable entrance recesses. No continuation past the back wall.
function entrance(g) {
  const width = 2.8
  box(g, charcoal, 0, 3.2, 0, width, 0.96, 0.28)
  panel(g, teal, 0, 3.2, 0.15, width, 0.78)
  box(g, aluminum, 0, 2.7, 0.09, width + 0.3, 0.11, 0.21)
  for (const s of [-1, 1]) {
    box(g, aluminum, 1.43 * s, 1.95, 0.07, 0.14, 3.9, 0.24)
    box(g, glazing, 1.37 * s, 1.34, -0.6, 0.08, 2.68, 1.2)
    box(g, aluminum, 1.31 * s, 1.15, -0.84, 0.13, 0.72, 0.065)
  }
  box(g, glazing, 0, 1.94, -3.25, 2.8, 3.88, 0.15)
  box(g, stone, 0, 3.8, -1.55, 2.8, 0.17, 3.2)
}

function recreation(p) {
  const end = along(p, [713.6, 589.5], west[0])
  windows(end, 4.52, 7.94, 5, 2)
  cyl(p, stone, 713, 1.95, 590.1, 0.37, 3.9)
  for (let i = 1; i < west.length; i++) {
    const a = west[i - 1],
      b = west[i],
      g = along(p, a, b)
    windows(g, 4.52, 7.94, i === 1 ? 9 : 7, 2)
    box(g, chalk, 0, 4.22, 0.13, g.span + 0.04, 0.6, 0.36)
    box(g, stone, 0, 8, 0.09, g.span + 0.04, 0.19, 0.32)
    if (i !== 2) cyl(p, stone, a[0] + 0.53, 1.95, a[1] + 0.5, 0.4, 3.9)
  }
  const fin = face(p, 707, 600.9, -Math.PI / 2)
  box(fin, red, 0, 5.12, -0.9, 1.16, 10.24, 3)
  box(fin, red, -0.54, 4.84, -0.2, 0.37, 9.68, 2.46)
  box(fin, 0xb4c6c1, 0, 7.44, 0.69, 1.35, 7.52, 0.19)
  label(fin, 'REC · CENTER', 0, 7.17, 0.8, 6.4, 1.02, 0, null, '#534b3d').rotation.z = -Math.PI / 2
  label(fin, 'FIU', 0, 10.64, 0.8, 1.15, 0.7, 0, null, '#162f4a', 'Georgia')
  // The red blade pierces the glass band. A second, shorter return
  // anchors its south end above the recessed ground-level glazing.
  box(p, red, 709.4, 4.65, 628, 0.27, 9.3, 1.25)
  windows(along(p, [717.2, 606.6], [719.6, 623.6]), 0.2, 3.9, 9, 2)
  windows(along(p, [725, 606.6], [717.2, 606.6]), 0.18, 3.9, 4, 2)
  windows(along(p, [771.9, 605], [735.4, 605]), 0.15, 3.9, 19, 2)
  windows(along(p, [771.9, 606.6], [732, 606.6]), 4.42, 7.94, 22, 2)
  windows(along(p, [725.5, 606.6], [716.7, 606.6]), 4.48, 7.92, 5, 2)
  box(p, stone, 738, 4.04, 604.7, 13.5, 0.29, 3.87)
  entrance(face(p, north, 605, Math.PI))
  label(p, 'WELLNESS & RECREATION CENTER', 738, 4.1, 602.72, 12.8, 0.84, Math.PI, '#27404a')
  box(p, chalk, 738, 4.59, 604.64, 13.6, 0.13, 3.96)
  box(p, charcoal, 738, 4.1, 602.84, 12.9, 0.84, 0.18)
  // Continue the soffit east over the recessed two-storey window wall.
  box(p, stone, 758.02, 4.07, 604.88, 27.5, 0.36, 3.58)
  for (const x of [745.4, 754.1, 762.8, 771.5]) cyl(p, stone, x, 1.95, 603.64, 0.27, 3.9)
  for (const x of [737.3, 739.55]) {
    box(p, aluminum, x, 1.44, 604.84, 0.1, 2.88, 0.12)
    box(p, aluminum, x - 1.11, 1.05, 604.75, 0.63, 0.068, 0.065)
  }
  for (const i of [4, 5, 6, 7, 8, 9, 10, 11]) {
    const g = along(p, drum[i], drum[i + 1])
    if (i === 5 || i === 10) windows(g, 0.12, 3.45, 1, 2)
    panel(g, 0x85352d, 0, 5.93, 0.02, g.span, 0.055)
  }
  // Set-back glass on the inner return of the elevated west wing.
  windows(along(p, [716.7, 606.6], [713.6, 589.5]), 4.53, 7.94, 11, 2)
  for (const [z, x, w] of [
    [594, 710.94, 6.45],
    [598, 711.35, 7.14],
    [605, 712.14, 8.5],
    [612, 713.1, 9.3],
    [619, 714, 9.32],
  ])
    box(p, stone, x, 3.78, z, w, 0.27, 0.22)
  const base = along(p, [708.9, 627.6], [712.7, 641.3])
  box(base, red, 0, 4.53, 0, base.span, 9.06, 0.38)
  for (const x of [-4, -1.8, 0.4, 2.6, 4.8]) panel(base, charcoal, x, 6.7, 0.21, 1.55, 0.89)
  windows(along(p, [712.7, 641.3], [728, 636.9]), 0.34, 3.72, 8, 2)
}

function expansion(p) {
  for (let i = 0; i < curve.length - 1; i++) {
    const g = along(p, curve[i], curve[i + 1])
    windows(g, 4.38, 13.16, 4, 3)
    screen(g, i)
    windows(along(p, inset[i], inset[i + 1]), 0.14, 3.9, 4, 2)
    box(g, buff, -g.span / 2, 1.96, -0.48, 0.62, 3.92, 1.08)
  }
  box(p, buff, 746, 1.95, 684.6, 0.86, 3.9, 0.79)
  windows(along(p, inset.at(-1), [755, 679.5]), 0.12, 3.9, 4, 2)
  windows(along(p, [755, 684], [755, 694]), 0.12, 13.62, 5, 8)
  windows(along(p, [775, 694], [775, 684]), 0.12, 13.62, 5, 8)
  windows(along(p, [755, 694], [763.6, 694]), 0.12, 3.9, 5, 2)
  windows(along(p, [766.4, 694], [775, 694]), 0.12, 3.9, 5, 2)
  windows(along(p, [755, 694], [775, 694]), 3.9, 13.7, 11, 6)
  for (const x of [756.2, 762.05, 767.95, 773.8]) {
    // The collision index uses the midpoint of a cylinder. Split at
    // the transom to put the lower obstacle near its actual foot.
    for (const [start, end] of [
      [0, 3.9],
      [3.9, 13.8],
    ]) {
      const y = (start + end) / 2
      cyl(p, aluminum, x, y, 695.02 + y * 0.146, 0.25, (end - start) * 1.011).rotation.x = 0.145
    }
  }
  entrance(face(p, south, 694))
  // The side link is recessed from the projecting end of the last
  // screen. Its deep blue spandrels wrap onto the glazed entrance.
  for (const g of [along(p, [745.7, 685.1], [748.6, 681.9]), along(p, [748.6, 681.9], [756, 687])]) {
    box(g, teal, 0, 11.13, 0.065, g.span + 0.07, 4.8, 0.22)
    windows(g, 9.65, 12.57, Math.ceil(g.span / 1.55), 1, 0x849b9f, 0.18)
    box(g, stone, 0, 8.6, 0.17, g.span, 0.16, 0.43)
  }
  windows(along(p, [755, 679.5], [755, 684]), 0.16, 8.45, 3, 4)
  windows(along(p, [747.8, 679.5], [755, 679.5]), 3.9, 8.55, 5, 2)
  for (const h of [3.07, 4.04, 8.67, 12.5]) {
    box(p, aluminum, 765, h, 694.19, 20.42, 0.135, 0.25)
    for (const x of [754.82, 775.18]) box(p, aluminum, x, h, 689, 0.23, 0.135, 10.48)
  }
  for (const x of [755, 758.65, 762.29, 767.71, 771.35, 775])
    box(p, aluminum, x, 6.86, 694.13, 0.13, 13.72, 0.25)
  for (const x of [762.95, 767.05]) {
    box(p, aluminum, x, 1.45, 694.17, 0.1, 2.89, 0.1)
    box(p, aluminum, x, 1.08, 694.26, 0.74, 0.08, 0.09)
  }
  box(p, chalk, 765, 14.21, 697.95, 24, 0.65, 0.17)
  for (let i = 0; i < 8; i++) panel(p, stone, 754.5 + i * 3, 14.21, 698.045, 0.038, 0.61)
  windows(along(p, [775, 684], [773, 674.5]), 0.15, 13.65, 5, 8)
}

export function wellnessCenter(root, plant) {
  const site = group(root)
  volumes(site)
  recreation(site)
  expansion(site)
  courts(site)
  grounds(site, plant)

  // The service lane looks across several campus batch boundaries.
  // Draw the irregular shells, flat trim and paving together. Leave
  // boxes and columns in the shared batches for the walking index.
  const finish = group(site)
  const parts = []
  site.traverse((part) => {
    if (
      part.isMesh &&
      !part.material.map &&
      (part.geometry === labelPanel || part.geometry.type === 'ExtrudeGeometry')
    )
      parts.push(part)
  })
  for (const part of parts) finish.attach(part)
  combine(finish)
}
