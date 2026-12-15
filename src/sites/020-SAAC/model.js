import { box, label, labelPanel, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { forecourt, front, halfWidth, length, opening, recess, yaw } from './plan.js'
import { garden } from './garden.js'
import { glassLettering, marker } from './signs.js'

const plaster = 0xc4ced0,
  navy = 0x111d32,
  aluminium = 0xd6d7cf,
  paving = 0xd2cdbf
const width = 2 * halfWidth

// Continuous smoked glass behind the individual white frames. Keep the
// reflection faint so the lettering is legible against a bright sky.
const tint = glazing.clone()
tint.color.setHex(0x11191d)
tint.reflectivity = 0.027

function envelope(g) {
  box(g, plaster, 0, 2.59, (length + recess) / 2, width, 5.18, length - recess)
  box(g, 0xdcdcd3, 0, 5.22, length / 2, width, 0.1, length)
  for (const s of [-1, 1]) {
    box(g, aluminium, s * (halfWidth - 0.08), 5.34, length / 2, 0.23, 0.22, length)
    box(g, plaster, (s * (width + opening)) / 4, 2.22, recess / 2, (width - opening) / 2, 4.44, recess)
    box(g, navy, s * (halfWidth - 0.92), 2.22, 0, 1.84, 4.44, 0.09)
  }
  for (const z of [0, length]) box(g, aluminium, 0, 5.34, z, width + 0.08, 0.22, 0.25)
  box(g, navy, 0, 4.84, 0.07, width, 0.81, 0.22)
  box(g, plaster, 0, 3.56, recess / 2, opening, 1.78, recess)
}

function north(g) {
  const end = face(g, 0, 0, Math.PI)
  mesh(end, labelPanel, tint, 0, 1.35, 0.015 - recess, opening, 2.66)
  for (const u of [-1.43, -0.88, 0.88, 1.43]) box(end, aluminium, u, 1.35, -0.096, 0.085, 2.64, 0.085)
  box(end, aluminium, 0, 1.07, -0.096, 0.085, 2.06, 0.085)
  for (const y of [2.1, 2.63]) box(end, aluminium, 0, y, -0.09, opening, 0.086, 0.095)
  for (const sign of [-1, 1]) {
    box(end, aluminium, 0.45 * sign, 0.15, -0.096, 0.84, 0.18, 0.08)
    box(end, 0xc5baa1, 0.12 * sign, 1.04, -0.034, 0.032, 0.33, 0.083)
    for (const x of [1.6, 5.63]) box(end, 0x212428, sign * x, 2.97, 0.092, 0.32, 0.095, 0.185)
  }
  glassLettering(end)
  label(end, 'SAAC', 0, 2.94, 0.036, 1.23, 0.52, 0, null, '#685842')
  box(end, navy, 0, 3.53, 0.54, 3.54, 0.16, 1.11).rotation.x = 0.11
  box(end, navy, 0, 3.37, 1.06, 3.54, 0.34, 0.1)
}

// Slim paired openings, interrupted by the east service doors. The dark
// reveals use the shared panel instances. A folded sill catches light below each pair.
function sides(g) {
  for (const s of [-1, 1]) {
    const wall = face(g, s * halfWidth, 0, (s * Math.PI) / 2)
    const pairs = s < 0 ? [4.6, 13.85, 23.05, 32.15, 40.75, 50.25] : [4.65, 13.95, 23.1, 41.15, 50.25]
    for (const d of pairs) {
      const u = -s * d
      for (const x of [u - 0.46, u + 0.46]) {
        mesh(wall, labelPanel, 0x646c70, x, 2.09, 0.014, 0.4, 1.86)
        mesh(wall, labelPanel, tint, x, 2.09, 0.024, 0.31, 1.76)
      }
      mesh(wall, labelPanel, aluminium, u, 1.16, 0.074, 1.42, 0.16).rotation.x = -1.1
    }
    mesh(wall, labelPanel, 0x9da6a4, (-s * length) / 2, 0.17, 0.011, length, 0.34)
    mesh(wall, labelPanel, 0xa4adae, (-s * length) / 2, 5.12, 0.011, length, 0.12)
  }
  const east = face(g, halfWidth, 0, Math.PI / 2)
  for (const [d, w] of [
    [21.4, 0.92],
    [29.3, 1.78],
    [31.4, 0.92],
  ]) {
    mesh(east, labelPanel, 0x475058, -d, 1.13, 0.019, w + 0.14, 2.24)
    mesh(east, labelPanel, 0xaebabc, -d, 1.11, 0.028, w, 2.13)
    if (w > 1) mesh(east, labelPanel, 0x545c63, -d, 1.1, 0.04, 0.026, 2.1)
    mesh(east, labelPanel, navy, -d + (w > 1 ? 0.1 : 0.32), 1, 0.045, 0.08, 0.19)
  }
  // A short awning over the paired service entrance, clear beneath.
  box(east, navy, -29.3, 2.84, 0.545, 3.55, 0.16, 1.12).rotation.x = 0.14
  box(east, 0x344666, -29.3, 2.64, 1.065, 3.55, 0.25, 0.08)
  box(east, paving, -28.85, 0, 0.55, 6.8, 0.094, 1.12)
  box(east, paving, -21.4, 0, 1.21, 1.68, 0.094, 2.44)
}

function rear(g) {
  const end = face(g, 0, length)
  mesh(end, labelPanel, tint, 0, 1.29, 0.024, 2.89, 2.5)
  for (const u of [-0.89, 0, 0.89]) box(end, aluminium, u, 1.29, 0.065, 0.08, 2.5, 0.07)
  box(end, aluminium, 0, 2.12, 0.065, 2.89, 0.08, 0.07)
  box(end, paving, -0.53, 0, 2.57, 10.45, 0.1, 5.15)
  box(end, 0xe9ebe6, 0, 3.22, 2.55, 9.4, 0.16, 5.1).rotation.x = 0.035
  for (let i = -7; i <= 7; i++)
    mesh(end, labelPanel, 0xb2bfbe, i * 0.59, 3.306, 2.55, 0.032, 5.1).rotation.x = 0.035 - Math.PI / 2
  box(end, 0x87979c, 0, 3.06, 4.78, 9.4, 0.19, 0.18)
  for (const u of [-4.42, 4.42]) box(end, aluminium, u, 1.51, 4.78, 0.15, 3.02, 0.15)
}

export function athleticAcademics(root, plant) {
  const g = face(root, front[0], front[1], yaw)
  envelope(g)
  north(g)
  sides(g)
  rear(g)
  marker(root)
  garden(root, plant)
  mass(root, forecourt, -0.03, 0.05, paving)
}
