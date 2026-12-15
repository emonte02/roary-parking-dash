import { box, mesh, labelPanel, group, combinePanels } from '../../art.js'
import { face } from '../../core-art.js'
import { glazingPanels } from './glass.js'
import {
  origin,
  yaw,
  length,
  depth,
  street,
  court,
  wing,
  ribbon,
  returnEnd,
  returnWall,
  loading,
  corner,
  soffit,
  coping,
  lobby,
  portal,
  blades,
  stair,
  dock,
} from './plan.js'

const white = 0xfffcf4,
  trim = 0xc7cacc,
  black = 0x1d2b36,
  concrete = 0xd9d6ce
const half = Math.PI / 2

function pad(p, color, u, v, x, z, h = 0.08) {
  mesh(p, labelPanel, color, (u + x) / 2, h, (v + z) / 2, x - u, z - v).rotation.x = -half
}

function plaza(p) {
  // Smooth cast pavement and soffit instead of the vertical masonry grain.
  // Return around the southwest corner of the low wing. The diagonal
  // promenade meets the step in the edge of the paving, outside the piers.
  pad(p, concrete, corner, street, 106.4, wing)
  pad(p, concrete, loading, returnWall, returnEnd, wing)
  pad(p, concrete, 37.8, ribbon, 63.55, wing)
  pad(p, concrete, 45.4, wing, 70.6, 34.25)
  pad(p, concrete, 70.6, wing, 75.8, 32.65)
  pad(p, concrete, loading - 0.4, 1, -0.35, street + 0.2)
  pad(p, concrete, -7.16, 6, loading, returnWall)
  mesh(p, labelPanel, white, length / 2, soffit, depth / 2, length, depth).rotation.x = half
  for (let u = 68.8; u < 106; u += 4.7) pad(p, 0xbdbab4, u, street, u + 0.026, wing, 0.086)
  for (let v = 7.5; v < wing; v += 4.5) pad(p, 0xbdbab4, corner, v, 106.4, v + 0.026, 0.086)
}

function entrance(p, { pane, door }) {
  const w = Math.hypot(court - street, lobby(court) - lobby(street))
  const entry = face(p, lobby(court), court, half - Math.PI / 36)
  pane(lobby(court), court, lobby(street), street, 0, soffit, 12)
  pane(corner, court, lobby(court), court, 0, soffit, 4)
  pane(lobby(street), street, corner, street, 0, soffit, 5)
  for (const y of [0.16, 2.56, 4.18, 6.85]) {
    box(entry, black, w / 2, y, 0, w, 0.07, 0.1)
    box(p, black, (lobby(court) + corner) / 2, y, court, lobby(court) - corner, 0.07, 0.1)
  }
  for (const x of [0, w]) box(entry, black, x, soffit / 2, 0, 0.055, soffit, 0.085)
  door(lobby(portal + 1.94) + 0.05, portal + 1.94, lobby(portal - 1.94) + 0.05, portal - 1.94)
  // Two adjacent pairs of silver-framed doors with dark glass and pull bars.
  const middle = (court - portal) / Math.cos(Math.PI / 36)
  const bay = face(entry, middle, 0.085)
  box(bay, trim, 0, 2.45, 0, 4.02, 0.14, 0.15)
  box(bay, trim, 0, 0.115, 0, 4.02, 0.07, 0.14)
  for (let j = -2; j <= 2; j++) box(bay, trim, j * 0.97, 1.28, 0, j % 2 ? 0.085 : 0.12, 2.39, 0.13)
  for (const x of [-1.12, -0.82, 0.82, 1.12]) {
    box(bay, trim, x, 1.13, 0.14, 0.045, 0.76, 0.05)
    box(bay, trim, x, 1.13, 0.075, 0.045, 0.08, 0.15)
  }
}

