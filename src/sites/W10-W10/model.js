import { ExtrudeGeometry, Shape, ShapeGeometry, Vector2 } from 'three'
import { box, combinePanels, group, labelPanel, mesh } from '../../art.js'
import { at, entries, half, inset, length, north, yaw } from './plan.js'

const wall = 0xfdfbf3,
  shade = 0x9e998b,
  coverStart = 15.6,
  edge = 0xf1f1eb,
  head = 2.24,
  eave = 3.88,
  roof = 0xe7edf2
const quarter = Math.PI / 2

function shell(g) {
  // Stop the main volume at the backs of the leaves. Only the last
  // thickness of the east skin breaks for the six public thresholds.
  box(g, wall, -inset / 2, eave / 2, length / 2, half * 2 - inset, eave, length)
  const x = half - inset / 2
  box(g, wall, x, eave / 2, coverStart / 2, inset, eave, coverStart)
  // Ambient shade below the continuous awning. Keep the exposed wall
  // in the pale gable finish up to the exact break in the canopy.
  box(g, shade, x, (head + eave) / 2, (coverStart + length) / 2, inset, eave - head, length - coverStart)
  let start = coverStart
  function pier(end) {
    box(g, shade, x, head / 2, (start + end) / 2, inset, head, end - start)
  }
  for (const [v, width] of entries) {
    pier(v - width / 2)
    start = v + width / 2
    const entry = group(g, half - inset, 0, v)
    entry.rotation.y = quarter
    mesh(entry, labelPanel, 0x636568, 0, head / 2, 0.006, width, head)
    mesh(entry, labelPanel, 0x2a3650, width / 2 + 0.19, 1.52, inset + 0.012, 0.19, 0.15)
    mesh(entry, labelPanel, 0xbebcb2, 0, 0.055, 0.017, width, 0.08)
    const count = width > 1.5 ? 2 : 1,
      leaf = (width - 0.095) / count
    for (let i = 0; i < count; i++) {
      const center = (i - (count - 1) / 2) * leaf
      mesh(entry, labelPanel, 0x192230, center, 1.13, 0.015, leaf - 0.014, 2.1)
      mesh(entry, labelPanel, 0x515965, center, 0.2, 0.023, leaf - 0.046, 0.18)
      box(entry, 0xbdb9ac, center + (i ? -1 : 1) * (leaf / 2 - 0.1), 1, 0.053, 0.04, 0.22, 0.08)
    }
  }
  pier(length)
}

function gables(g, panels) {
  const run = 4.89,
    rise = 0.95
  const section = new Shape([new Vector2(-half, 0), new Vector2(0, rise), new Vector2(half, 0)])
  mesh(panels, new ExtrudeGeometry(section, { depth: length, bevelEnabled: false }), wall, 0, eave, 0)
  for (const side of [-1, 1]) {
    const panel = box(
      g,
      roof,
      (side * run) / 2,
      eave + rise / 2,
      length / 2,
      Math.hypot(run, rise) + 0.02,
      0.135,
      length + 0.38,
    )
    panel.rotation.z = -side * Math.atan2(rise, run)
    box(g, edge, side * run, eave - 0.055, length / 2, 0.09, 0.22, length + 0.42)
  }
  for (const v of [0, length]) {
    const end = group(panels, 0, 0, v)
    if (!v) end.rotation.y = Math.PI
    box(end, edge, 0, 3.58, 0.044, 2 * half, 0.077, 0.098)
    box(end, 0x727775, -0.38, 3.82, 0.059, 0.29, 0.24, 0.135)
    mesh(end, labelPanel, 0x333937, -0.38, 3.81, 0.13, 0.23, 0.16)
    for (const u of [-half, half]) box(g, edge, u, 1.89, v, 0.094, 3.78, 0.093)
  }
  box(g, edge, 0, 4.9, length / 2, 0.26, 0.064, length + 0.43)
}

function cover(g) {
  // The blue shade starts well south of the north gable. Its narrow
  // valance and sloped top read separately from across the parking lot.
  const start = coverStart,
    mid = (start + length) / 2,
    span = length - start,
    depth = 3.72,
    fall = 0.68,
    pitch = -Math.atan2(fall, depth),
    slope = Math.hypot(depth, fall)
  const awning = group(g, half + depth / 2, 3.23, 0)
  awning.rotation.z = pitch
  box(awning, 0x62728e, 0, 0, mid, slope, 0.092, span)
  box(g, 0x435e97, half + depth, 2.731, mid, 0.08, 0.39, span)
  // Keep the last bay back from the diagonal turn off walk 313.
  for (let i = 0; i <= 12; i++) {
    const v = start + 0.15 + 4.26 * i
    box(g, edge, 8.32, 1.42, v, 0.094, 2.84, 0.094)
    box(awning, 0x93979a, 0, -0.092, v, slope, 0.1, 0.065)
    mesh(awning, labelPanel, 0x536482, 0, 0.055, v, slope, 0.045).rotation.x = -quarter
    mesh(g, labelPanel, 0xa19f94, half + 1.96, 0.041, v, 3.92, 0.027).rotation.x = -quarter
    const jamb = entries.some(([center, width]) => Math.abs(v - center) < width / 2 + 0.04)
    if (i && i < 12 && !jamb)
      mesh(g, labelPanel, 0x847f75, half + 0.008, 1.7, v, 0.029, 3.3).rotation.y = quarter
  }
}

function pavement(g) {
  // From the W10A return around the first parked bumper, then flare
  // at the curb into the shared sidewalk along the east side.
  const rim = [
    [half - inset, 0],
    [8.52, 0],
    [8.52, 6.5],
    [7.63, 7.78],
    [6.75, 7.82],
    [6.55, 13.62],
    [8.85, 13.62],
    [8.85, 19.43],
    [10.26, 20.23],
    [10.58, 21.06],
    [8.95, 21.06],
    [8.95, length],
    [half - inset, length],
  ]
  const shape = new Shape(rim.map(([u, v]) => new Vector2(u, -v)))
  mesh(g, new ShapeGeometry(shape), 0xd5cfc1, 0, 0.035, 0).rotation.x = -quarter
}

export function drawingStudios(root, plant, rings, mainFaces) {
  const hall = group(root, north[0], 0, north[1])
  hall.rotation.y = yaw
  // Batch the gables, apron and thin screens in campus coordinates.
  // Back-facing details can drop out across the long solid hall.
  const layer = group(root)
  const panels = group(layer, north[0], 0, north[1])
  panels.rotation.y = yaw
  shell(hall)
  gables(hall, panels)
  cover(hall)
  pavement(panels)
  for (const v of [25.8, 33.1, 58.5]) {
    mesh(panels, labelPanel, 0xbab6a7, -5.42, 0.04, v, 1.5, 3.22).rotation.x = -quarter
    box(hall, 0x989994, -5.44, 0.74, v, 1.21, 1.44, 2.89)
    mesh(panels, labelPanel, 0xc2c4bf, -5.44, 1.47, v, 1.32, 3.03).rotation.x = -quarter
    for (const y of [0.44, 0.66, 0.88, 1.1, 1.32])
      mesh(panels, labelPanel, 0x525958, -6.056, y, v, 2.65, 0.126).rotation.y = -quarter
  }
  combinePanels(layer)
  plant(0, ...at(-6.15, 0.65), 8.7)
}
