import { forecourt } from './grounds.js'
import { elevations } from './elevations.js'
import { sheets, skyline, install } from './steel.js'
import { box, group } from '../../art.js'
import { origin, volumes, yaw } from './plan.js'

const concrete = 0xeee8dc,
  limestone = 0xe6dccd,
  blue = 0x99c6e1,
  white = 0xf6f5ec

function shell(p, { panel }) {
  for (const [x, u, z, v, h] of volumes) {
    if (z >= -0.2) panel(white, [x, h + 0.012, z], [x, h + 0.012, v], [u, h + 0.012, v], [u, h + 0.012, z])
    box(p, concrete, (u + x) / 2, h / 2, (z + v) / 2, u - x, h, v - z)
  }
  // Parapets stand above the survey roof surfaces. The flanking wings
  // extend beyond the central walls at both ends.
  for (const [x, u, z, v, h] of [
    [0, 10.6, 0, 58.5, 5.48],
    [30.3, 40.8, -0.2, 58.6, 5.48],
    [10.6, 30.3, 18.35, 50.2, 7.08],
  ]) {
    for (const a of [x + 0.13, u - 0.13]) box(p, concrete, a, h - 0.77, (z + v) / 2, 0.26, 1.54, v - z)
    for (const a of [z + 0.13, v - 0.13]) box(p, concrete, (x + u) / 2, h - 0.77, a, u - x - 0.52, 1.54, 0.26)
  }
  for (const z of [0.91, 57.04]) box(p, limestone, 20.45, 4.62, z, 19.7, 1.31, 0.32)
  // The roof court is set down between higher walls, with three groups
  // of pale housings visible over its north edge in the west oblique.
  for (const x of [13.1, 19, 22.45]) {
    box(p, 0xbac0bd, x, 5.21, 14.14, 2.46, 2.4, 3.52)
    panel(0x7f8889, [x - 1, 6.42, 12.6], [x + 1, 6.42, 12.6], [x + 1, 6.42, 15.7], [x - 1, 6.42, 15.7])
  }
  // Two shorter cross walls break the profile of the west roof.
  for (const z of [27.3, 37.8]) box(p, white, 8.65, 5.45, z, 3.9, 1.62, 0.26)
  box(p, white, 20.45, 6.68, 35.2, 19.7, 0.7, 0.22)
}

function gallery(p) {
  // Seven narrow piers and two heavier returns frame eight open bays.
  for (let i = 0; i < 7; i++) box(p, concrete, 6.35 + i * 3.05, 1.94, 65.55, 0.61, 3.88, 2.1)
  box(p, concrete, 19.25, 4.64, 65.55, 26.5, 1.52, 2.1)
  for (const x of [27.95, 31.85]) {
    box(p, limestone, x, 1.94, 65.55, 1.25, 3.88, 2.1)
    box(p, concrete, x, 6.76, 65.55, 1.25, 2.72, 2.1)
  }
  box(p, limestone, 29.9, 5.97, 65.55, 2.65, 1.14, 2.1)
  // Independent cover continues from the tall bay to the recessed doors.
  box(p, blue, 29.9, 3.74, 60.63, 4.96, 0.3, 7.86)
  for (let i = 0; i < 8; i++) {
    const x = i === 7 ? 29.9 : 7.875 + i * 3.05
    box(p, blue, x, 3.74, 65.98, 2.08, 0.28, 3.3)
  }
  box(p, 0x243741, 29.9, 1.49, 56.76, 4.76, 2.98, 0.13)
}

export function hurricaneCenter(root, plant) {
  const p = group(root, origin[0], 0, origin[1])
  p.rotation.y = yaw
  const faces = sheets(),
    near = sheets(),
    far = sheets()
  shell(p, faces)
  elevations(p, faces, near)
  gallery(p)
  skyline(p, faces, near, far)
  install(p, faces, near, far)
  forecourt(p, plant)
}
