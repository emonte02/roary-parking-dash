// Building 08. Local metres east and south of the transverse spine.
// The four levels and roof have north to the left. Only level 2 reaches
// the lake parapets. Levels 3 and 4 span the gap between paired towers.
import * as T from 'three'
import { box, cyl, group, label, mesh } from '../../art.js'
import { face, mass, windowGrid } from '../../core-art.js'
import { glazing, membrane } from '../../materials.js'
import { doors, paving } from '../../plazas.js'
import { CASE, caseX as X, caseZ as Z, bridge, wingPortal, portico, labBay, bayOutline } from './plan.js'

const stone = 0xccc5b7,
  panel = 0xe9e7e1,
  limestone = 0xf4f1dc,
  enamel = 0xdce6ed,
  shadow = 0x827f77,
  roof = 0x948f89
const dark = 0x26303a,
  metal = 0xb1b6b4,
  rail = 0xf0f1ea,
  coping = 0x964057
const half = Math.PI / 2
const sides = [-1, 1]

// Level 2 wraps three sides of the court. The thin south link is open
// to the sky and has its own deck, stairs and guardrails.
const second = [
  [-26.12, -11.74],
  [26.12, -11.74],
  [26.12, -8.27],
  [38.32, -8.27],
  [38.32, 40.74],
  [26.12, 40.74],
  [26.12, 43.59],
  [10.74, 43.59],
  [10.74, 3.47],
  [-10.74, 3.47],
  [-10.74, 43.59],
  [-26.12, 43.59],
  [-26.12, 40.74],
  [-38.32, 40.74],
  [-38.32, -8.27],
  [-26.12, -8.27],
]
function parapet(g, ring, top) {
  let [u, v] = ring.at(-1)
  for (const [x, z] of ring) {
    const edge = face(g, (u + x) / 2, (v + z) / 2, Math.atan2(v - z, x - u))
    const length = Math.hypot(x - u, z - v)
    box(edge, stone, 0, top + 0.16, 0, length + 0.13, 0.35, 0.22)
    box(edge, coping, 0, top + 0.37, 0, length + 0.17, 0.19, 0.25)
    u = x
    v = z
  }
}

function vents(g, x, z) {
  box(g, shadow, x, 0.09, z, 1.5, 0.18, 1.5)
  cyl(g, metal, x, 0.48, z, 0.36, 0.65)
  cyl(g, dark, x, 0.81, z, 0.32, 0.16)
  cyl(g, panel, x, 0.94, z, 0.56, 0.16)
}
function slats(g, x, y, z, w, h, count, finish = metal) {
  box(g, dark, x, y, z, w, h, 0.13)
  for (let i = 0; i < count; i++)
    box(g, finish, x, y + h * ((i + 0.5) / count - 0.5), z + 0.1, w, 0.055, 0.13).rotation.x = 0.3
}

function projectingBay(g) {
  const { face: x, north, south, cheek } = labBay
  const bay = face(g, x, (north + south) / 2, -half)
  const width = south - north
  const opening = width - 2 * cheek
  for (const side of sides) {
    box(bay, stone, (side * (width - cheek)) / 2, 2.17, 0.07, cheek, 4.34, 0.16)
    box(bay, shadow, (side * (opening - 0.06)) / 2, 2.01, 0.075, 0.06, 2.95, 0.14)
  }
  box(bay, dark, 0, 2.02, 0.012, opening, 3, 0.04)
  box(bay, glazing, 0, 2.03, 0.055, opening - 0.2, 2.78, 0.085)
  for (const u of [-1, 0, 1]) box(bay, metal, u * 0.94, 2.03, 0.12, 0.06, 2.85, 0.08)
  box(bay, stone, 0, 0.3, 0.1, opening, 0.55, 0.24)
  box(bay, stone, 0, 3.97, 0.1, width, 0.82, 0.22)
  box(bay, shadow, 0, 3.49, 0.18, opening, 0.14, 0.36)
}

// Both the lab roofs and the apron corners follow these unequal setbacks.
function labLimits(s) {
  return s < 0 ? { front: -30.1, inner: -19.2 } : { front: -32.8, inner: -16.2 }
}

