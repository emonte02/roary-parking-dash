import { PlaneGeometry } from 'three'
import { box, label, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { corner } from './plan.js'

const pane = new PlaneGeometry()
const half = Math.PI / 2
const base = 4.46
const sill = 0xfff5e1
const lights = [6.23, 10.19]

// Fill the spaces between the windows and leave the glass back at the
// wall plane. A continuous lintel and narrow projecting sills catch light.
function row(g, length, centres, finish, width = 0.99, outside = true) {
  // Span both storeys with each pier. Set the middle band just proud
  // of them to avoid coincident outward faces.
  for (const [lo, hi] of [
    [base, 5.36],
    [7.1, 9.32],
    [11.06, 12.82],
  ]) {
    box(g, finish, length / 2, (lo + hi) / 2, 0.082, length, hi - lo, 0.18)
  }
  let start = 0
  function pier(end) {
    if (end > start) box(g, finish, (start + end) / 2, 8.21, 0.067, end - start, 5.7, 0.154)
  }
  for (const x of centres) {
    pier(x - width / 2)
    for (const y of lights) {
      mesh(g, pane, glazing, x, y, 0.018, width + 0.01, 1.75, 1)
      if (outside) box(g, sill, x, y - 0.88, 0.145, width + 0.085, 0.082, 0.14)
    }
    start = x + width / 2
  }
  pier(length)
}

const series = (count, first, pitch) => Array.from({ length: count }, (_, i) => first + i * pitch)

function name(g, y, w, text, curved = false) {
  const sign = label(g, text, 0, y, 0.04, w, curved ? 0.54 : 0.38, 0, null, '#382f27')
  if (!curved) return
  // Wrap just the two letter strips, leaving the shared flat label alone.
  const panel = new PlaneGeometry(1, 1, 16)
  const points = panel.attributes.position
  for (let i = 0; i < points.count; i++) {
    const a = (points.getX(i) * w) / 7.85
    points.setX(i, (7.85 * Math.sin(a)) / w)
    points.setZ(i, 7.85 * (1 - Math.cos(a)))
  }
  sign.geometry = panel
}

function cove(p, stone) {
  for (let i = 0; i < 11; i++) {
    const a = (half * (i + 0.5)) / 11
    const g = face(p, corner[0] - 7.85 * Math.cos(a), corner[1] + 7.85 * Math.sin(a), half + a)
    for (const y of lights) {
      mesh(g, pane, glazing, 0, y, 0.035, 0.54, 1.7, 1)
      box(g, stone, 0, y - 0.87, 0.074, 1.135, 0.08, 0.16)
    }
    box(g, stone, 0, 13.08, 0, 1.15, 0.68, 0.35)
  }
  const r = 7.85 / Math.SQRT2
  const middle = face(p, corner[0] - r, corner[1] + r, 1.5 * half)
  name(middle, 12.11, 9.8, 'SANFORD & DOLORES ZIFF FAMILY', true)
  name(middle, 11.65, 5.75, 'EDUCATION BUILDING', true)
}

export function windows(p, stone, ochre, peach) {
  cove(p, stone)
  row(face(p, 33.44, 65.4, half), 51, series(17, 3.72, 2.85), ochre)
  row(
    face(p, 0, 17.7, -half),
    47.7,
    series(16, 1.24, 2.85).filter((_, i) => i !== 3),
    ochre,
  )
  row(face(p, 0, 65.4), 33.44, series(7, 8, 3.52), ochre)
  row(face(p, 18.85, 0, Math.PI), 17.9, series(6, 3, 2.85), ochre)
  row(face(p, -1.05, 4.55, -half), 13.15, series(4, 2.2, 2.86), ochre, 1.92)
  // The court has five broad lights across its head, ten narrow ones
  // over each gallery and a break in the window rhythm at the south.
  row(face(p, 10.1, 28.7), 13.2, series(5, 1.32, 2.64), peach, 2.14, false)
  row(face(p, 23.3, 57.3, Math.PI), 13.2, [1.32, 3.96, 9.24, 11.88], peach, 0.98, false)
  for (const [x, z, angle] of [
    [10.1, 57.3, half],
    [23.3, 28.7, -half],
  ]) {
    row(face(p, x, z, angle), 28.6, series(10, 1.43, 2.86), peach, 0.96, false)
  }
  const portal = face(p, 0, 27.35, -half)
  name(portal, 4.16, 6.1, 'SANFORD & DOLORES ZIFF FAMILY')
  name(portal, 3.8, 3.85, 'EDUCATION BUILDING')
}
