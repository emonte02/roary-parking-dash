import { ExtrudeGeometry, Shape } from 'three'
import { box, mesh } from '../../art.js'
import edges from './edges.json' with { type: 'json' }

const cream = 0xffe7c4
const coping = 0xfff2da
const shade = 0x82664d
const stone = 0xc3bcb0
const soffit = 0xe3d6bf
const roof = 0x564d45

// A shallow segment, with a horizontal spring line. Scale a single
// extrusion between the *faces* of the piers, including the short bays.
const profile = new Shape()
profile.moveTo(-0.5, 0)
profile.quadraticCurveTo(0, 2, 0.5, 0)
profile.lineTo(0.5, 1.01)
profile.lineTo(-0.5, 1.01)
profile.closePath()
const opening = new ExtrudeGeometry(profile, { depth: 1, bevelEnabled: false, curveSegments: 8 })
opening.translate(0, 0, -0.5)

function arch(root, a, b, line, turn = false, spring = 2.23, rise = 0.55) {
  const mid = (a + b) / 2
  const arc = mesh(root, opening, cream, turn ? line : mid, spring, turn ? mid : line, b - a, rise, 0.3)
  if (turn) arc.rotation.y = Math.PI / 2

  // Wide arches need more than the short backing over each post.
  // Inscribe blocks in the parabola for the box-based camera index.
  if (turn || rise > 1) {
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const t = (i + 1) / 10
        const high = spring + rise
        const low = spring + 4 * rise * t * (1 - t)
        if (high - low < 0.05) break
        const u = mid + sign * (b - a) * (0.55 - t)
        const half = (b - a) * 0.05
        strip(root, cream, u - half, u + half, (high + low) / 2, line, high - low, 0.28, turn)
      }
    }
  }
}

function strip(root, color, a, b, y, z, h, depth, turn = false) {
  const mid = (a + b) / 2
  const slab = box(root, color, turn ? z : mid, y, turn ? mid : z, b - a, h, depth)
  if (turn) slab.rotation.y = Math.PI / 2
}

// The dark membrane sits down inside the two light upstands. Keep the
// soffit and beams in the camera's box index, even after batching.
function canopy(root, a, b, center, turn = false) {
  // At the PC court the paving and cap project past the face of the
  // east-west beam. Butt the perpendicular strips against those edges.
  const lap = turn ? 0.13 : 0
  strip(root, stone, a + lap, b - lap, 0.023, center, 0.078, 3.86, turn)
  strip(root, soffit, a, b, 3.05, center, 0.28, 3.56, turn)
  strip(root, roof, a, b, 3.2, center, 0.06, 3.04, turn)
  for (const sign of [-1, 1]) {
    const face = center + 1.65 * sign
    strip(root, cream, a, b, 3.14, face, 0.726, 0.3, turn)
    strip(root, 0xa69176, a, b, 2.9, center + 1.49 * sign, 0.055, 0.06, turn)
    strip(root, shade, a, b, 3.53, face, 0.06, 0.34, turn)
    const inset = turn ? 0.105 : 0
    strip(root, coping, a + inset, b - inset, 3.64, face, 0.16, 0.51, turn)
  }
}

function joints(root, stations, z) {
  for (const x of stations) {
    box(root, 0x938675, x, 0.064, z, 0.028, 0.006, 3.84)
    box(root, 0xbda988, x, 2.906, z, 0.026, 0.012, 2.92)
  }
}

function row(root, stations, z) {
  for (const [i, x] of stations.entries()) {
    if (i) arch(root, stations[i - 1] + 0.3, x - 0.3, z)
    box(root, cream, x, 1.39, z, 0.6, 2.78, 0.3)
    // Extend into the adjoining arch haunch, stopping at a free end.
    const left = i ? 0.65 : 0.3
    const right = i < stations.length - 1 ? 0.65 : 0.3
    strip(root, cream, x - left, x + right, 2.62, z, 0.27, 0.28)
  }
}

const court = [1213.3, 1216.3, 1219.3, 1222.3]
function casa(root, z) {
  // The two returns surround a small open light well. Neither route
  // requires walking through it. Keep the PC elevator landing flush.
  strip(root, stone, 1206.55, 1213, 0.023, 701.45, 0.078, 4.8)
  canopy(root, 1213, 1222.6, 702)
  joints(root, court, 702)
  for (const line of [700.35, 703.65]) row(root, court, line)
  for (const line of [702, z]) {
    strip(root, cream, line - 1.5, line + 1.5, 3.34, 1213.15, 0.32, 0.3, true)
    strip(root, shade, line - 1.48, line + 1.48, 3.53, 1213.15, 0.06, 0.34, true)
    strip(root, coping, line - 1.395, line + 1.395, 3.64, 1213.15, 0.16, 0.51, true)
  }
  for (const center of [1214.8, 1220.8]) {
    canopy(root, 703.8, z - 1.8, center, true)
    for (const x of [center - 1.65, center + 1.65]) {
      arch(root, 703.8, z - 1.8, x, true)
    }
  }
}

function crossing(root, x, z) {
  strip(root, stone, x - 4.22, x + 4.22, 0.023, z, 0.078, 4.9)
  strip(root, soffit, x - 4.22, x + 4.22, 4.94, z, 0.28, 4.96)
  strip(root, roof, x - 3.94, x + 3.94, 5.09, z, 0.06, 4.44)
  for (const side of [-1, 1]) {
    // Deep L returns at the four corners, with open sides on both axes.
    const end = x + side * 4.07
    for (const sign of [-1, 1]) {
      box(root, cream, x + side * 3.67, 2.4, z + sign * 2.35, 1.1, 4.8, 0.3)
      box(root, cream, end, 2.4, z + sign * 1.85, 0.3, 4.8, 0.7)
    }
    const face = z + side * 2.35
    arch(root, x - 3.12, x + 3.12, face, false, 2.48, 1.55)
    strip(root, cream, x - 4.22, x + 4.22, 5.04, face, 2.04, 0.3)
    // Downstand bridges the height change above the low roof.
    strip(root, cream, z - 2.2, z + 2.2, 4.61, end, 2.9, 0.3, true)
    strip(root, 0xeacfa6, x - 4.26, x + 4.26, 4.75, face, 0.14, 0.4)
    strip(root, 0xeacfa6, z - 2.15, z + 2.15, 4.75, end, 0.14, 0.4, true)
    strip(root, shade, x - 4.22, x + 4.22, 6.1, face, 0.08, 0.34)
    strip(root, shade, z - 2.2, z + 2.2, 6.1, end, 0.08, 0.34, true)
    strip(root, coping, x - 4.34, x + 4.34, 6.23, face, 0.18, 0.54)
    strip(root, coping, z - 2.08, z + 2.08, 6.23, end, 0.18, 0.54, true)
  }
}

export function goldArcade(root, path) {
  const [, z] = path.at(-1)
  const [end] = edges[0].point
  const x = 1272.8
  const west = [...court, ...Array.from({ length: 15 }, (_, i) => 1224.74 + i * 3.01)]
  // The last bay projects to the shared walk. No pier at the seam.
  const east = Array.from({ length: 9 }, (_, i) => 1278.84 + i * 3.01)
  casa(root, z)
  canopy(root, 1213, x - 4.22, z)
  canopy(root, x + 4.22, end, z)
  joints(root, [...west, ...east], z)
  crossing(root, x, z)
  for (const side of [-1, 1]) {
    const face = z + side * 1.65
    row(root, west, face)
    row(root, east, face)
    arch(root, west.at(-1) + 0.3, x - 4.22, face)
    arch(root, x + 4.22, east[0] - 0.3, face)
  }
}