// Two unequal, single-storey laboratories flank the north approach.
// Each roof runs back into the white sunshade at the second floor.
function laboratory(g, s) {
  const west = s < 0
  const { front, inner } = labLimits(s)
  const setback = west ? -17.6 : -20.6
  const outside = west ? 28.55 : 29.05,
    end = west ? 39.55 : 38.21
  const top = group(g, 0, 4.36, 0)
  const outline = [
    [13.65, front],
    [outside, front],
    [outside, setback],
    [end, setback],
    [end, -8.27],
    [26.12, -8.27],
    [26.12, -11.74],
    [10.65, -11.74],
    [10.65, inner],
    [13.65, inner],
    ...(west ? [] : bayOutline.slice().reverse()),
  ].map(([x, z]) => [s * x, z])
  mass(top, outline, -0.02, 0.08, membrane)
  parapet(top, outline, 0.08)
  vents(top, s * 20, -22)
  vents(top, s * 29, -13)
  if (west) {
    box(top, metal, -23, 0.51, -15, 3.14, 1.04, 2.17)
    slats(top, -23, 0.6, -13.86, 2.85, 0.64, 5)
    // Covered service yard by the pedestrian bridge.
    box(g, 0x49749b, -34, 3.54, -23.74, 10.95, 0.37, 12.3)
    for (let j = 0; j < 8; j++) box(g, 0x7792ae, -29.25 - j * 1.36, 3.75, -23.74, 0.065, 0.055, 12.3)
    // Keep each support in a gap between doors, behind the front walk.
    for (const x of [-29, -34.58, -38.4]) box(g, metal, x, 1.7, -28.61, 0.18, 3.4, 0.18)
    box(g, metal, -34, 3.318, -29.33, 10.93, 0.16, 0.17)
    for (const x of [-29, -34.58, -38.4]) box(g, metal, x, 3.29, -28.91, 0.16, 0.156, 1.12)
  }
  const w = outside - 13.65
  const wall = face(g, s * (13.65 + w / 2), front, Math.PI)
  box(wall, stone, 0, 2.16, 0.03, w, 4.32, 0.08)
  box(wall, glazing, 0, 2.64, 0.12, w - 2.87, 1.12, 0.13)
  box(wall, shadow, 0, 3.26, 0.21, w - 2.8, 0.1, 0.22)
  box(wall, stone, 0, 1.05, 0.16, w - 2.87, 1.97, 0.14)
  const flank = face(g, s * outside, (front + setback) / 2, s * half)
  box(flank, stone, 0, 2.14, 0.04, setback - front, 4.28, 0.12)
  slats(flank, 0, 2.65, 0.13, 8.6, 1.18, 6, dark)
  const yard = face(g, (s * (end + outside)) / 2, setback, Math.PI)
  box(yard, glazing, 0, 2.71, 0.08, end - outside - 1, 1.07, 0.14)
  box(yard, 0x494b4b, 0, 1.32, 0.14, 3.16, 2.64, 0.12)
  const entry = face(g, s * 13.65, (front + inner) / 2, -s * half)
  if (west) box(entry, glazing, 0, 2.63, 0.07, inner - front - 1.7, 1.16, 0.13)
  else {
    projectingBay(g)
    // Stop the high strip at the returns instead of drawing through them.
    for (const [a, b] of [
      [front + 0.85, labBay.north],
      [labBay.south, inner - 0.85],
    ])
      box(entry, glazing, (a + b - front - inner) / 2, 2.63, 0.07, b - a, 1.16, 0.13)
  }
  doors(entry, s * ((inner - front) / 2 - 2.23), 0.23, 1)
}

// The stair looks through both square openings along the deck. Only
// the edges carry the lintel. Set the glazed doors back at the wing.
function wingEntrance(g, s) {
  const { inner, outer, pierDepth, soffit, doorFace } = wingPortal
  const { front, back, height, halfWidth } = bridge
  const mid = (front + back) / 2
  const pierX = (s * (inner + outer)) / 2
  const width = outer - inner
  const depth = front - back + pierDepth
  const span = halfWidth - inner
  const center = s * (inner + span / 2)
  const opening = front - back - pierDepth
  for (const d of sides) {
    const z = d < 0 ? back : front
    box(g, limestone, pierX, soffit / 2, z, width, soffit, pierDepth)
    // The inner returns stay in shade even when mobile shadows are off.
    box(g, shadow, pierX, (height + soffit) / 2, mid + (d * opening) / 2, width, soffit - height, 0.028)
    for (const y of [2.94, height, 6.02, soffit])
      box(g, 0x958c80, pierX, y, z, width + 0.018, 0.025, pierDepth + 0.018)
    const jamb = (s * (outer + halfWidth)) / 2
    box(g, limestone, jamb, height - 0.73, z, halfWidth - outer, 1.46, 0.28)
    guard(g, jamb, height, z, halfWidth - outer)
  }
  box(g, limestone, center, (soffit + 8.99) / 2, mid, span, 8.99 - soffit, depth)
  box(g, coping, center, 9.07, mid, span + 0.06, 0.19, depth + 0.07)
  box(g, 0x999287, center, soffit - 0.04, mid, span, 0.08, opening)
  cyl(g, dark, pierX, soffit - 0.095, mid, 0.18, 0.04)
  cyl(g, 0xffedb0, pierX, soffit - 0.12, mid, 0.127, 0.016)

  const end = face(g, s * halfWidth, mid, -s * half)
  box(end, dark, 0, (height + soffit) / 2, 0.04, opening + 0.18, soffit - height, 0.1)
  const entry = group(end, 0, height, 0)
  for (const side of sides) {
    box(entry, glazing, (side * opening) / 4, 1.19, 0.11, opening / 2 - 0.09, 2.29, 0.08)
    box(entry, metal, side * 0.1, 1.14, halfWidth - doorFace, 0.045, 0.63, 0.06)
  }
  box(entry, glazing, 0, 2.73, 0.11, opening - 0.1, 0.51, 0.08)
  box(entry, metal, 0, 2.4, 0.125, opening, 0.088, 0.09)
}

