import { box, combine, group } from '../../art.js'
import { glazing } from '../../materials.js'
import { cx, cz, DM, hallRoof, maisonColumns } from './plan.js'
import { mass, face, coffers, concrete, bronze } from '../../core-art.js'
import { sand, doorway, portals, ribbon, switchback, skyLounge } from './details.js'
import { approaches } from './grounds.js'

const roof = 0x99958c
const sides = [-1, 1]

// Work in wing axes. Positive Z always points out towards the end stair.
// Width, inner and outer faces, half-width at the stair and bottom of soffit.
const floors = [
  [19, 10.8, 32.8, 0, 4],
  [21.4, 9.55, 38.85, 4.25, 8.05],
  [24, 9.35, 41.45, 6.55, 12.1],
]
function classroom(g, curves) {
  portals(g)
  switchback(g, curves)
  for (const [index, [x, back, z, gap, y]] of floors.entries()) {
    const front = gap ? 32.8 : z
    const finish = index === 0 ? sand : concrete
    const step = index === 0 ? 1.4 : 1.5
    // Leave the stair well open. The spandrel and the inset ribbon glazing
    // return around the corners rather than continuing across the recess.
    const slab = (color, h, height, inset = 0) => {
      box(g, color, 0, h, (back + front) / 2, 2 * (x - inset), height, front - back - 2 * inset)
      if (gap)
        for (const s of sides)
          box(
            g,
            color,
            (s * (x + gap)) / 2,
            h,
            (front + z) / 2 - inset,
            x - gap - 2 * inset,
            height,
            z - front,
          )
    }
    slab(finish, y + step / 2, step)
    slab(glazing, y + step + 1.33, 2.66, 0.13)
    ribbon(g, curves, x, back, z, gap, y, step)
    if (index === 2) {
      slab(concrete, 16.46, 1.04)
      slab(roof, 17.025, 0.09, 0.22)
      box(g, concrete, 0, 16.47, 35.85, 13.1, 1.02, 6.1)
      box(g, roof, 0, 17.03, 35.8, 13.06, 0.08, 5.92)
    }
  }
  // Third floor bears on the square columns. Fourth projects again on
  // all three sides. Keep coffers off the view through the central notch.
  for (const s of sides) {
    box(g, 0x736f6a, s * 2.15, 17.42, 34.3, 3.02, 0.76, 1.62)
    box(g, 0xcbcac2, s * 2.15, 17.87, 34.3, 3.17, 0.16, 1.78)
    coffers(g, 12.8 * s, 35.82, 17.1, 5.94, 8.02)
    coffers(g, 15.25 * s, 40.13, 17.35, 2.58, 12.07)
    for (const y of [8.05, 12.1]) coffers(g, (y < 10 ? 20.2 : 22.7) * s, 24.2, 2.4, 29, y - 0.03)
  }
}

function lectureHalls(root, shell) {
  for (const [i, ring] of DM.entries()) {
    if (i < 2) mass(shell, ring, 0, 4.04, sand)
    else {
      const top = i === 4 ? 5 : 7.65
      mass(shell, ring, 0, top, sand)
      const outline = i === 2 ? hallRoof : ring
      mass(shell, outline, top, top + 0.5, concrete)
      // Set the slot windows back between the fluted concrete returns.
      for (let j = 0; j < outline.length; j++) {
        const [x, z] = outline[j],
          [u, v] = outline[(j + 1) % outline.length]
        const width = Math.hypot(u - x, v - z)
        if (width < 4 || (x === u && Math.abs(x - cx) < 12)) continue
        const wall = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x) + Math.PI)
        if (i !== 4) {
          box(wall, glazing, 0, 6.32, 0.035, width - 0.74, 1.43, 0.13)
          box(wall, bronze, 0, 7.04, 0.07, width - 0.7, 0.105, 0.21)
          for (let k = 1; k < width / 1.6; k++)
            box(wall, bronze, -width / 2 + k * 1.6, 6.36, 0.12, 0.087, 1.5, 0.16)
        }
        box(wall, 0xc59862, 0, top - 0.32, 0.02, width, 0.1, 0.1)
        for (const s of sides) box(wall, 0xe4ba7e, s * (width / 2 - 0.27), top / 2, 0.036, 0.18, top, 0.145)
      }
    }
  }
}

function court(g, curves) {
  skyLounge(g, curves)
  // The open galleries return on all four sides. The small roof is well
  // above the lecture halls and leaves a long rectangular opening in plan.
  for (const s of sides) {
    for (const y of [4, 8.05, 12.1, 16.15]) {
      box(g, concrete, 0, y + 0.68, 6.98 * s, 25.9, 1.36, 5.38)
      box(g, concrete, 11.08 * s, y + 0.68, 0, 3.78, 1.36, 8.6)
      if (y < 16) box(g, glazing, 0, y + 2.57, 10.21 * s, 25.9, 2.55, 1.2)
    }
    for (const t of sides) box(g, concrete, 9.48 * s, 8.15, 4.62 * t, 0.6, 16.3, 0.6)
  }
  box(g, 0xb4d3d9, 0, 16.98, 0, 18.6, 0.18, 8.64)
  for (let i = -8; i <= 8; i++) box(g, concrete, 1.16 * i, 16.89, 0, 0.14, 0.43, 8.84)
  for (let i = -3; i <= 3; i++) box(g, concrete, 0, 16.9, i * 1.08, 18.6, 0.4, 0.14)
}

export function deuxiemeMaison(root, plant) {
  const shell = group(root)
  lectureHalls(root, shell)
  const g = group(root, cx, 0, cz)

  for (const [x, z] of maisonColumns) {
    box(root, concrete, x, 4.08, z, 0.62, 8.16, 0.62)
    box(root, 0x887969, x, 7.76, z, 0.7, 0.12, 0.7)
  }
  const curves = group(shell, cx, 0, cz)
  approaches(g, curves, plant)
  for (const yaw of [0, Math.PI]) classroom(face(g, 0, 0, yaw), face(curves, 0, 0, yaw))
  court(g, curves)
  // Back wall and side returns of the portico below the east lecture room.
  const portico = face(g, 29, 0, Math.PI / 2)
  box(portico, sand, 0, 5.72, 2.25, 7.1, 3.9, 4.5)
  coffers(portico, 0, 2.25, 7.1, 4.45, 3.8)
  doorway(portico, 0, 0)
  for (const s of sides) box(portico, glazing, 2.35 * s, 1.83, 0.06, 2.14, 3.55, 0.12)
  for (const s of sides) box(portico, concrete, 3.77 * s, 3.84, 4.5, 0.55, 7.68, 0.36)
  combine(shell)
}
