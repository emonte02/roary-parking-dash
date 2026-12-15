import { BoxGeometry } from 'three'
import { box, cyl, group, mesh, labelPanel } from '../../art.js'
import { mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { court } from './court.js'
import { academic, commons, student, balcony } from './plan.js'

const concrete = 0xe6daca,
  trim = 0xf5eddd,
  soffit = 0xc1b7a9,
  roof = 0xa09d94
const red = 0xbd3929,
  gold = 0xe1af58,
  sea = 0x90aea5,
  frame = 0x3b484d

// Run from left to right along a facade as seen from outside. Positive
// local z projects toward the observer, even on the cut ends.
function face(root, [x, z], [u, v]) {
  const g = group(root, x, 0, z)
  g.rotation.y = Math.atan2(z - v, u - x)
  g.length = Math.hypot(u - x, v - z)
  return g
}

// Inset faces are single-sided. Keep depth in the jambs and the glazing.
function panel(f, color, x, y, z, w, h) {
  mesh(f, labelPanel, color, x, y, z, w, h)
}

function roofLine(root, ring, height) {
  mass(root, ring, height - 0.45, height - 0.1, trim)
  mass(root, ring, height - 0.1, height, roof)
  for (let i = 0; i < ring.length; i++) {
    const f = face(root, ring[i], ring[(i + 1) % ring.length])
    box(f, trim, f.length / 2, height, 0, f.length + 0.11, 0.29, 0.19)
  }
}

// Alternating sandblasted panels stand forward of the dark glazing. The
// long incisions have one opaque spandrel between the two floors.
function slots(f, start, pitch, count, bottom, top, width) {
  const h = top - bottom,
    y = (bottom + top) / 2
  for (let i = 0; i < count; i++) {
    const x = start + pitch * i
    panel(f, frame, x, y, 0.023, width + 0.12, h + 0.13)
    box(f, glazing, x, y, 0.059, width, h, 0.048)
    panel(f, i % 3 === 0 ? 0x98a5a2 : 0x839795, x, y - 0.15, 0.092, width, h * 0.21)
    box(f, soffit, x - width / 2 - 0.075, y, 0.095, 0.14, h + 0.04, 0.21)
    if (i < count - 1)
      box(
        f,
        [0xe5d7c3, 0xece1cd, 0xdbcdb9][i % 3],
        x + pitch / 2,
        y,
        0.07,
        pitch - width - 0.2,
        h + 0.9,
        0.165,
      )
  }
}

function entry(f, x, y = 0, width = 1.9) {
  box(f, frame, x, y + 1.37, 0.04, width + 0.23, 2.74, 0.13)
  box(f, glazing, x, y + 1.33, 0.12, width, 2.52, 0.09)
  panel(f, 0x84918c, x, y + 1.27, 0.2, 0.062, 2.46)
  panel(f, 0x9ca59f, x, y + 2.23, 0.19, width, 0.072)
  for (const side of [-1, 1]) panel(f, trim, x + side * 0.16, y + 1.13, 0.24, 0.041, 0.47)
  panel(f, 0x25424c, x + width / 2 + 0.39, y + 1.6, 0.09, 0.37, 0.19)
  panel(f, trim, x, y + 3.33, 0.1, 0.37, 0.37)
}

// The open balcony continues around the elbow and spans the parking
// approach on the west. Keep its slender round supports out of the walk.
function gallery(root, from, to, bays, doors, landing) {
  const f = face(root, from, to),
    l = f.length
  box(f, sea, l / 2, 4.85, 0.004, l, 9.7, 0.04)
  for (const y of [4.43, 9.38]) panel(f, 0x7f9d96, l / 2, y, 0.034, l, 0.45)
  box(f, soffit, l / 2, 4.82, 1.82, l, 0.33, 3.74)
  // Leave the approach to the top landing clear, including the low kick plate.
  const rails = landing
    ? [
        [0, landing[0]],
        [landing[1], l],
      ]
    : [[0, l]]
  for (const [start, end] of rails) {
    const mid = (start + end) / 2,
      width = end - start
    box(f, trim, mid, 5.02, 3.63, width, 0.24, 0.21)
    box(f, 0xadb8b5, mid, 5.56, 3.57, width, 1.01, 0.08)
    box(f, trim, mid, 6.09, 3.59, width, 0.068, 0.145)
  }
  box(f, trim, l / 2, 10.06, 1.81, l, 0.93, 3.8)
  box(f, roof, l / 2, 10.55, 1.79, l, 0.07, 3.4)
  for (let i = 0; i <= 2 * bays; i++) {
    const x = (l * i) / (2 * bays)
    if (landing && x > landing[0] && x < landing[1]) continue
    if (i % 2 === 0) cyl(f, 0xe3d9c9, x, 4.88, 3.3, 0.218, 9.76)
    panel(f, trim, x, 5.57, 3.66, i % 2 ? 0.053 : 0.082, 1.06)
  }
  for (const x of doors) {
    entry(f, x)
    entry(f, x, balcony, 1.45)
  }
}

function academicHall(root) {
  mass(root, academic, 0, 10.1, concrete)
  roofLine(root, academic, 10.55)
  const [a, b, c, d, e, f, g] = academic
  const east = face(root, e, f)
  slots(east, 3.55, 3.04, 11, 0.82, 8.02, 0.81)
  box(east, red, 45.35, 4, 0.05, 18.3, 8, 0.14)
  box(east, red, 0.55, 5.24, 0.045, 1.1, 10.46, 0.14)
  const north = face(root, f, g)
  box(north, red, 7, 4.05, 0.06, 14, 8.1, 0.14)
  slots(north, 16.2, 3.12, 8, 0.89, 8.1, 0.77)
  slots(face(root, g, a), 2.24, 3.1, 9, 0.91, 8.08, 0.76)
  const end = face(root, a, b)
  box(end, red, end.length / 2, 4.84, 0.06, end.length, 9.68, 0.16)
  box(end, glazing, 9.72, 4.62, 0.164, 0.82, 8.05, 0.091)
  box(end, frame, 9.72, 4.66, 0.235, 0.9, 0.95, 0.052)
  box(end, soffit, 10.21, 4.62, 0.211, 0.13, 8.08, 0.14)
  const stair = face(root, d, e)
  box(stair, red, stair.length / 2, 5.07, 0.06, stair.length, 10.14, 0.16)
  box(stair, frame, 4.3, 6.92, 0.18, 3, 3.63, 0.24)
  box(stair, glazing, 4.3, 6.88, 0.32, 2.66, 3.2, 0.1)
  entry(stair, 4.3)
  gallery(root, b, c, 19, [12.35, 26, 29, 31.85, 40.7, 43.2, 46, 54.1])
  gallery(root, c, d, 10, [2, 12.9, 22.7, 25.1, 32], [30.55, 33.07])
  // Tapered canopy and bridge follow the raked edge of Commons Hall.
  const bridge = [
    [826.1, 367.8],
    [828.55, 383.2],
    [832.25, 384.8],
    [829.65, 367.75],
  ]
  mass(root, bridge, 4.59, 5.04, soffit)
  mass(root, bridge, 9.65, 10.51, trim)
  const side = face(root, bridge[0], bridge[1])
  for (const v of [0, -3.35]) {
    box(side, 0xadb8b5, 7.8, 5.54, v, 15.6, 1.1, 0.13)
    box(side, trim, 7.8, 6.13, v, 15.6, 0.085, 0.19)
    for (let i = 0; i <= 8; i++) box(side, trim, i * 1.94, 5.57, v + 0.08, 0.07, 1.18, 0.085)
    for (const x of [1, 4.4, 10.95, 14.6]) cyl(side, concrete, x, 4.86, v, 0.21, 9.72)
  }
}

function commonsHall(root) {
  mass(root, commons, 0, 10.12, concrete)
  roofLine(root, commons, 10.57)
  const [a, b, c, d] = commons
  const west = face(root, a, b)
  box(west, red, 6.4, 4.07, 0.04, 12.8, 8.14, 0.16)
  slots(west, 14.8, 3.12, 11, 0.83, 8.13, 0.76)
  box(west, 0x423c39, 51.6, 4.45, 0.06, 5.7, 8.9, 0.145)
  const front = face(root, d, a)
  box(front, red, front.length / 2, 5.02, 0.04, front.length, 10.04, 0.15)
  box(front, glazing, 9.1, 5.09, 0.12, 1.6, 8.55, 0.08)
  box(front, frame, 9.1, 4.88, 0.18, 1.6, 0.12, 0.074)
  box(front, soffit, 10.04, 5.09, 0.15, 0.22, 8.56, 0.24)
  const court = face(root, c, d)
  box(court, gold, court.length / 2, 4.84, 0.06, court.length, 9.68, 0.16)
  for (const x of [5.9, 13.85, 26.65]) {
    entry(court, x)
    entry(court, x, balcony, 1.42)
  }
  box(court, soffit, 15.4, 4.81, 1.68, 30.8, 0.42, 3.46)
  box(court, trim, 15.4, 5.47, 3.35, 30.8, 1.02, 0.17)
  box(court, trim, 15.4, 10.03, 1.66, 30.8, 0.94, 3.57)
  // The south wall carries this end of the gallery beside the corner doors.
  for (let i = 1; i <= 9; i++) cyl(court, concrete, i * 3.4, 4.87, 3.22, 0.216, 9.74)
}

// Lift the soffit toward the tip without tilting the parapet. The
// change in pitch occurs at the end of the regular window bays.
function rake(mesh, moveTop, moveBase) {
  const geo = mesh.geometry,
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    if (y > 0.01 ? moveTop : moveBase)
      pos.setY(i, y + Math.max(0, mesh.position.x + pos.getX(i) - 886.65) * 0.168)
  }
  geo.computeVertexNormals()
}