// From the lake, turn under the mural at grade. The return glazing stops
// short of this opening. Leave the full depth of the two side reveals.
function lowerEntrance(g, s) {
  const { back, front, recess, wall } = portico
  const mid = (front + back) / 2
  const bay = face(g, s * recess, mid, -s * half)
  const depth = recess - wall
  const span = front - back
  box(bay, shadow, 0, 3.57, depth / 2, span, 1.03, depth + 0.04)
  box(bay, dark, 0, 1.55, 0.06, span, 3.05, 0.13)
  box(bay, glazing, 0, 2.68, 0.14, 2.12, 0.62, 0.08)
  box(bay, metal, 0, 2.31, 0.17, 2.17, 0.08, 0.09)
  for (const d of sides) {
    box(bay, shadow, d * (span / 2 - 0.12), 1.52, depth / 2, 0.24, 3.04, depth)
    box(bay, metal, d * 1.06, 1.54, 0.16, 0.065, 3.02, 0.11)
    box(bay, glazing, d * 0.52, 1.25, 0.14, 0.96, 1.98, 0.08)
    box(bay, metal, d * 0.52, 0.18, 0.16, 0.97, 0.16, 0.07)
    box(bay, rail, d * 0.12, 1.14, 0.25, 0.043, 0.55, 0.068)
  }
  box(bay, 0x595854, 0, 0.052, 1.18, 2.12, 0.024, 1.98)
  const glazingRun = 40.56 - front
  const windows = face(g, s * wall, front + glazingRun / 2, -s * half)
  windowGrid(windows, 0, 2.06, 0.08, glazingRun - 0.24, 3.4, 6, 1, shadow, 0.1)
  box(windows, stone, 0, 0.18, 0.15, glazingRun, 0.36, 0.32)
  box(windows, dark, 0, 3.87, 0.12, glazingRun, 0.17, 0.28)
}

// Leave the walk below each projecting laboratory wing open.
function lakeWing(g, s) {
  const front = face(g, 18.43 * s, 43.59)
  box(front, shadow, 0, 4.19, -7.51, 15.3, 0.21, 15.06)
  box(front, stone, 0, 4.09, 0, 15.38, 1.7, 0.36)
  box(front, stone, 0, 8.33, 0.06, 15.38, 1.27, 0.22)
  box(front, 0xc0b7a7, 0, 5.88, 0.04, 12.59, 1.92, 0.16)
  for (let i = -20; i <= 20; i++) box(front, 0xa2998a, i * 0.304, 5.9, 0.13, 0.023, 1.95, 0.038)
  for (let i = 0; i < 6; i++) box(front, 0x978f81, 0, 5.04 + i * 0.32, 0.14, 12.43, 0.024, 0.035)
  slats(front, 0, 7.29, 0.1, 12.61, 0.96, 7, 0x3f4547)
  for (let i = -3; i <= 3; i++) box(front, metal, i * 1.59, 7.3, 0.26, 0.042, 0.96, 0.06)
  for (const d of sides) box(front, stone, d * 6.99, 4.45, -0.57, 1.41, 8.9, 1.26)
  lowerEntrance(g, s)
  wingEntrance(g, s)
  // The return faces the lake stair. A gridded cement screen fills the
  // upper panel, above a deep and shaded ground-floor setback.
  const inner = face(g, 10.74 * s, 37.51, -s * half)
  box(inner, 0xc6bfb0, 0, 6.46, 0.05, 11.99, 2.9, 0.17)
  for (let j = 0; j < 38; j++) box(inner, 0x9b9286, j * 0.309 - 5.72, 6.46, 0.15, 0.024, 2.83, 0.031)
  for (let j = 0; j < 9; j++) box(inner, 0xa7a093, 0, 5.18 + j * 0.32, 0.15, 11.7, 0.024, 0.031)
  box(inner, stone, 0, 4.29, 0.1, 12.11, 1.42, 0.34)
  const court = face(g, 10.74 * s, 15.93, -s * half)
  box(court, stone, 0, 6.56, 0.04, 24.89, 4.44, 0.14)
  slats(court, 0, 7.21, 0.17, 21.84, 0.9, 5, dark)
  box(court, stone, 0, 4.18, 0.16, 24.89, 0.68, 0.5)
  if (s > 0) {
    // East arcade is recessed by almost three metres on the first floor.
    for (const z of [6, 13.73, 21.17, 28.32]) box(g, stone, 11.04, 2.04, z, 0.66, 4.08, 0.65)
  }
  const lobby = face(g, s > 0 ? 13.65 : -10.65, 15, -s * half)
  windowGrid(lobby, 0, 1.99, 0.08, 25.86, 3.71, 15, 2, shadow, 0.11)
  for (const offset of [-6.6, 6.6]) doors(lobby, offset, 0.32, 1)
  const flank = face(g, 38.32 * s, 25.3, s * half)
  box(flank, stone, 0, 4.35, 0.01, 30.84, 8.71, 0.13)
  box(flank, glazing, 0, 7.25, 0.13, 27.8, 0.95, 0.18)
  box(flank, shadow, 0, 6.71, 0.19, 27.88, 0.09, 0.25)
  for (const x of [-10.9, -3.6, 3.6, 10.9]) {
    if (s < 0) {
      box(flank, 0x454747, x, 1.52, 0.15, 3.29, 3.04, 0.14)
      box(flank, dark, x, 1.5, 0.23, 0.06, 2.95, 0.05)
    } else slats(flank, x, 2.75, 0.16, 5.32, 1.06, 6, shadow)
  }
  const outside = face(g, s * 32.22, 40.74)
  box(outside, stone, 0, 4.43, 0.02, 12.19, 8.86, 0.1)
  slats(outside, 0, 6.68, 0.1, 9.1, 1.99, 10, 0x9c9990)
  box(outside, 0xb1ab9d, 0, 2.26, 0.08, 9.1, 2.44, 0.12)
}