function base(p, pane) {
  const mid = (loading + corner) / 2,
    width = corner - loading
  // Only the fascia carries across the western recess. Physical returns
  // stop at the same planes as the footprint and the two glazed strips.
  const block = (a, b, start, end, low = 0, high = 4.5) =>
    box(p, white, (a + b) / 2, (low + high) / 2, (start + end) / 2, b - a, high - low, end - start)
  block(loading, corner, street, returnWall)
  block(loading, returnEnd, returnWall, wing, 3.9)
  block(returnEnd, 37.8, returnWall, wing)
  block(37.8, 63.55, returnWall, ribbon)
  block(37.8, 63.55, ribbon, wing, 3.76)
  block(63.55, corner, returnWall, wing)
  // Southwest office ribbon turns at the recessed gallery. The white
  // street elevation rises higher behind the grassy bank.
  const setback = 1.35
  box(p, white, (setback + corner) / 2, 5.46, street + 0.3, corner - setback, 2, 0.6)
  pane(corner, street, setback, street, 6.45, soffit, 38)
  pane(setback, street, setback, court, 4.5, soffit, 10)
  pane(setback, court, corner, court, 4.5, soffit, 38)
  for (let i = 0; i < 6; i++) box(p, white, 4 + i * 11.7, 6.25, 20.27, 0.7, 3.5, 0.87)
  pane(-4.35, returnWall + 0.015, 15.2, returnWall + 0.015, 2.5, 3.76, 12)
  pane(37.8, ribbon + 0.015, 63.55, ribbon + 0.015, 0.16, 3.76, 16)
  pane(corner + 0.015, 29.07, corner + 0.015, court, 0.16, 3.76, 6)
  box(p, trim, 50.7, 2.55, (wing + ribbon) / 2, 25.8, 0.12, wing - ribbon + 0.11)
  box(p, trim, corner + 0.04, 2.55, 24.45, 0.16, 0.12, 9.3)
  for (let j = 0; j <= 4; j++) box(p, white, 37.8 + j * 6.44, 1.98, ribbon + 0.025, 0.27, 3.65, 0.14)
  box(p, white, corner + 0.06, 2, 22, 0.3, 3.9, 0.42)
  box(p, white, mid, 4.48, wing, width, 0.095, 0.18)

  for (const [u, v, a, b] of blades) box(p, white, u, soffit / 2, v, a, soffit, b)
}

// The roll-up faces the turnaround. Keep the two raised landings
// separate so the flat approach to its center stays open.
function service(p, panels) {
  const wall = face(panels, loading, 0, -half)
  const panel = (color, v, y, w, h, offset) => mesh(wall, labelPanel, color, v, y, offset, w, h)
  panel(black, 17.75, 1.9, 4.7, 3.8, 0.02)
  panel(0x98a4a8, 17.75, 1.9, 4.4, 3.64, 0.04)
  for (let i = 1; i < 18; i++) panel(0x63727b, 17.75, 0.1 + i * 0.2, 4.38, 0.024, 0.052)
  for (const v of [15.43, 20.07]) box(p, trim, loading - 0.085, 1.9, v, 0.19, 3.8, 0.16)
  for (const [v, y, w] of [
    [12.13, 0.64, 2.06],
    [24.2, 0.64, 2.15],
  ]) {
    panel(black, v, y + 1.19, w + 0.16, 2.4, 0.018)
    for (const side of [-1, 1]) {
      panel(0x65727b, v + (side * w) / 4, y + 1.16, w / 2 - 0.03, 2.27, 0.035)
      panel(trim, v + side * 0.13, y + 1, 0.07, 0.32, 0.056)
    }
  }
  box(p, trim, loading - 0.38, 3.88, 17.75, 0.8, 0.12, 5.25)

  const [a, b, d, e] = dock
  box(p, concrete, (a + d) / 2, 0.32, (b + e) / 2, d - a, 0.64, e - b)
  for (const v of [21.6, 25.65]) box(p, black, a - 0.045, 0.43, v, 0.12, 0.38, 0.25)
  const { outer, foot, run, rise, count, end } = stair
  const top = rise * count,
    runLength = run * count
  for (const u of [outer + 0.05, loading - 0.05]) {
    for (const v of [foot, foot + runLength, end - 0.05]) {
      const y = v === foot ? rise : top
      box(p, trim, u, y + 0.48, v, 0.055, 0.97, 0.055)
    }
    box(
      p,
      trim,
      u,
      0.97 + (top + rise) / 2,
      foot + runLength / 2,
      0.06,
      0.06,
      Math.hypot(runLength, top - rise),
    ).rotation.x = -Math.atan2(top - rise, runLength)
    box(p, trim, u, top + 0.97, (foot + runLength + end) / 2, 0.06, 0.06, end - foot - runLength)
  }
  box(p, trim, (loading + outer) / 2, top + 0.97, end - 0.05, loading - outer, 0.06, 0.06)
  for (let j = 0; j < count; j++) {
    const start = foot + j * run,
      stop = j === count - 1 ? end : start + run
    box(
      p,
      concrete,
      (outer + loading) / 2,
      ((j + 1) * rise) / 2,
      (start + stop) / 2,
      loading - outer,
      (j + 1) * rise,
      stop - start,
    )
  }
}

