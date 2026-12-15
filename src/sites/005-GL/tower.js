import { ExtrudeGeometry, Shape } from 'three'
import { box, group, label, mesh, white } from '../../art.js'
import { glazing } from '../../materials.js'
import { concrete, face, windowGrid } from '../../core-art.js'

export const stone = 0xe8e1d4
const ash = 0xc9c3b8
const shadow = 0x615e56
const pi = Math.PI

// A shallow segmental opening. The same profile forms the deep mall vaults,
// the punched lights in the wings and the heads of the upper window groups.
const profile = new Shape()
profile.moveTo(-0.5, 0)
profile.bezierCurveTo(-0.22, 4 / 3, 0.22, 4 / 3, 0.5, 0)
profile.lineTo(0.5, 1.32)
profile.lineTo(-0.5, 1.32)
profile.closePath()
const head = new ExtrudeGeometry(profile, { depth: 1, bevelEnabled: false, curveSegments: 12 })

export function arch(g, x, spring, z, width, rise, depth, finish = stone) {
  mesh(g, head, finish, x, spring, z, width, rise, depth)
}

function letters(g, y, z) {
  label(g, 'FIU', 0.06, y - 0.09, z, 6.75, 3.1, 0, null, '#bc8b42', 'Georgia')
  label(g, 'FIU', 0, y, z + 0.03, 6.75, 3.1, 0, null, '#10264b', 'Georgia')
}

// White projecting bays have four stacked lights across, with one
// uninterrupted double-height light immediately below the upper row.
function screen(g, arched) {
  box(g, white, 0, 28.65, -1.42, 10.6, 21.7, 2.84)
  windowGrid(g, 0, 24.12, 0.08, 9.2, 9.2, 4, 4, white, 0.54)
  if (arched) {
    for (const side of [-1, 1]) {
      box(g, glazing, 3.45 * side, 31.15, 0.08, 1.75, 4.28, 0.2)
      box(g, shadow, 3.57 * side, 35.71, 0.08, 0.81, 0.81, 0.2)
    }
    windowGrid(g, 0, 32.62, 0.09, 4.05, 7.38, 2, 2, 0x999f9e, 0.1)
    arch(g, 0, 35.34, 0.19, 4.18, 0.99, 0.37, white)
  } else {
    windowGrid(g, 0, 31.14, 0.08, 9.2, 4.3, 4, 1, white, 0.54)
    windowGrid(g, 0, 34.72, 0.08, 9.2, 1.82, 4, 1, white, 0.54)
    for (const y of [30.85, 31.44]) box(g, 0x949995, 0, y, 0.19, 9, 0.07, 0.1)
  }
  for (const side of [-1, 1]) box(g, glazing, side * 5.32, 31.15, -1.4, 0.14, 4.3, 1.55)
}

function broadFace(root, side) {
  const g = face(root, 1171.9, 509.6 + side * 19.42, side < 0 ? pi : 0)
  for (const x of [-14.45, 0, 14.45]) screen(group(g, x), true)
  letters(g, 37.84, 0.12)
  for (const s of [-1, 1]) {
    const x = s * 7.22
    box(g, 0xafa994, x, 33.2, -1.95, 3.9, 11.8, 1.75)
    box(g, stone, x, 22.75, -1.3, 3.85, 12.1, 2.3)
    for (let i = 0; i < 4; i++) box(g, glazing, x, 21.1 + i * 4.48, i < 2 ? -0.14 : -1.04, 1.75, 1.87, 0.19)
    box(g, stone, 21.85 * s, 22.4, -2.45, 4.05, 12.9, 3.68)
    for (let i = 0; i < 2; i++) box(g, glazing, 21.85 * s, 21.1 + i * 4.48, -0.55, 1.68, 1.81, 0.17)
  }
}