// At each end the open landings face the service drive. The south core
// has a tall dark reveal and a circular grille just below the roof.
function towers(g, s) {
  const side = face(g, 38.32 * s, 0.65, s * half)
  box(side, shadow, 0, 8.44, 0, 11.6, 16.88, 0.43)
  box(side, 0x57574f, 0, 1.72, 0.24, 6.72, 3.42, 0.19)
  for (const d of sides) {
    box(side, 0x3d4145, d * 1.62, 1.61, 0.34, 3.15, 3.21, 0.11)
    box(side, metal, d * 0.22, 1.42, 0.41, 0.06, 0.55, 0.1)
  }
  for (const y of [4.4, 8.63, 12.8]) {
    slats(side, 0, y + 1.86, 0.28, 6.96, 1.76, 8)
    for (const x of [-2.36, -0.72, 0.72, 2.36]) box(side, metal, x, y + 1.86, 0.46, 0.06, 1.76, 0.12)
    box(side, shadow, 0, y - 0.1, 0.82, 12.12, 0.25, 1.94)
    box(side, stone, 0, y + 0.39, 1.81, 12.27, 1.1, 0.23)
  }
  box(side, stone, 0, 16.28, 0.84, 14.22, 1.56, 2.26)
  box(side, coping, 0, 17.15, 1.8, 14.33, 0.22, 0.33)
  for (const d of sides) {
    // The caps have nearly the same inboard edge. Only the southern
    // pair projects past the gallery by the full width of the reveal.
    const south = d > 0
    const z = south ? 7.71 : -7.04
    const center = south ? 39.57 : 38.72
    const width = south ? 6.34 : 4.66
    const t = face(g, s * center, z, south ? 0 : Math.PI)
    box(t, stone, 0, 7.92, -0.41, south ? 5.11 : 4.45, 15.84, 3.74)
    box(t, stone, -s * (south ? 1.86 : 1.54), 8, 1.84, 1.37, 16, 1.33)
    if (south) {
      box(t, dark, s * 1.68, 8.17, 1.52, 1.68, 13.54, 0.22)
      box(t, dark, s * 2.55, 8.17, 0.45, 0.18, 13.54, 2.26)
      box(t, stone, s * 0.25, 7.74, 1.85, 1.29, 15.48, 1.34)
    } else {
      const slit = face(g, 40.8 * s, z, s * half)
      for (const y of [4.4, 8.63, 12.8]) {
        box(slit, dark, 0.68 * s, y + 1.63, 0.19, 1.5, 3.24, 0.14)
        box(slit, stone, 0.68 * s, y + 0.15, 0.46, 1.81, 0.32, 0.76)
        box(slit, metal, 0.68 * s, y + 0.89, 0.78, 1.71, 0.07, 0.09)
      }
    }
    box(t, stone, 0, 16.45, 0, width, 4.31, 5.11)
    box(t, roof, 0, 18.62, 0, width - 0.38, 0.06, 4.71)
    for (const i of sides) {
      box(t, metal, (width / 2 - 0.07) * i, 18.82, 0, 0.17, 0.57, 5.18)
      box(t, metal, 0, 18.82, 2.5 * i, width - 0.02, 0.57, 0.17)
    }
    const grille = group(t, s * d * (south ? 1.38 : 0.85), 16.68, 2.59)
    cyl(grille, shadow, 0, 0, 0, 1.06, 0.12).rotation.x = half
    for (let i = -6; i <= 6; i++)
      box(grille, panel, 0, i * 0.147, 0.095, 2 * Math.sqrt(1 - (i * 0.147) ** 2), 0.09, 0.095)
  }
}

// All dimensions are exterior wall positions. Model the projections
// separately so their soffits throw a shadow across the glass ribbons.
function spine(g) {
  function wall(x1, x2, north, south, base, top) {
    box(g, panel, (x1 + x2) / 2, (base + top) / 2, (north + south) / 2, x2 - x1, top - base, south - north)
  }
  wall(-10.7, 10.7, -7.59, 9.89, 8.63, 12.8)
  wall(-7.54, 7.54, -5.87, 8.77, 12.8, 16.95)
  wall(-3.06, 3.06, 8.77, 10.07, 12.8, 16.95)
  for (const s of sides) {
    const segment = (left, right, ...rest) => wall(s < 0 ? -right : left, s < 0 ? -left : right, ...rest)
    segment(10.7, 26.12, -7.59, 8.1, 8.63, 12.8)
    segment(26.12, 38.32, -4.32, 7.4, 8.63, 12.8)
    segment(7.54, 23.05, -7.59, 8.77, 12.8, 16.95)
    segment(23.05, 29.25, -7.59, 7.31, 12.8, 16.95)
    segment(29.25, 38.32, -4.15, 7.31, 12.8, 16.95)
    towers(g, s)
  }
  mass(
    g,
    [
      [-38.45, -7.72],
      [38.45, -7.72],
      [38.45, 8.65],
      [35.56, 8.65],
      [35.56, 10.62],
      [-35.56, 10.62],
      [-35.56, 8.65],
      [-38.45, 8.65],
    ],
    16.93,
    17.08,
    membrane,
  )
  for (const s of sides) {
    box(g, shadow, s * 30.14, 17.16, -5.89, 4.89, 0.24, 2.56)
    box(g, metal, s * 30.14, 17.32, -5.89, 4.62, 0.12, 2.31)
    box(g, stone, s * 35.96, 12.81, -6.36, 0.83, 8.77, 3.94)
    box(g, panel, s * 30.7, 6.56, -8.28, 9, 4.27, 0.42)
  }
  for (const x of [-21.5, 16.5]) {
    const unit = group(g, x, 17.08, 3.9)
    vents(unit, 0, 0)
    vents(unit, 1.65, 0)
  }
  box(g, stone, 0, 17.45, -4.6, 6.37, 0.91, 2.44)
  box(g, coping, 0, 17.99, -4.6, 6.51, 0.18, 2.56)
  slats(g, 0, 17.5, -3.37, 5.38, 0.49, 3)
  northElevation(g)
  southElevation(g)
}

