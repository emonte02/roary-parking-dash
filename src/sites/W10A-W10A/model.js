import { box, combinePanels, group, label, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { depth, length, origin, pitch, recess, setback, sides, yaw } from './plan.js'

const stucco = 0xfffaf8,
  trim = 0xfffefb,
  shadow = 0xaca2a0,
  head = 4.04,
  deck = 4.46

// Use one indexed set of outward-facing surfaces for the hall. The
// campus renderer clips the opposite face and off-screen bays.
function panel(g, color, x, y, z, w, h) {
  return mesh(g, labelPanel, color, x, y, z, w, h)
}

function doorway(g, kind, width) {
  const leaf = 0.01 - recess
  const pad = kind === 'end' ? 1.65 : 0.92
  box(g, 0xccc6ba, 0, -0.008, (pad - recess) / 2, width + 0.32, 0.116, pad + recess)
  panel(g, 0x9d948a, 0, 0.081, 0.005, width, 0.065)
  if (kind === 'pair') {
    for (const side of [-1, 1]) {
      panel(g, 0xeee7e1, side * 0.48, 1.13, leaf, 0.935, 2.16)
      panel(g, 0xc1bcb4, side * 0.48, 0.19, leaf + 0.012, 0.91, 0.18)
      panel(g, 0x4e4c4b, side * 0.095, 1.06, leaf + 0.016, 0.052, 0.27)
    }
  } else if (kind === 'main') {
    // The charcoal entrance has a much narrower sidelight at the right.
    panel(g, 0x484952, -0.21, 1.13, leaf, 0.98, 2.14)
    panel(g, 0x52535c, -0.21, 1.42, leaf + 0.01, 0.82, 1.29)
    panel(g, 0x4c5c6c, 0.51, 1.13, leaf, 0.36, 2.14)
    panel(g, 0x869694, 0.51, 1.62, leaf + 0.01, 0.36, 0.7)
    panel(g, 0x545256, 0.51, 1.27, leaf + 0.02, 0.37, 0.036)
    box(g, 0xc6beb0, 0.14, 1.09, leaf + 0.045, 0.038, 0.36, 0.088)
    panel(g, 0xd1aa52, -0.21, 1.57, leaf + 0.022, 0.21, 0.21).rotation.z = Math.PI / 4
    box(g, 0x4a4c53, 0, 2.3, 0.045, 1.56, 0.09, 0.23)
    box(g, 0x557181, 0.4, 2.87, 0.04, 1.79, 0.49, 0.09)
    label(g, 'ROTC', 0.4, 2.87, 0.098, 1.72, 0.43, 0, '#5a6975', '#ece7db').userData.detailDistance = 90
    panel(g, 0x465777, 0.95, 1.42, 0.015, 0.17, 0.23)
  } else {
    const color = kind === 'covered' ? 0x72483a : 0xcac8c2
    panel(g, color, 0, 1.13, leaf, width - 0.085, 2.16)
    panel(g, 0xaaa79f, 0, 0.19, leaf + 0.012, width - 0.1, 0.19)
    panel(g, 0x4b4644, 0.35, 1.03, leaf + 0.016, 0.075, 0.23)
    panel(g, 0xe3e1d6, 0.3, 1.05, leaf + 0.03, 0.16, 0.032)
  }
}

function opening(wall, x, width, kind) {
  const g = face(wall, x, 0)
  const glazed = kind === 'window'
  const bottom = glazed ? 0.94 : 0
  const top = glazed ? 2.32 : 2.26
  const d = glazed ? 0.095 : recess
  const h = top - bottom,
    middle = bottom + h / 2
  panel(g, stucco, 0, (head + top) / 2, 0, width, head - top)
  panel(g, shadow, 0, top, -d / 2, width, d).rotation.x = Math.PI / 2
  for (const side of [-1, 1])
    panel(g, shadow, (side * width) / 2, middle, -d / 2, d, h).rotation.y = (-side * Math.PI) / 2
  panel(g, 0x514e4b, 0, middle, -d, width, h)
  if (glazed) {
    panel(g, stucco, 0, bottom / 2 - 0.04, 0, width, bottom + 0.08)
    panel(g, 0x263239, 0, middle, -d + 0.01, width - 0.085, h - 0.09)
    panel(g, 0x415059, 0, top - 0.34, -d + 0.021, width - 0.085, 0.56)
    panel(g, 0x191e20, 0, top - 0.62, -d + 0.03, width - 0.075, 0.042)
    box(g, 0xccc6bb, 0, bottom, 0, width + 0.09, 0.055, 0.23)
  } else {
    doorway(g, kind, width)
  }
}

// A narrow shadow runs behind the continuous beam. Keep the recessed
// wall between piers clear of the circulation strip, including corners.
function elevation(root, skin, { corner, bays, doors, windows }, i) {
  const angle = (Math.PI * i) / 2
  const frame = face(root, ...corner, angle)
  const side = face(skin, ...corner, angle)
  const wall = face(side, 0, -setback)
  const span = bays * pitch
  for (let j = 0; j < bays; j++) {
    box(frame, trim, j * pitch, head / 2 - 0.04, 0, 2 * setback, head + 0.08, 2 * setback)
    const edge = j * pitch + setback
    if (!doors.some(([x, w]) => Math.abs(x - edge) < w / 2 + 0.08))
      panel(wall, 0xded7d3, edge + 0.04, head / 2, 0.006, 0.08, head)
  }
  const cuts = [...doors, ...windows.map((x) => [x, 0.9, 'window'])].sort(([a], [b]) => a - b)
  let start = setback
  function run(end) {
    panel(wall, stucco, (start + end) / 2, head / 2 - 0.04, 0, end - start, head + 0.08)
  }
  for (const [x, width, kind] of cuts) {
    run(x - width / 2)
    opening(wall, x, width, kind)
    start = x + width / 2
  }
  run(span - setback)
  panel(wall, 0xcac7ca, span / 2, head - 0.56, 0.01, span, 0.93)
  panel(wall, shadow, span / 2, head - 0.069, 0.019, span, 0.14)
  panel(side, 0xc3beb6, span / 2, head - 0.012, 0.03, span, 0.4).rotation.x = Math.PI / 2
  panel(side, trim, span / 2, 4.25, 0.24, span + 0.46, 0.38)
}

function roof(g, skin) {
  box(g, 0xe4e6e5, length / 2, (head + deck) / 2, -depth / 2, length + 0.46, deck - head, depth + 0.46)
  for (const z of [0.19, -depth - 0.19])
    box(g, 0xc4c1b9, length / 2, deck + 0.03, z, length + 0.5, 0.08, 0.12)
  for (const x of [-0.19, length + 0.19])
    box(g, 0xc4c1b9, x, deck + 0.03, -depth / 2, 0.12, 0.08, depth + 0.24)
  for (const [x, z] of [
    [3.4, -8.15],
    [10.7, -9.6],
  ]) {
    box(g, 0x9b9994, x, 4.94, z, 1.02, 0.96, 1.02)
    box(g, 0xcccac4, x, 5.46, z, 1.12, 0.1, 1.12)
  }
  // The bright membrane has a warm centre strip and staggered low caps.
  // Keep their profiles separate from the two taller west projections.
  panel(skin, 0xd8d2bd, 18.2, 4.468, -7.2, 32, 0.94).rotation.x = -Math.PI / 2
  for (const [x, z] of [
    [8.4, -12.2],
    [13.4, -12.2],
    [16, -12.5],
    [18.3, -10.9],
    [25.6, -10.9],
    [32.9, -10.9],
    [8.4, -8.1],
    [13.4, -8.1],
    [11.1, -3],
    [16, -2.3],
    [18.5, -3.6],
  ]) {
    box(skin, 0x797b77, x, 4.58, z, 0.66, 0.24, 0.71)
    panel(skin, 0xbdbebb, x, 4.71, z, 0.71, 0.76).rotation.x = -Math.PI / 2
  }
}

function frontage(g, skin) {
  // Flat dark cover confined to the first bay, with a folded downstand.
  const mid = pitch / 2
  box(g, 0x68686b, mid, 2.93, 0.57, 3.38, 0.14, 1.46)
  box(g, 0x59565c, mid, 2.64, 1.24, 3.38, 0.48, 0.12)
  panel(skin, 0x2e2e38, mid, 2.88, 1.31, 3.39, 0.09)
  panel(skin, 0xaaa7a0, mid, 2.99, 1.31, 3.42, 0.05)
  for (const x of [0.19, pitch - 0.19]) box(skin, 0x504e56, x, 2.65, 0.52, 0.058, 0.45, 1.34)
  label(skin, 'W10A', 5.51, 2.21, -0.14, 0.62, 0.26, 0, '#354d77', '#f6f6ed').userData.detailDistance = 90
  for (const x of [2, 8.4]) {
    box(skin, 0x908d86, x, 3.65, -0.062, 0.32, 0.16, 0.22)
    panel(skin, 0xfff5db, x, 3.62, 0.057, 0.27, 0.08)
  }
}

function cabinets(g, skin) {
  const field = face(skin, length, 0, Math.PI / 2)
  for (const u of [6.5, 8.4, 10.3]) {
    box(g, 0xa4a49c, length + 0.74, 0.61, -u, 1.16, 1.38, 1.66)
    panel(field, 0x444849, u, 0.69, 1.33, 1.47, 0.96)
    for (let j = 0; j < 6; j++) panel(field, 0x7e8582, u, 0.28 + j * 0.16, 1.344, 1.47, 0.042)
    panel(field, 0x747571, u, 1.31, 0.74, 1.02, 1.02).rotation.x = -Math.PI / 2
  }
}

// Fade the foot of the walls and the undersides of the deep reveals
// without giving the small hall its own light map or extra material.
function shade(skin) {
  combinePanels(skin)
  const panels = skin.children.find((child) => child.userData.staticPanels)
  const { position, color, normal } = panels.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    // Apply the same height gradient above and below the sill as on
    // the adjacent full-height infill, so the seams stay continuous.
    const light = normal.getY(i) < -0.9 ? 0.61 : color.getX(i) === 1 && y <= head + 0.01 ? 0.86 + 0.12 * y : 1
    if (light !== 1) color.setXYZ(i, light * color.getX(i), light * color.getY(i), light * color.getZ(i))
  }
}

export function rotcHall(root) {
  const g = face(root, ...origin, yaw)
  const skin = group(g)
  sides.forEach((side, i) => elevation(g, skin, side, i))
  roof(g, skin)
  frontage(g, skin)
  cabinets(g, skin)
  shade(skin)
}
