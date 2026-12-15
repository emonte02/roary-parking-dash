import { box, group, label, white } from '../../art.js'
import { glazing } from '../../materials.js'
import edges from './edges.json' with { type: 'json' }

const cement = 0xbdc8d9,
  pearl = 0xe5e5df,
  straw = 0xe2dac0,
  indigo = 0x506096,
  recess = 0x1b2027,
  aluminum = 0xb5bdc3

// An upper corner extends out over the street. Subtract that projection
// when joining each adjacent wall to the inner edge of the core.
const projection = 1.62
const northCore = { width: 8, depth: 4.7, face: 1.05 }
const southCore = { width: 13.5, depth: 6.7, face: 0.9 }

// A recess is a dark back, a pair of horizontal spandrels and solid webs
// between the openings. Panels face local +Z and share the garage cutaway.
function panel(p, a, b, y, h, color, depth, holes) {
  const x = (a + b) / 2
  const strip = (low, high) => box(p, color, x, y + (low + high) / 2, depth / 2, b - a, high - low, depth)
  const low = h * 0.35,
    high = h * 0.7
  strip(0, low)
  strip(high, h)
  let left = a
  for (const [u, v] of [...holes, [1, 1]]) {
    const right = a + (b - a) * u
    if (right > left)
      box(p, color, (left + right) / 2, y + (low + high) / 2, depth / 2, right - left, high - low, depth)
    left = a + (b - a) * v
  }
}

// Fractional intervals within one precast panel, read from the street.
const ribbon = [[0.055, 0.945]]
const rhythm = [
  [0.05, 0.18],
  [0.24, 0.31],
  [0.39, 0.69],
  [0.77, 0.86],
  [0.92, 0.98],
]
const square = [
  [0.085, 0.135],
  [0.29, 0.4],
  [0.445, 0.555],
  [0.6, 0.71],
  [0.865, 0.915],
]

function blades(p, x, y, pitch, z) {
  for (const d of [-1, 0, 1]) box(p, pearl, x + d * pitch, y, z, 0.19, 1.99, 0.55)
}

// The west and east walls have different ramp positions. Anchor the
// perforated panel and its fins to the actual arch, including after a move.
function flank(p, length, H, side, g) {
  const gate = g.gates.find((t) => t.flow === 'ramp' && t.face === (side < 0 ? 'W' : 'E'))
  const center = -side * (gate.at - g.cz)
  const half = Math.max(10.3, gate.width / 2 + 3.5)
  const a = center - half,
    b = center + half
  const north = northCore.depth - northCore.face
  const south = southCore.depth - southCore.face
  const start = -length / 2 + (side < 0 ? north : south)
  const end = length / 2 - (side < 0 ? south : north)
  const step = H / 5
  box(p, recess, (start + end) / 2, H / 2, 0.05, end - start, H, 0.08)
  for (let i = 0; i < 5; i++) {
    const y = i * step
    const middle = i === 0 ? [square[0], square[4]] : i === 2 ? [[0.29, 0.71]] : square
    panel(p, a, b, y, step, cement, 0.52, middle)
    if (i === 1 || i >= 3) blades(p, center, y + step * 0.525, half * 0.31, 0.67)
    for (const dir of [-1, 1]) {
      const x0 = dir < 0 ? start : b,
        x1 = dir < 0 ? a : end
      const office = dir === -side && i < 2
      const raised = dir === side && i >= 3
      const split = x0 + (x1 - x0) * (dir === side ? 0.5 : 0.625)
      for (const [l, r] of [
        [x0, split],
        [split, x1],
      ]) {
        panel(
          p,
          l,
          r,
          y,
          step,
          raised ? straw : office ? indigo : cement,
          raised ? 1.04 : office ? 0.84 : 0.48,
          raised || office ? rhythm : ribbon,
        )
      }
    }
  }
  // Thin ventilation slots cut the top of the projecting ochre pair.
  const goldA = side < 0 ? start : b,
    goldB = side < 0 ? a : end
  box(p, straw, (goldA + goldB) / 2, H + 0.38, 0.52, goldB - goldA, 0.76, 1.04)
  for (const t of [0.25, 0.75])
    box(p, recess, goldA + t * (goldB - goldA), H - 0.11, 1.054, (goldB - goldA) * 0.42, 0.22, 0.05)
  if (side < 0) {
    const w = (end - b) * 0.45
    box(p, pearl, end - w / 2 - 0.9, step * 0.57, 0.9, w, step * 0.9, 0.26)
    // Opaque clerestories and physical mullions keep these near-camera
    // bands inexpensive on the west approach.
    box(p, 0x394f66, end - w / 2 - 0.9, step * 0.57, 1.06, w - 1.2, 1.12, 0.09)
    for (let i = 1; i < 9; i++)
      box(p, pearl, end - w - 0.3 + (i * (w - 1.2)) / 9, step * 0.57, 1.12, 0.09, 1.12, 0.12)
    box(p, white, end - w / 2 - 0.9, step * 0.83, 1.41, w + 0.6, 0.16, 1.28)
  }
}