function northElevation(g) {
  const n = face(g, 0, -7.59, Math.PI)
  // Lower strip, flared sunshade and deep lintel over the open passage.
  box(n, enamel, 0, 5.46, 4.18, 52.42, 2.62, 0.44)
  box(n, glazing, 0, 7.3, 4.24, 51.58, 1.14, 0.14)
  box(n, shadow, 0, 7.94, 4.31, 52.42, 0.23, 0.39)
  box(n, enamel, 0, 8.51, 4.41, 52.71, 0.96, 0.43)
  box(n, enamel, 0, 9.05, 2.24, 52.49, 0.23, 4.62).rotation.x = 0.247
  box(n, 0x58656b, 0, 8.01, 4.47, 52.53, 0.086, 0.34)
  box(n, metal, 0, 6.74, 4.45, 51.68, 0.062, 0.22)
  for (const s of sides) {
    box(n, glazing, s * 16.84, 10.84, 0.08, 18.55, 1.29, 0.17)
    box(n, glazing, s * 18.45, 14.96, 0.08, 21.81, 1.32, 0.17)
    box(n, enamel, s * 18.45, 12.89, 0.33, 21.8, 2.86, 0.89)
    box(n, shadow, s * 18.45, 11.46, 0.49, 21.81, 0.067, 0.63)
    box(n, metal, s * 18.45, 14.32, 0.49, 21.81, 0.074, 0.72)
    box(n, 0x667175, s * 16.84, 10.14, 0.16, 18.55, 0.095, 0.3)
    box(n, enamel, s * 32.51, 11.47, -2.96, 6.43, 5.46, 0.39)
    box(n, metal, s * 26.11, 9.06, 2.23, 0.13, 0.28, 4.62).rotation.x = 0.247
  }
  windowGrid(n, 0, 13.06, 0.07, 15.19, 6.59, 9, 4, metal, 0.079)
  // Keep the asymmetric white panel proud of the curtain wall mullions.
  // The narrow returns make its two edges visible from the crossing.
  box(n, enamel, 2.87, 13.09, 0.54, 5.21, 6.61, 0.37)
  for (const x of [0.24, 5.5]) box(n, 0x89949b, x, 12.67, 0.49, 0.06, 5.81, 0.44)
  box(n, enamel, 0, 16.01, 0.32, 71.53, 0.94, 0.94)
  box(n, shadow, 0, 15.52, 0.49, 71.45, 0.074, 0.57)
  box(n, 0x20344d, 0, 16.97, 0.37, 71.66, 1.07, 1.1)
  box(n, metal, 0, 17.56, 0.38, 71.71, 0.09, 1.16)
}

function southElevation(g) {
  for (const s of sides) {
    // Recessed ends, with the long white gallery returning at its ends.
    for (const [x, w, depth] of [
      [13.01, 19.89, 8.85],
      [29.11, 12.31, 7.5],
    ]) {
      const f = face(g, s * x, depth)
      for (const y of [10.23, 14.67]) {
        box(f, shadow, 0, y, 0.06, w, 2.87, 0.21)
        box(f, glazing, 0, y + 0.33, 0.23, w, 1.42, 0.18)
      }
      box(f, panel, 0, 12.33, 0.44, w, 1.44, 1.11)
      box(f, roof, 0, 12.62, 0.92, w, 0.26, 2.09)
      box(f, panel, 0, 12.49, 1.94, w, 1.03, 0.27)
      box(f, metal, 0, 13.17, 1.94, w, 0.081, 0.09)
      for (let j = 0; j <= Math.round(w / 3); j++)
        box(f, metal, w * (j / Math.round(w / 3) - 0.5), 13.07, 1.94, 0.059, 0.36, 0.08)
      for (const y of [11.27, 15.71]) box(f, shadow, 0, y, 0.43, w, 0.09, 0.76)
    }
    box(g, glazing, s * 6.91, 10.56, 9.98, 7.58, 1.42, 0.16)
    box(g, panel, s * 22.91, 12.77, 9.38, 0.24, 7.37, 2.77)
    box(g, panel, s * 35.51, 12.77, 8.36, 0.46, 7.37, 2.71)
  }
  windowGrid(g, 0, 12.47, 10.16, 6.24, 6.93, 4, 4, metal, 0.089)
  box(g, panel, 0, 16.27, 9.18, 71.64, 1.51, 3.43)
  box(g, coping, 0, 17.18, 10.77, 71.71, 0.31, 0.29)
  // Landing and doorway beneath the projecting center bay.
  box(g, shadow, 0, 8.65, 6.68, 21.49, 0.24, 6.48)
  box(g, stone, 0, 8.63, 9.98, 21.49, 0.58, 0.22)
  box(g, coping, 0, 8.98, 9.98, 21.52, 0.17, 0.26)
  windowGrid(g, 0, 6.4, 3.55, 21.46, 4.01, 12, 2, metal, 0.1)
  // The other split stair is under the spine. Its landing projects
  // into the palm court and the two returns rise toward the side doors.
  box(g, stone, 0, 2.06, 6.39, 4.69, 0.35, 3.26)
  cyl(g, stone, 0, 2.05, 6.82, 2.34, 0.41)
  box(g, shadow, 0, 1, 6.11, 3.65, 2, 2.27)
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.315
    const f = face(g, 2.23 * Math.sin(a), 6.82 + 2.23 * Math.cos(a), a)
    box(f, rail, 0.33, 2.78, 0, 0.055, 1.08, 0.055)
    for (let i = 1; i <= 4; i++) box(f, rail, 0, 2.26 + i * 0.26, 0, 0.73, 0.054, 0.054)
  }
  for (const s of sides) {
    box(g, stone, s * 8.69, 4.24, 5.89, 4.15, 0.32, 4.85)
    guard(g, s * 8.69, 4.4, 8.26, 4.15)
    const flight = face(g, 4.48 * s, 6.4)
    for (let j = 0; j < 13; j++)
      box(flight, stone, s * (j - 6) * 0.337, 2.15 + j * 0.169, 0, 0.343, 0.34, 3.09)
    box(flight, shadow, 0, 2.91, 0, 4.84, 0.28, 3.06).rotation.z = s * 0.464
    for (const y of [3.32, 3.61, 3.91, 4.26])
      box(flight, rail, 0, y, 1.51, 4.9, 0.064, 0.07).rotation.z = s * 0.464
    for (const x of [-2.13, 0, 2.13]) box(flight, rail, x, 3.76 + s * x * 0.5, 1.51, 0.067, 1.04, 0.067)
  }
  for (const s of sides) box(g, stone, s * 7.51, 4.19, 7.57, 0.5, 8.38, 0.5)
}

