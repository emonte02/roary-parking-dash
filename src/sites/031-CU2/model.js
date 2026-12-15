import { CircleGeometry } from 'three'
import { box, combinePanels, group, labelPanel, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import {
  hall,
  panels,
  east,
  north,
  south,
  west,
  westPiers,
  doors,
  stair,
  recess,
  cabinets,
  fence,
} from './plan.js'

const stone = 0xdcd8c9,
  coping = 0xf0eee4,
  steel = 0x95a4a3,
  shade = 0x344244
const deck = 6.82
const middle = (west + east) / 2,
  center = (north + south) / 2

function enclosure(root, parts) {
  mass(root, hall, 0, 2.53, stone)
  for (const panel of panels) mass(root, panel, 0, 2.53, stone)
  box(root, stone, middle, (deck + 2.53) / 2, center, east - west, deck - 2.53, south - north)
  box(root, 0xd9dbd3, middle, deck, center, 16.9, 0.08, 43)
  // The tall screen wraps three sides. Its two returns stop abruptly
  // either side of the long lower parapet above the parking aisle.
  function wall(x, z, w, d, top) {
    box(root, stone, x, (deck + top - 0.25) / 2, z, w, top - 0.25 - deck, d)
    box(parts, 0x9e9d91, x, top - 0.27, z, w + 0.09, 0.12, d + 0.09)
    box(parts, coping, x, top - 0.11, z, w + 0.36, 0.22, d + 0.36)
  }
  for (const z of [north + 0.18, south - 0.18]) wall(middle, z, 17, 0.36, 13.7)
  wall(west + 0.17, 368.4, 0.34, 5.48, 13.7)
  wall(west + 0.17, 393.1, 0.34, 29.88, 13.7)
  wall(east - 0.17, 367, 0.34, 2.68, 13.7)
  wall(east - 0.17, 384.63, 0.34, 32.54, 8.2)
  wall(east - 0.17, 404.47, 0.34, 7.14, 13.7)

  // The west tower has a three-sided raised lip, open to the deck.
  box(root, stone, 986.725, (deck + 2.53) / 2, 374.65, 0.95, deck - 2.53, 7)
  wall(986.43, 374.65, 0.36, 7, 15.06)
  // The projecting head extends over the third hood. The stems stop
  // short of the vent line and widen only above the equipment.
  for (const z of [371.33, 377.97]) {
    box(root, stone, 987.53, 9.96, z, 1.84, 6.28, 0.36)
    box(root, stone, 987.84, 13.95, z, 2.46, 1.7, 0.36)
    box(parts, coping, 987.84, 14.93, z, 2.73, 0.26, 0.72)
  }

  for (const z of westPiers) {
    box(root, stone, 986.73, 6.64, z + 0.515, 0.94, 8.22, 1.03)
  }
  box(root, coping, 986.66, 10.85, 393.31, 1.41, 0.22, 10.68)
}

function cooling(root, parts) {
  // Six dark wells in three paired housings, visible from the open east
  // side. Batch the fine detail separately from walkable surfaces.
  const disc = new CircleGeometry(1.89, 12)
  const hub = new CircleGeometry(0.39, 6)
  for (const z of [384.84, 393.52, 402.2]) {
    box(root, 0x899693, middle, 9.28, z, 6.49, 4.92, 8.57)
    box(parts, 0xc7c8be, middle, 11.82, z, 6.73, 0.22, 8.48)
    for (const s of [-1, 1]) {
      const fan = group(parts, middle, 11.94, z + s * 2.16)
      mesh(fan, disc, shade, 0, 0.04, 0).rotation.x = -Math.PI / 2
      mesh(fan, hub, steel, 0, 0.22, 0).rotation.x = -Math.PI / 2
      for (let i = 0; i < 3; i++) {
        const blades = mesh(fan, labelPanel, 0xc3c4b8, 0, 0.15, 0, 3.57, 0.49, 1)
        blades.rotation.set(-Math.PI / 2, 0, (i * Math.PI) / 3 + 0.18)
      }
      const g = face(parts, middle + s * 3.26, z, (s * Math.PI) / 2)
      facingPanel(g, shade, 0, 9.63, 0.04, 8.17, 3.79)
      for (let i = 0; i < 9; i++) facingPanel(g, steel, 0, 8 + i * 0.41, 0.125, 8.17, 0.17)
      for (const offset of [-3.98, 0, 3.98]) box(g, coping, offset, 9.67, 0.08, 0.16, 4.36, 0.17)
      box(g, steel, 0, 12.48, 0.52, 8.1, 0.22, 0.24)
      for (const offset of [-3.98, 3.98]) {
        box(g, steel, offset, 12.13, 0.11, 0.14, 0.66, 0.13)
        box(g, steel, offset, 12.48, 0.25, 0.22, 0.22, 0.74)
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    const z = 369.55 + 4.33 * i
    box(parts, 0xaaa99e, 989.55, 7.36, z, 1.64, 1.03, 1.75)
    box(parts, shade, 989.55, 7.82, z, 1.72, 0.27, 1.81)
    box(parts, 0xc8c8be, 989.55, 7.965, z, 1.94, 0.13, 1.98)
  }
}

const iron = 0x606f71,
  trim = 0xb9c2be,
  plinth = 0xaaa99e
function facingPanel(g, c, x, y, z, w, h) {
  mesh(g, labelPanel, c, x, y, z, w, h, 1)
}

function serviceDoor(root, [x, z, yaw, width], y = 0) {
  const g = face(root, x, z, yaw)
  g.position.y = y
  const plane = y ? 0.03 : -recess + 0.03
  const count = width > 1.4 ? 2 : 1
  box(g, shade, 0, 1.26, plane, width, 2.52, 0.06)
  for (let j = 0; j < count; j++) {
    const w = width / count,
      offset = w * (j - (count - 1) / 2)
    box(g, iron, offset, 1.24, plane + 0.042, w - 0.08, 2.3, 0.044)
    box(g, steel, offset, 0.24, plane + 0.07, w - 0.11, 0.22, 0.02)
    box(g, trim, offset + (j ? -1 : 1) * (w / 2 - 0.16), 1.18, plane + 0.098, 0.065, 0.34, 0.082)
  }
  for (const side of [-1, 1]) box(g, trim, (side * (width - 0.07)) / 2, 1.25, plane + 0.056, 0.085, 2.5, 0.12)
  box(g, trim, 0, 2.43, plane + 0.05, width, 0.12, 0.11)
  box(g, coping, 0, 2.61, 0.06, width + 0.32, 0.15, 0.32)
  box(g, iron, 0, 2.97, 0.08, 0.49, 0.21, 0.18)
  box(g, 0xffefcc, 0, 2.93, 0.181, 0.37, 0.09, 0.036)
  if (!y) box(g, 0xc9c6b9, 0, 0.047, 0.51, width + 0.42, 0.094, 1.52)
}

function staircase(root, metal) {
  const { inside, outside, start, turn, foot, end } = stair
  const mid = (inside + outside) / 2,
    run = foot - turn
  // Return landings span both flights except for the top step against
  // the wall. The lower service entry opens below the long landing.
  for (const [a, b, y, w] of [
    [start, turn, 1.97, 2.4],
    [foot, end, 3.44, 2.4],
    [start, turn, 5.19, 2.4],
    [foot, end, 7.15, 1.2],
  ]) {
    box(root, iron, inside + w / 2, y - 0.11, (a + b) / 2, w, 0.22, b - a)
    const z = a === start ? a : b
    for (const h of [0.46, 0.99]) box(metal, trim, inside + w / 2, y + h, z, w, 0.064, 0.064)
    for (const x of [inside, inside + w]) {
      if (x === inside && y === 7.15) continue
      for (const h of [0.46, 0.99]) box(metal, trim, x, y + h, (a + b) / 2, 0.063, 0.064, b - a)
    }
    box(metal, steel, inside + w / 2, y + 0.5, z, 0.065, 1, 0.065)
  }
  for (const z of [start + 0.06, turn - 0.06, foot + 0.06, end - 0.06]) {
    for (const x of [inside + 0.055, outside - 0.055]) {
      const top = z < foot ? 6.21 : x < mid ? 8.14 : 4.46
      box(root, iron, x, top / 2, z, 0.11, top, 0.11)
    }
    if (z > foot) box(root, iron, mid, 4.07, z, 0.098, 8.14, 0.098)
  }
  for (const [x, lo, hi, n, dir] of [
    [mid + 0.6, 0.09, 1.97, 11, -1],
    [mid - 0.6, 1.97, 3.44, 9, 1],
    [mid + 0.6, 3.44, 5.19, 10, -1],
    [mid - 0.6, 5.19, 7.15, 11, 1],
  ]) {
    const dz = run / n,
      dy = (hi - lo) / n
    const center = (foot + turn) / 2
    for (let i = 0; i < n; i++)
      box(
        lo < 2.1 ? root : metal,
        trim,
        x,
        lo + dy * (i + 1) - 0.042,
        center + dir * ((i + 0.5) * dz - run / 2),
        1.1,
        0.084,
        dz + 0.012,
      )
    for (const side of [-1, 1]) {
      const sx = x + side * 0.55
      for (const h of [-0.08, 0.51, 1.04]) {
        box(
          metal,
          h < 0 ? iron : steel,
          sx,
          (lo + hi) / 2 + h,
          center,
          0.082,
          h < 0 ? 0.22 : 0.062,
          Math.hypot(run, hi - lo) + 0.1,
        ).rotation.x = -dir * Math.atan2(hi - lo, run)
      }
      box(metal, steel, sx, (lo + hi) / 2 + 0.5, center, 0.072, 1.06, 0.07)
    }
  }
  box(root, plinth, mid, 0.04, (start + end) / 2, 2.91, 0.08, end - start + 0.36)
  serviceDoor(metal, [east, 407.16, Math.PI / 2, 1.04], 7.15)
}

function equipmentYard(root) {
  for (const ring of fence) {
    const [[x, z], , [u, v]] = ring
    const w = Math.max(u - x, v - z),
      n = Math.ceil(w / 2.6)
    const g = face(root, (u + x) / 2, (v + z) / 2, v - z > u - x ? Math.PI / 2 : 0)
    box(g, 0x465854, 0, 0.93, 0, w, 1.86, 0.09)
    for (let i = 0; i <= n; i++) box(g, iron, w * (i / n - 0.5), 0.97, 0, 0.11, 1.94, 0.15)
    for (const y of [0.14, 1.85]) box(g, steel, 0, y, 0, w, 0.074, 0.14)
  }
  // Two of the four equal plinths remain exposed in the later aerials.
  for (let i = 0; i < 4; i++) {
    const x = 990.8 + i * 3.88
    box(root, plinth, x, 0.062, 411.16, 2.63, 0.124, 2.63)
    if (i >= 2) box(root, iron, x, 0.119, 411.66, 1.73, 0.038, 0.64)
  }
  box(root, plinth, 1001.95, 0.058, 416.04, 2.48, 0.116, 2.57)
  box(root, 0x818a7d, 1001.95, 0.12, 416.32, 1.73, 0.025, 0.64)
  for (const [x, z, w, d, h] of cabinets) {
    const g = group(root, x, 0, z)
    box(g, 0x59645a, 0, 0.12, 0, w + 0.08, 0.24, d + 0.08)
    box(g, 0x859080, 0, (h + 0.19) / 2, 0, w, h - 0.19, d)
    box(g, 0xa8b0a1, 0, h, 0, w + 0.07, 0.075, d + 0.07)
    box(g, 0x606e63, 0, h / 2 + 0.11, d / 2, 0.04, h - 0.22, 0.04)
    if (h > 1) box(g, iron, w / 2, h * 0.68, 0, 0.04, 0.34, d * 0.65)
  }
}

// Slim pieces backed by the solid walls share the roof detail batch.
// Keep the end walls predominantly plain, with a break at the deck.
function relief(root) {
  const seam = 0xaba99b
  const sill = 0xbbb6a8
  const edge = 0xe8e4da
  for (const [z, angle] of [
    [north, Math.PI],
    [south, 0],
  ]) {
    const g = face(root, middle, z, angle)
    for (const y of [3.39, 6.81, 10.3]) facingPanel(g, seam, 0, y, 0.028, 17, 0.055)
    box(g, edge, 0, 6.94, 0.048, 17, 0.16, 0.132)
    for (const x of [-4.25, 0, 4.25]) facingPanel(g, sill, x, 6.92, 0.036, 0.05, 13)
    for (const x of [-8.3, 8.3]) box(g, edge, x, 6.74, 0.041, 0.31, 13.48, 0.11)
    box(g, sill, 1.97, 0.23, 0.019, 13.06, 0.46, 0.079)
    box(g, sill, -8, 0.23, 0.019, 1, 0.46, 0.079)
  }
  const g = face(root, east, center, Math.PI / 2)
  for (const y of [3.39, 6.81]) facingPanel(g, seam, 0, y, 0.037, 43.1, 0.075)
  box(g, edge, 0, 6.98, 0.052, 43.1, 0.17, 0.145)
  for (const [z, w] of [
    [380.3, 29.9],
    [400.3, 5.14],
  ])
    box(g, sill, center - z, 0.23, 0.04, w, 0.46, 0.11)
  // Three broad service panels with narrower joint lines and dark
  // ventilated heads. The fourth interval contains the paired door.
  for (let i = 0; i < 3; i++) {
    const x = center - (369.64 + 8.66 * i)
    facingPanel(g, iron, x, 3.17, 0.08, 4.44, 5.52)
    box(g, 0xb1b6af, x, 2.48, 0.091, 4.2, 3.99, 0.073)
    for (const side of [-1, 1]) {
      box(g, edge, x + side * 2.27, 3.08, 0.12, 0.19, 5.91, 0.26)
      facingPanel(g, steel, x + side * 0.69, 2.48, 0.154, 0.042, 3.99)
    }
    facingPanel(g, shade, x, 5.16, 0.113, 4.18, 1.3)
    for (let j = 0; j < 6; j++) facingPanel(g, steel, x, 4.61 + j * 0.21, 0.224, 4.19, 0.092)
    box(g, edge, x, 6.01, 0.134, 4.76, 0.19, 0.35)
  }
  for (let i = 0; i < 5; i++) box(g, sill, center - 365.6 - i * 8.66, 3.36, 0.056, 0.18, 6.72, 0.13)
  for (const side of [-1, 1]) box(g, edge, center - 396.5 + side * 1.53, 1.94, 0.08, 0.2, 3.88, 0.18)
  box(g, 0x848b85, center - 396.5, 3.81, 0.049, 3.09, 0.1, 0.17)
  for (const [z, w] of [
    [368.23, 5.86],
    [383.165, 10.03],
    [403.425, 9.95],
  ]) {
    const p = face(root, west, z, -Math.PI / 2)
    box(p, sill, 0, 0.29, 0.029, w, 0.58, 0.09)
    for (const y of [3.39, 6.81, 10.3]) facingPanel(p, seam, 0, y, 0.042, w, 0.075)
    box(p, edge, 0, 6.99, 0.04, w, 0.18, 0.17)
  }
  const blade = face(root, 986.25, 374.65, -Math.PI / 2)
  for (const x of [-3.14, 3.14]) box(blade, edge, x, 7.35, 0.044, 0.33, 14.7, 0.144)
  for (const y of [0.56, 3.39, 6.81, 10.3, 13.41]) facingPanel(blade, seam, 0, y, 0.041, 6.05, 0.094)
  for (const z of westPiers) {
    box(root, edge, 986.25, 5.36, z + 0.515, 0.13, 10.72, 0.83)
    box(root, sill, 986.19, 0.27, z + 0.515, 0.14, 0.54, 1.03)
  }
  for (let i = 0; i < 3; i++) {
    const p = face(root, west, westPiers[i] + 2.055, -Math.PI / 2)
    facingPanel(p, shade, 0, 5.63, 0.075, 2.06, 9.83)
    for (let j = 0; j < 20; j++) facingPanel(p, 0x818d8d, 0, 1.04 + j * 0.48, 0.27, 2.06, 0.197)
    for (const y of [0.7, 3.39, 6.81, 10.58]) box(p, edge, 0, y, 0.31, 2.06, 0.2, 0.64)
  }
}

export function utilitiesTwo(root, plant, rings, mainFaces) {
  // Keep the ground solids and posts available to the walking index.
  // One shared indexed draw holds the sheltered details and metalwork.
  const parts = group(root)
  enclosure(root, parts)
  cooling(root, parts)
  relief(parts)
  for (const door of doors) serviceDoor(parts, door)
  staircase(root, parts)
  equipmentYard(root)
  combinePanels(parts)
  // The shell and cooling blocks cast the roof shadows. Keep the fine
  // details shaded without redrawing every panel in the shadow pass.
  parts.traverse((o) => {
    if (o.userData.staticPanels) {
      o.userData.distant = true
      o.receiveShadow = true
    }
  })
}