// Southern cores are wider and carry the paired dark glass strips around
// the return. The small northern towers have a single stack of square vents.
function tower(p, length, H, dir, south) {
  const { width: w, depth: d, face } = south ? southCore : northCore
  // County BuildingModel3D 299712 puts all four caps 4.56 m above
  // the deck. Its surface sits 0.39 m above H in the shared garage.
  const height = H + 0.39 + 4.56 - 0.19
  const x = dir * (length / 2 + projection - w / 2)
  const t = group(p, x, 0, face)
  const band = H * 0.4
  box(t, cement, 0, height / 2, -d / 2, w, height, d)
  box(t, pearl, 0, height, -d / 2, w + 0.32, 0.38, d + 0.32)
  box(t, aluminum, 0, height - 0.58, -d / 2, w + 0.08, 0.66, d + 0.08)
  const side = group(t, (dir * w) / 2, 0, -d / 2)
  side.rotation.y = (dir * Math.PI) / 2
  if (!south) {
    for (let i = 0; i < 5; i++) box(side, recess, 0, ((i + 0.52) * H) / 5, 0.04, 1.25, 1.2, 0.14)
    return
  }
  box(side, indigo, 0, band / 2, 0.04, d, band, 0.18)
  if (dir < 0) box(t, indigo, 0, band / 2, 0.05, w, band, 0.16)
  else box(t, straw, 0, (0.6 * H + height - 1) / 2, 0.05, w, height - 1 - 0.6 * H, 0.16)
  for (const s of [-1, 1]) {
    const u = s * d * 0.218
    box(side, glazing, u, (height - 0.46) / 2, 0.16, 1.24, height - 1.9, 0.14)
    for (let i = 1; i <= 5; i++) box(side, aluminum, u, (i * H) / 5, 0.25, 1.26, 0.18, 0.1)
  }
  const stair = -dir * 2.7
  box(t, glazing, stair, H / 2, 0.15, 2.07, H, 0.12)
  for (let i = 0; i < 5; i++) {
    const y = ((i + 0.53) * H) / 5
    box(t, glazing, dir * 2.94, y, 0.16, 3.85, 1.26, 0.1)
    box(t, aluminum, dir * 2.94, y - 0.66, 0.22, 4, 0.09, 0.25)
    box(t, pearl, stair, ((i + 1) * H) / 5, 0.76, 3.02, 0.14, 1.63)
  }
}

function southFront(p, length, H) {
  const edge = length / 2 + projection - southCore.width
  const panels = 6
  box(p, recess, 0, H / 2, 0.05, 2 * edge, H, 0.08)
  for (let j = 0; j < panels; j++) {
    const a = ((j / panels) * 2 - 1) * edge,
      b = (((j + 1) / panels) * 2 - 1) * edge
    for (let i = 0; i < 5; i++) {
      const gold = j >= 3 && i >= 3
      const blue = i < 2 && (j < 2 || j === 4)
      const color = gold ? straw : blue ? indigo : j === 2 && i >= 3 ? pearl : cement
      const deep = gold || (j === 2 && i >= 3)
      const holes =
        j === 4 && i < 2 ? square : i === 2 || (i >= 3 && j === 0) || (j >= 3 && i < 2) ? ribbon : rhythm
      panel(p, a, b, (i * H) / 5, H / 5, color, deep ? 1.08 : blue ? 0.85 : 0.51, holes)
      if (j === 4 && i < 2) blades(p, (a + b) / 2, ((i + 0.52) * H) / 5, (b - a) * 0.155, 1.06)
    }
    if (j >= 2) box(p, recess, (a + b) / 2, H - 0.48, 1.09, (b - a) * 0.83, 0.26, 0.04)
  }
  box(p, pearl, -edge * 0.57, 2.4, 1.31, 19, 0.21, 1.64)
  // The top screen stands off the vent below. Split the projecting
  // cornice where the white panels turn to gold.
  for (const j of [-1, 0, 1, 2]) {
    const span = edge / 3
    const x = (j + 0.5) * span
    box(p, j < 0 ? pearl : straw, x, H + 0.4, 0.54, span, 0.8, 1.08)
    box(p, recess, x, H * 0.6 - 0.16, 0.58, span - 0.36, 0.31, 0.18)
  }
  box(p, indigo, -0.72, H * 0.5, 0.59, 1.44, H * 0.2, 0.17)
}