function guard(g, x, y, z, width) {
  const count = Math.ceil(width / 1.92)
  for (let j = 0; j <= count; j++) box(g, rail, x + width * (j / count - 0.5), y + 0.55, z, 0.065, 1.1, 0.065)
  for (let j = 1; j <= 5; j++) box(g, rail, x, y + j * 0.22, z, width, 0.045, 0.05)
}

const tiles = new T.TextureLoader().load('./case-tiles.svg')
tiles.colorSpace = T.SRGBColorSpace
tiles.anisotropy = 4
const painted = new T.MeshLambertMaterial({ map: tiles })
function mural(g, s) {
  // Sample a different half of the same texture on either side of the stair.
  const tile = new T.PlaneGeometry(wingPortal.inner - bridge.inside - 0.04, 1.46)
  const x = (s * (wingPortal.inner + bridge.inside)) / 2
  const uv = tile.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (s > 0 ? 0.5 : 0))
  mesh(g, tile, painted, x, 3.6, bridge.front + 0.04)
  mesh(g, tile, painted, -x, 3.6, bridge.back - 0.04).rotation.y = Math.PI
}

function lakeStair(g) {
  const { front, back, halfWidth, height, outside, inside, landing, radius, center } = bridge
  const width = outside - inside
  const deck = (front + back) / 2
  box(g, stone, 0, height - 0.17, deck, 2 * halfWidth, 0.34, front - back)
  const fascia = wingPortal.inner - inside
  guard(g, 0, height, back + 0.04, 2 * wingPortal.inner)
  for (const s of sides) {
    const x = s * (inside + fascia / 2)
    box(g, stone, x, 3.59, deck, fascia, 1.55, front - back + 0.02)
    mural(g, s)
    guard(g, x, height, front - 0.05, fascia)
  }
  // Twin outer flights rise south. The middle flight reverses at the
  // curved landing and arrives between the two painted tiles at level 2.
  const run = landing - front,
    rise = height / 2,
    pitch = Math.atan2(rise, run)
  function flight(x, w, returning) {
    const sign = returning ? -1 : 1
    const start = returning ? height : 0
    for (let i = 0; i < 13; i++) {
      const y = start + (sign * rise * (i + 0.5)) / 13
      box(g, stone, x, y - 0.135, front + (run * (i + 0.5)) / 13, w, 0.27, run / 13 + 0.012)
    }
    const span = Math.hypot(rise, run)
    const y = start + (sign * rise) / 2
    box(g, shadow, x, y - 0.29, (front + landing) / 2, w, 0.22, span).rotation.x = -sign * pitch
    for (const side of sides) {
      const u = x + side * (w / 2 - 0.052)
      for (const j of [0, 0.5, 1])
        box(g, rail, u, start + sign * rise * j + 0.55, front + run * j, 0.064, 1.1, 0.064)
      for (const h of [0.24, 0.5, 0.76, 1.02])
        box(g, rail, u, y + h, (front + landing) / 2, 0.054, 0.055, span + 0.08).rotation.x = -sign * pitch
      box(g, stone, u, y, (front + landing) / 2, 0.119, 0.47, span + 0.04).rotation.x = -sign * pitch
    }
  }
  for (const s of sides) flight(s * (inside + width / 2), width, false)
  flight(0, 2 * inside, true)
  // Radius and chord chosen to land at z=37.72 on sheet 02.
  const arc = Array.from({ length: 13 }, (_, i) => {
    const a = (i - 6) * 0.19
    return [radius * Math.sin(a), center + radius * Math.cos(a)]
  })
  mass(g, [[-outside, landing], ...arc, [outside, landing]], rise - 0.48, rise, stone)
  cyl(g, shadow, 0, 0.87, 35.75, 1.48, 1.74)
  for (let i = 1; i < arc.length; i++) {
    const [u, v] = arc[i - 1],
      [x, z] = arc[i]
    const f = face(g, (u + x) / 2, (v + z) / 2, Math.atan2(v - z, x - u))
    for (let j = 1; j <= 4; j++) box(f, rail, 0, 2.2 + j * 0.25, 0, 0.65, 0.053, 0.055)
    if (i % 2) box(g, rail, u, 2.7, v, 0.07, 1, 0.07)
  }
  for (const s of sides) guard(face(g, outside * s, 35.41, s * half), 0, 2.2, 0, 0.72)
}

