import { PlaneGeometry } from 'three'
import { mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { elevation } from './skin.js'
import { wings } from './plan.js'

export const soffit = 8.72,
  cap = 44.36
const pitch = 3.14,
  rows = 11,
  ivory = 0xf3f2ef,
  joint = 0x62696c,
  frame = 0x304758

// All panes have opaque backing. Share only the exposed face and keep
// each storey's own UV space for the campus glazing shader.
const pane = new PlaneGeometry()
export function glass(g, x, y, z, w, h) {
  mesh(g, pane, glazing, x, y, z, w, h)
}

// Local +z is out. Endpoints around each ring run clockwise on the map.
export function edge(root, ring, i) {
  const [x, z] = ring[i],
    [u, v] = ring[(i + 1) % ring.length]
  const g = face(root, u, v, Math.atan2(v - z, x - u))
  g.span = Math.hypot(x - u, z - v)
  return g
}

// Two narrow slots on either side of a wider pair. Opposite pairs step at
// different floors, leaving no straight curtain across the full elevation.
function precast(sheet, g, start, end, count) {
  const { panel, jamb, at } = elevation(sheet, g)
  const bay = (end - start) / count,
    front = 0.19,
    sill = soffit + 0.23
  for (let i = 0; i < rows; i++) {
    const y = sill + pitch * i
    glass(g, (start + end) / 2, y + pitch / 2, 0.0575, end - start, pitch)
    panel(0x547079, start, end, y, y + 0.53, 0.069)
    panel(frame, start, end, y + 0.53, y + 0.585, 0.071)
  }
  const track = [0, 0.65, 0.65, 0, -0.65, -0.65, 0]
  for (let n = 0; n < count; n++) {
    const left = start + n * bay,
      right = left + bay
    for (let j = 0; j < 6; j++) {
      const bottom = sill + 2 * j * pitch
      const top = bottom + pitch * (j === 5 ? 1 : 2)
      let prev = left
      for (const [index, center] of [0.118, 0.245, 0.5, 0.755, 0.882].entries()) {
        const wide = index === 2
        const shift = track[(j + (index < 2 ? 0 : wide ? 2 : 4) + (n % 2)) % track.length]
        const middle = left + center * bay + shift,
          w = wide ? 1.01 : 0.48
        // Stagger the top and bottom terminations as well as the sides.
        const low = bottom + (j === 0 && (index === 0 || index === 3) ? 0.84 : 0)
        const high = top + (j === 5 && (index === 0 || index === 4) ? 0.82 : 0)
        panel(ivory, prev, middle - w, bottom, top, front)
        if (low > bottom) panel(ivory, middle - w, middle + w, bottom, low, front)
        if (high > top) {
          panel(0x476473, middle - w, middle + w, top, high, 0.066)
          panel(ivory, prev, middle - w, top, high, front)
        }
        jamb(joint, middle - w, low, high, front, 0.047)
        jamb(0x969692, middle + w, low, high, 0.047, front)
        if (wide) panel(frame, middle - 0.032, middle + 0.032, low, high, 0.076)
        prev = middle + w
      }
      panel(ivory, prev, right, bottom, top, front)
      if (j < 5) {
        // The sill closes the offset at each two-floor panel joint.
        sheet.quad(
          joint,
          at(left, top, 0.05),
          at(right, top, 0.05),
          at(right, top, front),
          at(left, top, front),
        )
      }
    }
  }
  jamb(ivory, start, sill, cap, 0.02, front)
  jamb(ivory, end, sill, cap, front, 0.02)
  panel(ivory, start, end, soffit, sill, front)
}

// The west stair turns a glass corner. Five two-storey landings and the
// single top storey have deeper spandrels than the east lounge stack.
function curtain(sheet, g, n, double = false, stair = false) {
  const w = g.span,
    { panel, at } = elevation(sheet, g)
  for (let i = 0; i < rows; i++) {
    const y = soffit + i * pitch,
      landing = !double || i % 2 === 0
    glass(g, w / 2, y + pitch / 2, 0.086, w, pitch)
    if (landing) {
      panel(0x779a9f, 0, w, y + 0.025, y + 0.37, 0.098)
      panel(frame, 0, w, y, y + 0.075, 0.137)
    }
    panel(frame, 0, w, y + pitch - 0.048, y + pitch, 0.117)
    if (stair && i % 2 === 0 && i < 10) {
      // A pale inclined stringer and a thinner handrail show through the
      // glass as reflections. Keep these out of the pedestrian index.
      for (const [h, d] of [
        [0.52, 0.21],
        [1.51, 0.055],
      ]) {
        const a = y + h,
          b = a + 3.1
        sheet.quad(
          0x89a4a5,
          at(0.76, b, 0.105),
          at(w - 1.2, a, 0.105),
          at(w - 1.2, a + d, 0.105),
          at(0.76, b + d, 0.105),
        )
      }
    }
  }
  panel(0x405a68, 0, w, soffit + pitch * rows, cap, 0.1)
  for (let j = 0; j <= n; j++) {
    const x = (j / n) * w
    panel(frame, x - 0.043, x + 0.043, soffit, cap, 0.14)
  }
  panel(frame, 0, w, cap - 0.1, cap, 0.153)
}
export function elevations(root, sheet) {
  const side = (i) => edge(root, wings, i)
  // The east end has a substantial blank return between its lounge
  // curtain and the last precast module. The west end has glass on two sides.
  for (const [i, a, b, n] of [
    [1, 11.94, 0.42, 2],
    [7, 1.03, 3.38, 3],
    [11, 10.12, 1.55, 2],
    [15, 0.82, 1.25, 3],
    [19, 4.36, 4.15, 3],
    [24, 1.12, 1.24, 3],
  ]) {
    const g = side(i)
    precast(sheet, g, a, g.span - b, n)
  }
  for (const [i, n] of [
    [0, 6],
    [25, 7],
    [3, 6],
    [9, 7],
    [12, 5],
    [13, 6],
    [17, 7],
    [22, 7],
  ])
    curtain(sheet, side(i), n, i === 0 || i === 25, i === 0)
  const tower = side(5),
    { panel, jamb } = elevation(sheet, tower)
  panel(0xb9b8b6, 0, tower.span, 0, 48.64, 0.041)
  for (const [x, w] of [
    [0.78, 0.83],
    [5.44, 2.24],
  ]) {
    for (let i = 0; i < 13; i++) glass(tower, x, 6.57 + i * 3.18, 0.1495, w, 3.17)
    jamb(frame, x - w / 2, 4.98, 47.8, 0.041, 0.15)
    jamb(frame, x + w / 2, 4.98, 47.8, 0.15, 0.041)
    panel(frame, x - w / 2, x + w / 2, 46.28, 47.8, 0.143)
  }
}