function tower(p, panels) {
  box(p, white, length / 2, soffit + 0.09, depth / 2, length, 0.14, depth)
  box(p, white, length / 2, 27.95, depth / 2, length - 0.1, 0.2, depth - 0.1)
  // Pale inset membrane with a narrow coping and a low screened
  // enclosure near the northwest end.
  for (const z of [0.1, depth - 0.1]) box(p, trim, length / 2, coping - 0.36, z, length + 0.15, 0.72, 0.34)
  for (const x of [0.1, length - 0.1]) box(p, trim, x, coping - 0.36, depth / 2, 0.34, 0.72, depth - 0.32)
  pad(panels, 0xc6c5bf, 17, 8.4, 102, 9.3, 28.065)
  for (const x of [17, 69, 85, 95]) pad(panels, 0xc6c5bf, x, 8.4, x + 0.9, 16.1, 28.066)
  box(p, white, 14.7, 29.47, 4.1, 10.3, 2.86, 5.9)
  box(p, trim, 14.7, 30.94, 4.1, 10.55, 0.17, 6.16)
  for (const [x, z, w, d, h] of [
    [14, 14, 4.25, 4.3, 1.95],
    [69, 15.2, 1.12, 1.3, 1.6],
    [69, 8, 1.12, 1.3, 1.6],
    [85, 15, 1.6, 2, 1.25],
    [95, 15, 1.6, 2, 1.25],
  ]) {
    box(p, trim, x, 28.05 + h / 2, z, w, h, d)
    pad(panels, 0x798690, x - w * 0.4, z - d * 0.4, x + w * 0.4, z + d * 0.4, 28.06 + h)
  }
  // Shadow gap under each projecting aluminium profile. Slim horizontal
  // joints near the head and sill sit flush with the glass.
  for (const y of [13.1, 17.85, 22.6]) {
    box(p, trim, length / 2, y, depth / 2, length + 0.34, 0.125, depth + 0.34)
    box(p, black, length / 2, y - 0.105, depth / 2, length + 0.1, 0.09, depth + 0.1)
  }
  for (const y of [8.73, 27.25]) box(p, black, length / 2, y, depth / 2, length + 0.04, 0.043, depth + 0.04)
}

export function innovationOne(root, plant, rings, mainFaces) {
  const p = face(root, ...origin, yaw)
  const glass = glazingPanels(p)
  const panels = group(p)
  plaza(panels)
  base(p, glass.pane)
  entrance(p, glass)
  service(p, panels)
  tower(p, panels)
  combinePanels(panels)
  glass.install()
}