// The existing PG6 bridge terminates at the lift on the west side of
// the forecourt. The two open flights are visible from the north drive.
function bridgeLanding(g) {
  const lift = group(g, -15.65, 0, -38)
  const east = face(lift, 2.94, 0, half)
  windowGrid(east, 0, 5.23, 0.03, 4.73, 10.42, 2, 4, metal, 0.11)
  slats(east, 0, 11.63, 0.03, 4.73, 1.24, 7, metal)
  doors(east, 0, 0.23, 1)
  paving(lift, 5.76, 0, 3.13, 12.91)
  for (const s of sides) {
    const x = s < 0 ? 4.06 : 5.75
    const h = s < 0 ? 5.31 : 1.77
    const z = s < 0 ? -3.29 : 3.29
    box(lift, stone, 4.87, h + 1.59, z, 4, 0.36, 1.79)
    guard(lift, 4.87, h + 1.77, z + s * 0.85, 3.9)
    for (const u of [3.37, 6.38]) box(lift, stone, u, h / 2 + 0.76, z, 0.34, h + 1.52, 0.34)
    for (let i = 0; i < 20; i++)
      box(lift, stone, x, h + (i - 9.5) * 0.177 - 0.11, s * (i - 9.5) * 0.25, 1.69, 0.22, 0.258)
    box(lift, shadow, x, h - 0.26, 0, 1.69, 0.23, 6.12).rotation.x = -s * 0.616
    for (const y of [0.26, 0.64, 1])
      box(lift, metal, x + s * 0.83, h + y, 0, 0.067, 0.076, 6.12).rotation.x = -s * 0.616
    for (const j of [-1, 0, 1])
      box(lift, metal, x + s * 0.83, h + 0.51 + j * 1.74, 2.46 * j * s, 0.081, 1.03, 0.08)
  }
}

// Long planters and slender palms lead from the PG6 crossing to the
// shaded entrance. Keep both the sprint line and east through-walk clear.
function forecourt(g) {
  paving(g, 0, -36.1, 17.2, 29)
  paving(g, 0, -12.81, 21.3, 17.58)
  // The paving widens between the low labs, then steps back at two
  // different depths. Keep the joints clear of the existing central run.
  for (const s of sides) {
    const { front: north, inner: south } = labLimits(s)
    for (const [a, b, edge] of [
      [north, -21.6, 8.6],
      [-21.6, south, 10.65],
    ]) {
      const x = (s * (edge + 13.65)) / 2
      box(g, 0xddd3c0, x, 0.005, (a + b) / 2, 13.65 - edge, 0.046, b - a)
      for (let z = b - 2; z > a; z -= 2) box(g, 0xb5ab9e, x, 0.03, z, 13.65 - edge, 0.009, 0.036)
    }
    box(g, 0xa39887, s * 12.67, 0.036, south - 2.23, 1.96, 0.018, 3.41)
  }
  // The east colonnade extends beyond the palm court. Carry the shaded
  // paving right to the glass, including the turn at the north lobby.
  box(g, 0xbab2a5, 12.15, 0.005, 14.8, 3, 0.046, 27.4)
  box(g, 0x8d867c, 13.31, 0.031, 14.8, 0.68, 0.014, 27.4)
  for (let j = 0; j < 15; j++) box(g, 0x978f83, 11.81, 0.03, 2.17 + j * 1.86, 2.32, 0.009, 0.038)
}

function landingGarden(g, plant) {
  // The curved seat is also the hard edge of the stair approach.
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.208
    const ledge = face(g, 3.37 * Math.sin(a), 35.74 + 3.37 * Math.cos(a), a)
    box(ledge, stone, 0, 0.28, 0, 0.78, 0.41, 0.52)
    box(ledge, shadow, 0, 0.1, 0, 0.74, 0.2, 0.32)
  }
  // Keep the full width of the flowering shrubs clear of the two
  // approaches across the lawn beside the lower flights.
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.156
    const x = 4.1 * Math.sin(a)
    const z = 37.16 + 4.1 * Math.cos(a)
    const border = face(g, x, z, a)
    box(border, 0x70523e, 0, 0.058, -0.27, 0.73, 0.053, 2.1)
    box(border, 0xbfac8e, 0, 0.082, 0.8, 0.8, 0.096, 0.1)
    plant(2, X + x, Z + z - 0.76, 1.23 + 0.16 * Math.cos(a * 4))
    plant(2, X + x, Z + z, 1.04)
    plant(3, X + x, Z + z + 0.53, 0.68 + 0.12 * Math.cos(i * 3))
  }
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const x = X + s * (6.24 + j * 0.93)
      const z = Z + 40.84 - j * 0.16
      plant(2, x, z, 1.36)
      plant(3, x, z + 0.62, 0.82)
    }
  }
}