function portal(root, side) {
  const g = face(root, 1171.9 + side * 34.6, 509.6, (side * pi) / 2)
  // The glazing and name beam are at the back of the vault. Leave the
  // entire volume between the spring and the mall paving open to the sky end.
  windowGrid(g, 0, 10.6, -5.31, 9.05, 6.93, 10, 5, 0x6a6255, 0.075)
  box(g, ash, 0, 7.02, -5.08, 9.13, 0.91, 0.48)
  label(g, 'STEVEN AND DOROTHEA GREEN LIBRARY', 0, 7.06, -4.82, 8.74, 0.54, 0, null, '#302e2c')
  arch(g, 0, 11.74, -5.27, 9.04, 2.04, 4.94, ash)
  box(g, ash, 0, 15.34, -2.81, 9.04, 1.91, 4.96)
  box(g, stone, 0, 17.06, -3.18, 10.7, 1.58, 4.03)
  box(g, stone, 0, 27.36, -5.52, 10.58, 19.46, 5.59)
  screen(g, false)
  letters(g, 37.87, 0.12)
  for (const s of [-1, 1]) {
    box(g, stone, s * 2.32, 16.08, -1.2, 4.63, 3.48, 0.38)
    box(g, glazing, s * 2.32, 15.84, -0.97, 1.72, 1.77, 0.18)
    box(g, stone, s * 4.88, 7.19, -2.78, 0.77, 14.38, 5.01)
    box(g, stone, s * 7.51, 17.65, -2.95, 5.14, 22.94, 4.8)
    box(g, ash, s * 7.51, 33.03, -6.67, 5.14, 7.9, 3.86)
    for (let i = 0; i < 6; i++) {
      box(g, glazing, s * 7.18, 10.16 + i * 4.57, i < 5 ? -0.51 : -4.69, 1.7, 1.76, 0.18)
    }
    // Solid stair towers sit behind the shallow side wings. Small openings
    // on two faces distinguish them from the larger punched windows.
    box(g, 0xd9d2c3, s * 12.44, 22.32, -8.22, 5.05, 32.2, 5.79)
    for (let i = 0; i < 7; i++) {
      const y = 9.2 + i * 4.28
      box(g, shadow, s * 12.44, y, -5.28, 0.76, 0.78, 0.12)
      box(g, shadow, s * 15, y, -8.22, 0.12, 0.78, 0.76)
    }
  }
}

export function tower(root) {
  // The tall volume sits over the mall. A much lower T-shaped storey
  // connects it to the portal overlooking the water.
  box(root, stone, 1171.9, 15.28, 471.68, 32.42, 5.91, 26.4)
  for (const side of [-1, 1]) {
    const flank = face(root, 1171.9 + side * 16.21, 471.68, (side * pi) / 2)
    for (let j = -2; j <= 2; j++) box(flank, glazing, j * 4.83, 15.2, 0.07, 1.87, 1.94, 0.19)
  }
  box(root, stone, 1171.9, 15.28, 490.22, 48.44, 5.91, 11.22)
  box(root, stone, 1171.9, 15.28, 456.52, 38.8, 5.91, 9.42)
  for (const side of [-1, 1]) {
    box(root, stone, 1171.9 + side * 14.58, 15.28, 448.06, 19.36, 5.91, 7.6)
  }
  box(root, stone, 1171.9, 12.42, 509.6, 58.04, 11.43, 39.63)
  box(root, 0xc9c2b2, 1171.9, 27.09, 509.6, 53.1, 19.6, 33.32)
  box(root, concrete, 1171.9, 37.06, 509.6, 53.38, 0.37, 33.52)
  box(root, ash, 1171.9, 39.34, 503.88, 21.2, 4.5, 20.92)
  for (const s of [-1, 1]) {
    box(root, concrete, 1171.9 + s * 7.24, 40.55, 495.7, 5.45, 2.78, 5.4)
    broadFace(root, s)
    portal(root, s)
  }
  box(root, 0x918b80, 1171.9, 42.7, 507.5, 0.12, 3.66, 0.12)
}
