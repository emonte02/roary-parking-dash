import { box, cyl, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { elevations, lightwell } from './elevations.js'
import { grounds } from './grounds.js'
import { RDB, piers, portico, low, high, east, north, lake, gate, rear } from './plan.js'

const shell = 0xf4eada,
  limestone = 0xe8dcc9,
  coping = 0xfff8ec
const ochre = 0xcb7d28,
  brass = 0xe5a554,
  steel = 0x606b73
const slate = 0x837c70,
  silver = 0xc8c6bc,
  stone = 0xd4bda4
const half = Math.PI / 2
const soffit = 4.12

// Keep the gray field of each roof inside its thin ivory lip. The slab
// layers step independently of the lower walls and arcade supports.
function slab(p, x, z, u, v, h, bottom = soffit, color = shell) {
  const ring = rect(x, z, u, v)
  mass(p, ring, bottom, h - 0.18, color)
  mass(p, rect(x - 0.1, z - 0.1, u + 0.1, v + 0.1), h - 0.18, h - 0.04, coping)
}

// The west and south roof form one continuous ring. Pass over the joins
// between the boxes below without drawing a white seam through the roof.
function roof(p, x, z, u, v, h) {
  mass(p, rect(x, z, u, v), h - 0.04, h, slate)
}

function volumes(p) {
  for (const ring of RDB) mass(p, ring, 0, soffit, limestone)
  for (const ring of piers) mass(p, ring, 0, soffit, shell)
  slab(p, 737.75, 473, 797.4, 499.15, 14.8)
  slab(p, 797.4, 479.4, 817.2, 499.15, high)
  slab(p, 791.75, 499.15, 817.2, 520, high)
  slab(p, 785.25, 520, 817.2, 526.9, high)
  slab(p, 798.65, 526.9, 817.2, 540.4, high)
  slab(p, 737.75, 499.15, 749.5, 568.85, low)
  slab(p, 749.5, 526, 785.25, 537.45, low)
  slab(p, 778.3, 537.45, 785.25, 568.85, low)
  slab(p, 785.25, 526.9, 798.65, 568.85, low)
  slab(p, 798.65, 540.4, 812.15, 573.65, low)
  slab(p, 737.75, 568.85, 798.65, 580.25, low)
  roof(p, 738, 473.24, 797.18, 498.89, 14.8)
  roof(p, 797.4, 472.12, 826.7, 498.9, high)
  roof(p, 791.98, 498.9, 826.7, 513.88, high)
  roof(p, 791.98, 513.88, 816.95, 520.23, high)
  roof(p, 785.48, 520.23, 816.95, 526.65, high)
  roof(p, 798.9, 526.65, 816.95, 540.17, high)
  roof(p, 738, 499.15, 749.26, 580.01, low)
  roof(p, 749.26, 526.24, 785.21, 537.21, low)
  roof(p, 778.54, 537.21, 785.21, 569.09, low)
  roof(p, 785.21, 526.9, 798.4, 569.09, low)
  roof(p, 798.4, 540.4, 811.91, 573.42, low)
  roof(p, 749.26, 569.09, 798.4, 580.01, low)
  // Roof service housings and deep return over the southeast stair.
  box(p, 0xb3ab9e, 747.3, 15.67, 486, 3.2, 1.65, 7.5)
  box(p, silver, 747.3, 16.57, 486, 3.5, 0.18, 7.85)
  box(p, 0x938a7c, 793.85, 10.58, 554.1, 9.35, 0.84, 54.75)
  box(p, slate, 793.85, 11.05, 554.1, 8.95, 0.12, 54.35)
}

// Each entrance has a continuous lintel, a central opening and separately
// glazed outer pairs. Leave the open door width clear at shoulder height.
function doors(g, groups = 3, open = true) {
  const width = groups * 2.38
  if (groups === 1 && open)
    for (const side of [-1, 1]) box(g, limestone, 1.47 * side, 2.06, 0, 0.56, 4.12, 0.26)
  box(g, shell, 0, 3.29, 0, width + 0.34, 1.66, 0.34)
  for (let i = 0; i < groups; i++) {
    const x = (i - (groups - 1) / 2) * 2.38
    if (!open || Math.abs(x) > 0.1) {
      box(g, glazing, x, 1.28, 0.075, 2.22, 2.56, 0.16)
      box(g, silver, x, 1.28, 0.19, 0.1, 2.56, 0.095)
      box(g, steel, x, 1.08, 0.25, 0.58, 0.065, 0.09)
    }
    box(g, glazing, x, 2.91, 0.185, 2.2, 0.71, 0.1)
  }
  for (let i = 0; i <= groups; i++) box(g, coping, 2.38 * (i - groups / 2), 1.66, 0.2, 0.17, 3.32, 0.24)
  box(g, coping, 0, 2.5, 0.21, width, 0.12, 0.19)
  box(g, stone, 0, 3.38, 0.2, width + 0.35, 0.1, 0.27)
}

function porticoAndTower(p) {
  // A full-height white roof plane over the terrace, returned on the
  // north. Round piers carry the outside edge down to grade.
  slab(p, 797.4, 471.9, 826.89, 479.4, high, 13.38)
  slab(p, 817.2, 479.4, 826.89, 514.1, high, 13.38)
  mass(p, rect(797.4, 473, 825.45, 479.4), soffit, 9.4, shell)
  mass(p, rect(817.2, 479.4, 825.45, 499.15), soffit, 9.4, shell)
  box(p, 0xb1b9b7, 822.05, 13.33, 506.61, 9.69, 0.1, 14.87)
  box(p, stone, 826.94, 13.57, 493, 0.1, 0.18, 42.2)
  for (const z of portico) {
    cyl(p, brass, 826, 6.69, z, 0.52, 13.38)
    cyl(p, 0xb58148, 826, 13.26, z, 0.56, 0.22)
    cyl(p, stone, 826, 0.21, z, 0.56, 0.42)
  }
  for (const x of [800.8, 813.4]) cyl(p, brass, x, 6.69, 473.15, 0.51, 13.38)
  for (const z of [480.4, 493]) cyl(p, steel, 825.84, 8.75, z, 0.21, 9.26)
  for (const x of [807.1, 819.7]) cyl(p, steel, x, 8.75, 472.96, 0.21, 9.26)
  // High square reading tower behind the open railing.
  slab(p, 802.15, 476.5, 821.5, 495.85, 24.29, 9.4, ochre)
  roof(p, 802.4, 476.75, 821.25, 495.6, 24.29)
  for (let i = 0; i < 4; i++) {
    const g = face(p, 811.825, 486.175, i * half)
    box(g, coping, 0, 23.88, 9.92, 20.02, 0.42, 0.65)
    box(g, shell, 0, 22.22, 10.22, 15.7, 0.78, 1.2)
    box(g, glazing, 0, 18.56, 9.74, 14.3, 6.25, 0.17)
    for (let j = -2; j <= 2; j++) box(g, steel, j * 3.58, 18.32, 10.04, 0.33, 6.95, 0.53)
    for (const y of [16.95, 20.9]) box(g, silver, 0, y, 9.89, 14.3, 0.09, 0.1)
    for (let j = -1.5; j <= 1.5; j++) box(g, glazing, j * 3.58, 10.99, 9.77, 1.35, 3.1, 0.21)
  }
  for (const g of [face(p, 825.45, 486.1, half), face(p, 811.6, 473, Math.PI)]) {
    box(g, limestone, 0, 9.38, 0.08, 26.2, 0.27, 0.39)
    for (const y of [9.62, 10.47]) box(g, silver, 0, y, 0.04, 26.1, 0.077, 0.088)
    for (let i = -12; i <= 12; i++) box(g, silver, 1.06 * i, 10.04, 0.04, 0.042, 0.85, 0.045)
  }
  const g = face(p, 825.45, 486.7, half)
  box(g, stone, 0, 4.16, 0.07, 25.1, 0.14, 0.24)
  // Shallow reveals below the soffit and the folded lip above each
  // entry pair keep the doors readable under the portico.
  for (const z of [500.2, 504.35, 508.5, 512.65]) {
    box(p, 0x8d9798, 822.32, 13.266, z, 9.1, 0.032, 0.05)
    box(p, coping, 823.4, 13.25, z, 0.48, 0.07, 0.19)
  }
  // Four distinct relief medallions on the current Avenue elevation.
  for (const [i, c] of [0x363868, 0xa35238, 0x81733a, 0x733c46].entries()) {
    const x = (i - 1.5) * 6.22
    for (const [r, d, paint] of [
      [1.03, 0.12, steel],
      [0.96, 0.2, 0xbba479],
      [0.89, 0.26, c],
      [0.55, 0.32, 0xbaa16b],
    ])
      cyl(g, paint, x, 6.31, d, r, 0.13).rotation.x = half
    // Low relief in the colors of the four discs. The marks are simplified.
    for (const side of [-1, 1]) {
      box(g, c, x + side * 0.16, 6.34, 0.403, 0.26, 0.4, 0.056).rotation.z = side * 0.22
      for (let j = -2; j <= 2; j++)
        box(
          g,
          0xe4c48a,
          x + 0.72 * side * Math.cos(j * 0.46),
          6.31 + 0.72 * Math.sin(j * 0.46),
          0.34,
          0.082,
          0.072,
          0.04,
        )
    }
  }
}

function entrances(p) {
  for (const g of [face(p, 817.2, east, half), face(p, 791.75, east, -half)]) {
    doors(g)
    lightwell(g, 9, 8.26, 8.64, 6)
    box(g, shell, 0, 8.64, 0.29, 0.52, 8.4, 0.39)
  }
  const outside = face(p, 817.2, east, half)
  label(outside, 'RAFAEL DÍAZ-BALART HALL', 0, 3.78, 0.255, 5.95, 0.46, 0, null, '#46382c', 'Georgia')
  label(outside, 'COLLEGE OF LAW', -5.07, 2.54, 0.085, 2.3, 0.36, 0, null, '#46382c')
  for (const z of [502.54, 510.26]) {
    box(p, steel, 817.29, 2.03, z, 0.22, 0.78, 0.15)
    box(p, coping, 817.43, 2.03, z, 0.12, 0.63, 0.12)
  }
  const n = face(p, north, 473, Math.PI)
  doors(n)
  lightwell(n, 4.8, 8.05, 8.3, 4)
  box(n, coping, 0, 10.8, 1.9, 5.26, 0.48, 4.1)
  box(n, 0x94a5a3, 0, 10.53, 1.9, 5.1, 0.08, 3.89)
  for (const s of [-1, 1]) cyl(n, steel, s * 2.32, 5.32, 3.45, 0.16, 10.64)
  for (const g of [face(p, 737.75, lake, -half), face(p, 749.5, lake, half)]) doors(g, 1)
  for (const g of [face(p, gate, 529.4, Math.PI), face(p, gate, 537.45)]) doors(g, 1)
  const s = face(p, rear, 580.25)
  doors(s, 1, false)
  box(s, coping, 0, 3.68, 1.04, 5.3, 0.29, 2.28)
  for (const x of [-2.25, 2.25]) cyl(s, steel, x, 1.82, 1.9, 0.115, 3.64)
}

export function law(root, plant, wings, mainFaces) {
  volumes(root)
  porticoAndTower(root)
  entrances(root)
  elevations(root)
  grounds(root, plant)
}