function landscape(g, plant) {
  const palm = (x, z, h) => plant(0, X + x, Z + z, h)
  function bed(x, z, w, d) {
    box(g, stone, x, 0.22, z, w, 0.44, d)
    box(g, 0x514639, x, 0.45, z, w - 0.28, 0.05, d - 0.28)
    for (let j = 0; j < Math.ceil(d); j++)
      plant(
        j % 5 === 1 ? 3 : 2,
        X + x + 0.28 * Math.cos(j * 2),
        Z + z + ((j + 0.5) * d) / Math.ceil(d) - d / 2,
        1.28,
        0.44,
      )
  }
  forecourt(g)
  paving(g, 0, 12.22, 21.3, 32.48)
  paving(g, 0, 34.51, 33.7, 12.12)
  // Shade under the two spans and the soffits.
  // The concrete sill above the lift faces the north courtyard.
  box(g, stone, -2.05, 3.78, -8.46, 5.53, 0.35, 0.93)
  for (const s of sides) {
    box(g, shadow, 13.77 * s, 0.045, 35.4, 6.1, 0.02, 8.1)
    // A continuous shaded strip extends past the inner edge of the wing
    // to the two lower thresholds. The upper link ends much earlier.
    box(g, 0x99948a, 17.21 * s, 0.041, 29.85, 0.74, 0.012, 2.7)
  }
  box(g, 0xa19d93, 0, 0.041, -4.16, 21.3, 0.012, 15.2)
  box(g, 0x99948a, 0, 0.041, 29.9, 33.7, 0.012, 2.84)
  bed(0, -41.8, 3.16, 6.34)
  bed(0, -32.63, 3.54, 5.64)
  palm(-0.55, -41.1, 7.8)
  palm(0.39, -32.56, 9.21)
  for (const s of sides) {
    for (const [x, z, h] of [
      [6.88, -42, 10],
      [8.35, -33.1, 11.1],
      [8.35, -24.7, 10.5],
      [7.76, -17.5, 11.8],
    ]) {
      palm(s * x, z, h + s * 0.38)
      cyl(g, 0x795f47, s * x, 0.048, z, 0.76, 0.04)
    }
    for (let j = 0; j < 10; j++) plant(2, X + s * (14.91 + j * 1.36), Z + (s < 0 ? -31.3 : -34), 1.38)
    for (let j = 0; j < 3; j++) palm(s * (16.9 + j * 4.06), s < 0 ? -32.14 : -34.75, 7.76 - j * 0.98)
    for (const z of [14.14, 21.88, 26.53]) {
      // The west glass is flush with the upper wall. Leave a full walking
      // lane here as well as the wider covered arcade on the east.
      const center = s < 0 ? -6.97 : 7.56
      bed(center, z, s < 0 ? 2.62 : 3.28, z === 14.14 ? 4.51 : 3.48)
      palm(center + s * 0.11, z, 10.94 + Math.cos(z + s))
      if (z < 25) palm(s * 6.53, z - 0.77, 8.36 - s * 0.61)
    }
    for (const z of [-9.7, -3, 2.5]) box(g, stone, s * 7.51, 2.15, z, 0.53, 4.3, 0.55)
    paving(g, s < 0 ? -13.96 : 15.28, 48.06, 3.38, 15.1)
    paving(g, s * 39.72, 25.34, 2.82, 30.88)
    palm(s * 10.8, 46.18, 9.15 + s)
    palm(s * 23.35, 46.08, 8.58 - s)
    for (let j = 0; j < 8; j++) {
      const x = s * (17.81 + j * 0.99)
      plant(2, X + x, Z + 44.6, 1.65)
      plant(2, X + x + 0.34, Z + 44.21, 1.36)
    }
  }
  // Campus identification sits by the path, well below the window band.
  box(g, 0x162f53, 14.41, 0.88, -44.19, 3.49, 1.76, 0.36)
  box(g, 0xe3b453, 14.41, 1.78, -44.19, 3.52, 0.086, 0.4)
  label(g, 'CASE', 14.41, 1.13, -44.39, 2.08, 0.72, Math.PI)
  label(g, 'Computing, Arts, Sciences & Education', 14.41, 0.53, -44.39, 3.25, 0.35, Math.PI)
  landingGarden(g, plant)
  box(g, 0x213c59, -7.41, 0.64, 42.2, 1.73, 1.28, 0.21)
  label(g, 'CASE', -7.41, 0.79, 42.32, 1.51, 0.62)
  label(g, 'Building 08', -7.41, 0.33, 42.32, 1.31, 0.32)
}

export function computing(root, plant) {
  const g = group(root, X, 0, Z)
  const [west, east, lift, stair] = CASE
  for (const ring of [west, east, lift]) mass(root, ring, 0, 4.36, stone)
  mass(root, stair, 0, 2.02, shadow)
  mass(g, second, 4.16, 8.63, stone)
  mass(g, second, 8.63, 8.7, membrane)
  parapet(g, second, 8.7)
  for (const s of sides) {
    laboratory(g, s)
    lakeWing(g, s)
    const top = group(g, 0, 8.69)
    for (const [x, z] of [
      [18.1, 15.8],
      [21, 18.5],
      [30.2, 29.43],
      [33, 13.5],
    ])
      vents(top, x * s, z)
    const lobby = face(g, s * 10.65, -7.58, -s * half)
    windowGrid(lobby, 0, 2, 0.09, 16.68, 3.78, 9, 2, metal, 0.1)
    doors(lobby, 1.5, 0.33, 2)
  }
  box(g, shadow, 0, 4.11, -4.1, 21.33, 0.14, 15.34)
  windowGrid(face(g, -2.05, -8, Math.PI), 0, 2, 0.09, 5.41, 3.97, 3, 2, metal, 0.11)
  doors(face(g, -2.05, -8, Math.PI), 0, 0.32, 1)
  for (let i = 0; i < 13; i++) box(g, stone, 0, 0.09 * (i + 1), 0.43 + i * 0.33, 3.26, 0.18 * (i + 1), 0.34)
  for (const s of sides) box(g, rail, s * 1.6, 2, 2.36, 0.08, 0.08, 4.94).rotation.x = -0.482
  spine(g)
  lakeStair(g)
  bridgeLanding(g)
  landscape(g, plant)
}