// One continuous pane beneath the sloping head. Preserve the unit
// footprint so the instanced wall and the walking index agree.
function slopingGlass(f, start, length, left, right) {
  const geometry = new BoxGeometry(),
    pos = geometry.attributes.position
  const height = Math.max(left, right)
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) pos.setY(i, (pos.getX(i) < 0 ? left : right) / height - 0.5)
  }
  geometry.computeVertexNormals()
  mesh(f, geometry, glazing, start + length / 2, height / 2, 0.026, length, height, 0.115)
  const slope = Math.atan2(right - left, length)
  box(
    f,
    frame,
    start + length / 2,
    (left + right) / 2 - 0.045,
    0.1,
    Math.hypot(length, right - left),
    0.095,
    0.13,
  ).rotation.z = slope
}

function studentHall(root) {
  const [a, b, c, d, e] = student
  const tip = [905.15, 429.85],
    cut = [905.1, 428.35]
  const shoulder = [886.65, 430.16]
  const upper = [a, shoulder, tip, cut, d, e]
  rake(mass(root, [a, shoulder, b, c, d, e], 0, 4.56, gold), true, false)
  rake(mass(root, upper, 4.56, 4.92, soffit), true, true)
  rake(mass(root, upper, 4.92, 15.35, concrete), false, true)
  roofLine(root, upper, 15.8)
  const south = face(root, a, tip)
  box(south, 0x413b3a, 10.1, 7.08, 0.065, 19.6, 13.8, 0.16)
  box(south, red, 17.15, 7.48, 0.15, 6.14, 13.02, 0.16)
  box(south, gold, 10.65, 1.5, 0.21, 9, 3, 0.18)
  slots(south, 22.55, 3.08, 17, 5.96, 13.52, 0.83)
  const north = face(root, d, e)
  slots(north, 1.72, 3.07, 16, 5.96, 13.52, 0.84)
  const rear = face(root, b, c)
  const front = face(root, c, d)
  for (const f of [front, rear]) {
    const rise = f === rear ? 0 : 2.5
    if (rise) slopingGlass(f, 0, f.length, 7.06, 4.56)
    else box(f, glazing, f.length / 2, 3.53, 0.035, f.length, 7.06, 0.14)
    box(f, frame, f.length / 2, 3.34, 0.16, f.length, 0.1, 0.12)
    const n = Math.round(f.length / 1.75)
    for (let i = 0; i <= n; i++) {
      const h = 7.1 - (rise * i) / n
      box(f, frame, (i * f.length) / n, h / 2, 0.147, 0.087, h, 0.14)
    }
  }
  entry(rear, 1.57, 0, 2.16)
  for (const x of [0.33, 2.81]) box(rear, gold, x, 1.34, 0.63, 0.12, 2.68, 1.22)
  box(rear, gold, 1.57, 2.68, 0.63, 2.6, 0.13, 1.26)
  slopingGlass(south, 74.38, 14.87, 4.56, 7.06)
  for (let i = 0; i < 9; i++) {
    const h = 4.56 + (2.5 * i) / 9
    box(south, frame, 74.38 + (14.87 * i) / 9, h / 2, 0.144, 0.088, h, 0.12)
  }
  box(south, frame, 81.8, 3.36, 0.136, 14.9, 0.1, 0.12)
  for (const x of [0.19, 3.43])
    box(rear, frame, x, 3.56, 0.18, 0.125, 7.1, 0.19).rotation.z = x < 1 ? -0.051 : 0.051
  for (const x of [23, 71.46]) entry(south, x, 0, 1.74)
  for (const x of [29, 36, 43, 50]) panel(south, 0x756c59, x, 2.04, 0.07, 1.23, 0.61)
  for (const x of [8.1, 14.4, 20.57, 26.65, 32.75, 39, 45, 48]) entry(north, x)
  box(north, gold, 24.8, 3.45, 1.1, 44.2, 0.24, 2.28)
  // Eight unequal lights in the precast wedge. The ends of the two
  // blades flank a recessed strip of glass over the entrance.
  const blade = face(root, cut, d)
  // The pin lights sit at the corners of interlocking precast panels.
  // Stagger the joints and vary the aggregate across successive panels.
  for (const [i, joint] of [10.65, 8.4, 12.62, 9.9, 11.53, 8.64, 10.1, 7.96, 9.4, 8.67].entries()) {
    const pitch = blade.length / 10,
      x = pitch * (i + 0.5),
      bottom = 8.08 - 0.3 * i
    const finish = [0xd7c6b1, 0xf0e6d6, 0xe6d7c9, 0xdfcdb6][i % 4]
    panel(blade, finish, x, (15.35 + joint) / 2, 0.018, pitch - 0.027, 15.35 - joint)
    panel(
      blade,
      i % 2 ? 0xe1d2c4 : 0xdacbbb,
      x,
      (bottom + joint) / 2,
      0.018,
      pitch - 0.027,
      joint - bottom - 0.027,
    )
    panel(blade, 0xb8a794, x, joint, 0.023, pitch, 0.031)
    panel(blade, 0xb8a794, pitch * i, (15.35 + bottom) / 2, 0.023, 0.032, 15.35 - bottom)
  }
  for (const [s, y, w, h] of [
    [0.13, 10.7, 0.6, 0.46],
    [0.16, 8.42, 0.63, 0.48],
    [0.34, 9.68, 0.7, 1.77],
    [0.48, 11.64, 0.97, 1.78],
    [0.61, 8.48, 0.58, 0.83],
    [0.77, 10.04, 0.5, 0.46],
    [0.8, 8.02, 0.72, 0.5],
    [0.93, 8.62, 0.64, 1.7],
  ]) {
    box(blade, frame, s * blade.length, y, 0.045, w + 0.1, h + 0.1, 0.14)
    box(blade, glazing, s * blade.length, y, 0.132, w, h, 0.05)
  }
  box(blade, trim, -0.35, 11.96, 0, 0.79, 7.9, 0.155)
  box(south, trim, south.length + 0.35, 11.96, 0, 0.79, 7.9, 0.155)
  const end = face(root, tip, cut)
  box(end, glazing, 0.75, 11.86, 0.085, 1.35, 6.78, 0.19)
  for (const y of [8.49, 11.12, 13.48]) box(end, frame, 0.75, y, 0.19, 1.31, 0.095, 0.095)
  // Shallow monitor on the long roof, offset toward the high east end.
  box(north, soffit, 23, 16.22, -7.85, 17.55, 0.9, 4.2)
  box(north, trim, 23, 16.75, -7.85, 17.85, 0.22, 4.56)
}

export function businessComplex(root, plant) {
  academicHall(root)
  commonsHall(root)
  studentHall(root)
  court(root, plant)
}