function northFront(p, length, H, g) {
  const edge = length / 2 + projection - northCore.width
  const link = edges.find((edge) => edge.id === 'acc-pg5')
  const half = link.width / 2
  const door = g.cx - link.point[0]
  // The deck guard belongs to the shared garage. Break both the screen
  // and its dark backing over exactly the same interval at the ACC link.
  const sides = [
    [-edge, door - half],
    [door + half, edge],
  ]
  for (const [l, r] of sides) {
    box(p, recess, (l + r) / 2, H / 2, 0.05, r - l, H, 0.08)
  }
  box(p, recess, door, 0.6 * H, 0.05, link.width, 0.8 * H, 0.08)

  for (let i = 0; i < 5; i++) {
    const spans = i === 0 ? sides : [[-edge, edge]]
    for (const [a, b] of spans) {
      const n = Math.ceil((b - a) / 16)
      for (let j = 0; j < n; j++)
        panel(
          p,
          a + (j * (b - a)) / n,
          a + ((j + 1) * (b - a)) / n,
          (i * H) / 5,
          H / 5,
          cement,
          0.44,
          j % 3 === 1 ? rhythm : ribbon,
        )
    }
  }
  // The bridge keeps its own grade as the upper parking pitch changes.
  const soffit = link.point[1] + 3.06 - rise
  const lintel = Math.max(0.35, H / 5 - soffit)
  for (const d of [-1, 1]) box(p, pearl, door + d * (half + 0.15), soffit / 2, 0.4, 0.3, soffit, 0.72)
  box(p, pearl, door, soffit + lintel / 2, 0.5, link.width + 0.6, lintel, 1.15)
}

const storeBays = 11
const rise = 3.82
const cover = 5
const pierOffset = cover - 0.95

function returnSpan(g, side) {
  const face = side < 0 ? 'W' : 'E'
  const jamb = Math.max(...g.gates.filter((t) => t.face === face).map((t) => t.at + t.width / 2))
  return Math.max(0, Math.min(side < 0 ? 21 : 16, g.bottom - jamb - 1.6))
}

// Glazed side doors, narrow office lights and the corner pier under the
// canopy. Stay outside the shared ground-floor columns, which reach +0.35.
function cornerEntrance(p, length, side, span) {
  const wall = group(p, (side * length) / 2, -rise, -span / 2)
  wall.rotation.y = (side * Math.PI) / 2
  box(wall, cement, 0, 1.86, 0.22, span, 3.72, 0.36)
  const door = side * (1.92 - span / 2)
  box(wall, glazing, door, 1.63, 0.44, 2.48, 3.13, 0.1)
  for (const d of [-1, 0, 1]) box(wall, pearl, door + d * 1.22, 1.63, 0.52, 0.09, 3.16, 0.09)
  box(wall, pearl, door, 2.62, 0.54, 2.5, 0.1, 0.07)
  const width = span - 5.3
  box(wall, 0x35485d, side * 1.86, 2.16, 0.44, width, 1.05, 0.11)
  box(wall, 0x283746, side * 1.86, 2.59, 0.5, width, 0.19, 0.04)
  box(wall, pearl, side * 1.86, 1.6, 0.56, width + 0.15, 0.08, 0.37)
  for (const t of [-0.33, 0, 0.33]) box(wall, pearl, side * 1.86 + t * width, 2.13, 0.51, 0.17, 1.15, 0.15)
}

