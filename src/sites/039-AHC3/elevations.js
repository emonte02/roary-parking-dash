import { box } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { half, pale, silver, alloy } from '../../health-art.js'

const sand = 0xecdabe,
  spandrel = 0xc2cacf,
  fin = 0x849193
const floors = [1.83, 6.22, 10.64, 14.94, 19.24]

// The long faces have silver spandrels, paired panes and shallow blades
// just below the transoms. Carry the blades around the glazed corners.
function curtain(panel, g, width, bays, start) {
  for (const y of floors.slice(start)) {
    const h = y < 2 ? 3.34 : 2.85
    box(g, glazing, 0, y, 0.015, width, h, 0.1)
    box(g, silver, 0, y + 0.69, 0.1, width, 0.066, 0.13)
    box(g, silver, 0, y - 0.95, 0.085, width, 0.055, 0.1)
    box(g, pale, 0, y + 0.72, 0.34, width, 0.078, 0.59)
    if (y > floors[start]) {
      box(g, spandrel, 0, y - 2.13, 0.023, width, 1.41, 0.14)
      panel(g, 0xa7b0b4, 0, y - 2.13, 0.106, width, 0.026)
    }
    for (let i = 0; i <= bays; i++) box(g, fin, width * (i / bays - 0.5), y, 0.22, 0.092, h + 0.06, 0.48)
  }
  box(g, sand, 0, 21.68, 0.08, width + 0.08, 2.02, 0.26)
}

// Short return bands wrap the corner on the former drive, well above
// eye level. On the ground floor the end light extends down to a sill.
function ribbons(panel, g, width) {
  const panes = Math.round(width / 1.54)
  for (const y of floors) {
    box(g, glazing, 0, y + 0.82, 0.034, width, 0.88, 0.13)
    for (let i = 1; i < panes; i++) panel(g, silver, width * (i / panes - 0.5), y + 0.82, 0.137, 0.057, 0.89)
  }
  const pitch = width / panes
  box(g, glazing, width / 2 - pitch, 1.42, 0.036, pitch * 2, 1.61, 0.12)
  panel(g, silver, width / 2 - pitch, 1.42, 0.137, 0.057, 1.61)
  panel(g, silver, width / 2 - pitch, 2.22, 0.165, pitch * 2, 0.055)
}

// Two windows per column bay and three along the uppermost row. On
// the lawn the bottom row is just a slot above the planted canopy.
function punched(panel, g, lawn) {
  for (let floor = lawn ? 2 : 1; floor <= 4; floor++) {
    const y = 1.92 + floor * 4.34
    const slots = lawn && floor === 2
    const h = slots ? 0.54 : 1.59
    const count = floor === 4 ? 12 : 8
    for (let i = 0; i < count; i++) {
      const x = (lawn ? 1 : -1) * (1.56 + (36.6 * i) / count)
      const w = !i && !slots ? 2.84 : 1.54
      panel(g, alloy, x, y, 0.09, w, h)
      box(g, glazing, x, y, 0.103, w - 0.15, h - 0.14, 0.055)
      if (w > 2) panel(g, silver, x, y, 0.175, 0.063, h)
      box(g, fin, x - w / 2 + 0.03, y, 0.26, 0.1, h, 0.47)
      box(g, silver, x, y + h / 2, 0.26, w, 0.09, 0.47)
    }
  }
  for (const y of [5.4, 7.12, 9.72, 11.52, 14.06, 15.86, 18.4, 20.2]) {
    if (lawn && y < 9) continue
    panel(g, 0xc4b59e, lawn ? 18.45 : -18.45, y, 0.031, 36.9, 0.031)
  }
}

export function elevations(g, panel) {
  punched(panel, face(g, 0, 24.06), true)
  punched(panel, face(g, 0, 0, Math.PI), false)
  // The southwest high windows sit behind the planted canopy.
  curtain(panel, face(g, 53.36, 24.06), 32.74, 11, 2)
  box(g, spandrel, 55.35, 14.88, 24.34, 0.87, 11.59, 0.68)
  curtain(panel, face(g, 76.17, 15.55, Math.PI), 41.32, 14, 2)
  curtain(panel, face(g, 83.3, 34.88), 26.92, 9, 0)
  curtain(panel, face(g, 69.8, 31.55, -half), 6.57, 2, 0)
  for (const y of floors.slice(0, 2)) {
    box(g, glazing, 83.35, y, 15.52, 26.9, y < 2 ? 3.29 : 2.85, 0.16)
    box(g, silver, 83.35, y + 0.69, 15.22, 26.98, 0.08, 0.65)
    for (let i = 0; i <= 9; i++) box(g, fin, 69.87 + i * 2.99, y, 15.32, 0.085, 2.91, 0.53)
    box(g, glazing, 69.76, y, 19.95, 0.16, 3.03, 8.62)
    box(g, silver, 69.45, y + 0.69, 19.95, 0.64, 0.085, 8.62)
  }
  for (const y of [2.6, 4.7, 7.3, 9.15, 11.6, 13.55, 15.9, 17.86, 20.2, 22.18, 24.12])
    box(g, silver, 69.61, y, 26.72, 0.18, 0.07, 3.38)
  box(g, silver, 69.61, 17.03, 26.72, 0.17, 18.2, 0.07)
  ribbons(panel, face(g, 46.23, 0, Math.PI), 18.42)
  ribbons(panel, face(g, 55.5, 5.88, half), 11.78)
  for (const y of floors) {
    const depth = y < 2 ? 4.57 : 5.91
    box(g, glazing, -0.03, y + 0.75, 16.53 + depth / 2, 0.14, 0.93, depth)
    box(g, glazing, -4.36, y + 0.75, 11.29, 0.15, 1.08, 3.93)
  }
  // Horizontal joints turn the solid end bay into the lecture front.
  for (const y of [1.36, 3.55, 4.36, 5.96, 7.86, 8.54, 12.9, 17.25, 21.58]) {
    box(g, 0xc0b398, 46.18, y, -0.025, 18.46, 0.033, 0.03)
    box(g, 0xc0b398, 55.52, y, 5.91, 0.068, 0.033, 11.82)
    box(g, 0x9da7a9, -4.369, y, 11.31, 0.062, 0.031, 9.73)
  }
  const lobby = face(g, 55.72, 19.45, half)
  box(lobby, glazing, 0, 2.16, 0.03, 7.61, 4.17, 0.12)
  box(lobby, silver, 0, 2.63, 0.11, 7.66, 0.068, 0.14)
  for (let j = -2; j <= 2; j++) box(lobby, silver, j * 1.52, 2.16, 0.1, 0.075, 4.18, 0.16)
  // Recessed end facing the service apron, below the solid return.
  const end = face(g, 96.82, 25.21, half)
  box(end, sand, 0, 15.63, 0.02, 19.32, 14.12, 0.18)
  for (const y of floors.slice(2)) box(end, glazing, 0, y, 0.1, 17.36, 0.84, 0.09)
  for (const side of [-1, 1]) {
    for (const y of floors.slice(0, 2)) box(end, glazing, side * 7.65, y, 0.053, 3.72, 2.85, 0.14)
    box(g, pale, 95.15, 4.26, side > 0 ? 27.95 : 20.15, 3.44, 8.52, 0.12)
  }
}