// The street arcade turns both corners. Keep the west return clear of the
// last driveway and its chevron posts even on a shorter garage.
function arcade(p, length, g) {
  const pitch = length / storeBays
  const west = 3.9,
    east = 3.2
  const w = length + west + east,
    x = (east - west) / 2
  box(p, pearl, x, 0.26, cover / 2, w, 0.85, cover)
  box(p, white, x, 0.72, cover - 0.09, w, 0.1, 0.22)
  box(p, aluminum, x, -0.15, cover - 0.48, w, 0.12, 0.13)
  for (const s of [-1, 1]) {
    const extent = s < 0 ? west : east
    const span = returnSpan(g, s)
    if (span < 6) continue
    cornerEntrance(p, length, s, span)
    const u = (s * (length + extent)) / 2
    box(p, pearl, u, 0.26, -span / 2, extent, 0.85, span)
    box(p, white, s * (length / 2 + extent - 0.09), 0.72, -span / 2, 0.22, 0.1, span)
    if (s < 0)
      label(
        p,
        'UNIVERSITY POLICE DEPARTMENT',
        s * (length / 2 + extent + 0.02),
        0.27,
        -span / 2,
        Math.min(12.4, span - 1),
        0.64,
        -Math.PI / 2,
        null,
        '#465469',
      )
  }
  for (let i = 0; i < storeBays; i++) {
    const center = (i + 0.5) * pitch - length / 2
    // Pale stone jambs, paired doors and transoms under the canopy.
    const street = group(p, center, -rise, 0)
    const shop = i >= 3 && i < storeBays - 1
    const width = pitch - (shop ? 1.1 : 1.84)
    box(street, cement, 0, 1.86, 0.21, pitch, 3.72, 0.36)
    box(street, glazing, 0, 1.69, 0.41, width, 3.19, 0.12)
    box(street, aluminum, 0, 2.63, 0.5, width + 0.14, 0.11, 0.11)
    if (shop || i === 0) {
      box(street, indigo, 0, 1.34, 0.48, 2.64, 2.5, 0.08)
      box(street, glazing, 0, 1.35, 0.54, 2.36, 2.34, 0.07)
      for (const s of [-1, 0, 1]) box(street, pearl, s * 1.21, 1.34, 0.59, 0.09, 2.5, 0.07)
      for (const s of [-1, 1]) box(street, aluminum, s * 0.15, 1.16, 0.67, 0.045, 0.63, 0.08)
    }
    // The sheltered walk has a regular line of inset downlights.
    box(street, white, 0, 3.635, 2.79, 0.43, 0.07, 0.43)
    if (i === 4 || i === 6) {
      box(street, indigo, 2.04, 1.34, 0.51, 1.24, 2.46, 0.09)
      box(street, straw, 2.04, 0.49, 0.57, 1.24, 0.09, 0.04)
      label(street, 'FIU', 2.04, 1.69, 0.58, 1, 0.51, 0, null, '#fff7eb', 'Georgia')
    }
  }
  label(p, 'PG5   ·   MARKET STATION', 0, 0.26, cover + 0.015, 12.5, 0.77, 0, null, '#243650')
}

// Separate these supports from the hideable roof so the shared walking
// index sees the same columns and shop thresholds as the player.
export function marketGrounds(root, plant, g) {
  const pitch = g.w / storeBays
  for (const s of [-1, 1]) {
    const span = returnSpan(g, s)
    if (span >= 6) box(root, aluminum, g.cx + s * (g.w / 2 + 0.44), 0.1, g.bottom - span / 2, 0.22, 0.2, span)
  }
  for (let i = 0; i <= storeBays; i++) {
    const x = g.left + i * pitch
    box(root, pearl, x, 1.76, g.bottom + pierOffset, 0.63, 3.52, 0.63)
    box(root, white, x, 3.53, g.bottom + pierOffset, 0.81, 0.25, 0.81)
    box(root, cement, x, 0.2, g.bottom + pierOffset, 0.75, 0.4, 0.75)
    if (i < storeBays) {
      box(root, aluminum, x + pitch / 2, 0.1, g.bottom + 0.44, pitch, 0.2, 0.22)
    }
  }
}

export function market(p, length, H, end, s, g) {
  // Thin raised parapet above the common roof paint, between the stair caps.
  box(p, cement, 0, H + 0.43, 0.12, length, 0.86, 0.44)
  if (!end) {
    flank(p, length, H, s, g)
    // Return the northern stair feet to grade without touching a gate.
    const foot = northCore.depth - northCore.face
    const u = (s * (length - foot)) / 2
    box(p, cement, u, -rise / 2, 0.2, foot, rise, 0.46)
    box(p, glazing, u, -rise / 2, 0.47, 1.18, 2.97, 0.1)
  } else {
    for (const dir of [-1, 1]) tower(p, length, H, dir, s > 0)
    if (s > 0) {
      southFront(p, length, H)
      arcade(p, length, g)
    } else northFront(p, length, H, g)
  }
}
