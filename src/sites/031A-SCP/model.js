import { Group, LOD } from 'three'
import { batch, box, cyl, group } from '../../art.js'
import { masonry } from '../../materials.js'
import { metalwork } from './metal.js'
import { depth, end, loading, origin, projection, tanks, width, yaw } from './plan.js'

const white = 0xf5f5f1,
  cream = 0xfff6de,
  sand = 0xd3bfa6,
  trim = 0x26394e
const concrete = 0xcfcac0,
  metal = 0xafb8bb,
  shadow = 0x35434b
const half = Math.PI / 2
const deck = 7.92,
  sill = 10.45,
  cap = 16.84

// Local +Z faces the street. The opaque blocks cast shadows and the
// indexed panels add relief without a second set of shadow casters.
function elevation(p, skin, x, z, angle, span, count, vents) {
  const { panel, quad, near } = skin
  const wall = group(p, x, 0, z)
  wall.rotation.y = angle
  const bay = span / count,
    mid = span / 2
  if (near) {
    box(wall, white, mid, 6.3, -0.31, span, 3.4, 0.68)
    box(wall, sand, mid, (8 + sill) / 2, -0.32, span, sill - 8, 0.68)
    box(wall, trim, mid, 4.64, 0.105, span, 0.35, 0.48)
    box(wall, concrete, mid, 13.25, -0.48, span, 5.6, 0.6)
    box(wall, white, mid, cap - 0.4, -0.36, span, 0.8, 0.72)
    panel(wall, 0x8a7760, mid, 4.31, 0.027, span, 0.32)
    panel(wall, metal, mid, cap - 0.055, 0.048, span, 0.11)
    // Close the narrow gap beside each recessed screen, including the
    // joint with the plain end wall. The two returns face each other.
    for (const side of [-1, 1]) {
      const u = mid + side * mid
      const jamb = group(p, x + u * Math.cos(angle), 0, z - u * Math.sin(angle))
      jamb.rotation.y = angle - side * half
      panel(jamb, concrete, -side * 0.09, 13.25, 0, 0.2, 5.6)
    }
    for (const h of [10.46, 12.32, 14.18, 16.04]) {
      panel(wall, 0x9caeb4, mid, h, -0.032, span, 0.088)
      skin.slab(wall, metal, mid, h + 0.044, -0.087, span, 0.12)
    }
  } else {
    panel(wall, white, mid, cap / 2, 0, span, cap)
    panel(wall, trim, mid, 4.64, 0.14, span, 0.35)
    panel(wall, sand, mid, (8 + sill) / 2, 0.04, span, sill - 8)
    // Continue the inside face behind the full-height end return.
    const length = span + end
    // On both short walls the return precedes the first bay.
    const center = Math.abs(angle) === half ? length / 2 - end : length / 2
    panel(wall, concrete, center, (deck + cap) / 2, -0.6, -(length - 1.2), cap - deck)
    skin.slab(wall, white, center, cap, -0.32, length, 0.65)
  }
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * bay
    quad(wall, 0, u, 13.25, near ? -0.12 : 0.08, bay, 5.6)
    if (near) {
      // On the reverse, three rows of louvers sit behind thick concrete beams.
      for (const h of [11.37, 13.25, 15.13]) quad(wall, 0, u, h, -0.8, 0.57 - bay, 1.57)
      if (angle !== 0 || Math.abs(u - loading.center) > loading.width / 2) {
        panel(wall, sand, u, 2.35, 0.025, bay - 0.45, 0.92)
        panel(wall, 0xbeb9ad, u, 0.19, 0.015, bay, 0.35)
      }
    }
    if (vents.includes(i)) {
      if (near) panel(wall, trim, u, 6.32, 0.066, 1.21, 1.19)
      quad(wall, 1, u, 6.32, 0.085, 1.1, 1.06)
    }
  }
  return wall
}

function door(skin, p, x, w = 1.05) {
  const { panel, near } = skin
  if (near) {
    panel(p, shadow, x, 1.24, 0.065, w + 0.18, 2.38)
    if (w > 2) panel(p, shadow, x, 1.2, 0.135, 0.038, 2.22)
    const pull = x + (w > 2 ? 0.1 : w / 2 - 0.13)
    panel(p, trim, pull, 1.07, 0.16, 0.064, 0.26)
    panel(p, white, pull - 0.04, 1.1, 0.17, 0.14, 0.035)
    panel(p, 0x829196, x, 0.28, 0.123, w - 0.07, 0.23)
    panel(p, 0x7e8685, x, 2.26, 0.127, w, 0.14)
    box(p, white, x, 2.51, 0.135, w + 0.34, 0.125, 0.41)
    skin.slab(p, concrete, x, 0.122, 0.22, w + 0.22, 0.47)
  }
  panel(p, metal, x, 1.2, 0.11, w, 2.22)
}

function shell(p, skin) {
  const { panel, slab, near } = skin
  const { center, width: opening, inset, height } = loading
  const d = depth - inset
  if (near) {
    // Real cheeks and lintel around a recessed, closed roll-up door.
    box(p, cream, width / 2, deck / 2, d / 2, width, deck, d)
    for (const [a, b] of [
      [0, center - opening / 2],
      [center + opening / 2, width],
    ])
      box(p, cream, (a + b) / 2, deck / 2, d + inset / 2, b - a, deck, inset)
    box(p, cream, center, (height + deck) / 2, d + inset / 2, opening, deck - height, inset)
    panel(p, shadow, center, height / 2, d + 0.03, opening, height)
    for (let i = 1; i < 18; i++) panel(p, 0x7d878c, center, i * 0.23, d + 0.085, opening - 0.26, 0.032)
    box(p, white, end / 2, cap / 2, -projection / 2, end, cap, projection)
    box(p, white, 0.34, cap / 2, end / 2, 0.75, cap, end)
    box(p, white, width - end / 2, cap / 2, depth - 0.35, end, cap, 0.77)
    box(p, white, width - 0.32, cap / 2, depth - end / 2, 0.72, cap, end)
  } else {
    // Two opposing white corner wraps retain the silhouette from the road.
    const side = group(p, 0, 0, 0)
    side.rotation.y = -half
    panel(side, white, (end - projection) / 2, cap / 2, 0, end + projection, cap)
    panel(side, white, depth - end / 2, cap / 2, -width, -end, cap)
    panel(side, white, -projection / 2, cap / 2, -end, -projection, cap)
    panel(p, white, end / 2, cap / 2, -projection, -end, cap)
    panel(p, white, width - end / 2, cap / 2, depth, end, cap)
    slab(p, white, end / 2, cap, -projection / 2, end, projection)
  }
  panel(p, metal, center, height / 2, near ? d + 0.07 : depth + 0.07, opening - 0.26, height - 0.25)
  slab(p, 0xb7b5ae, width / 2, deck + 0.015, depth / 2, width, depth)
  const long = width - end,
    short = depth - end
  const north = elevation(p, skin, width, 0, Math.PI, long, 6, [2, 3, 4, 5])
  elevation(p, skin, 0, end, -half, short, 5, [0, 1, 2, 3, 4])
  const east = elevation(p, skin, width, short, half, short, 5, [0, 1, 2])
  const south = elevation(p, skin, 0, depth, 0, long, 6, [0, 1, 2, 3, 4])
  for (const u of [8.15, 14.8, 21.5]) {
    if (near) panel(north, 0x75838b, width - u, 2.27, 0.039, 2.05, 4.38)
    panel(north, metal, width - u, 2.27, 0.055, 1.95, 4.32)
  }
  door(skin, north, width - 24.2)
  if (near) {
    box(north, trim, width - 22.1, 4.68, 0.255, 22.2, 0.14, 0.53)
    const corner = group(p, end, 0, -projection)
    corner.rotation.y = Math.PI
    skin.quad(corner, 1, 1.34, 1.93, 0.05, 1.7, 2.48)
    door(skin, corner, 4.38)
  }
  door(skin, east, short - 13.8)
  door(skin, east, short - 19.9, 2.3)
  door(skin, south, 26.1)
}

function aprons(p, { panel, slab, near }) {
  slab(p, concrete, loading.center, 0.096, depth + 0.75, 7.4, 3.5)
  slab(p, concrete, 32.35, 0.096, depth + 1.25, 19, 2.5)
  slab(p, concrete, width + 1.8, 0.096, (depth + 10.3) / 2, 3.6, depth - 10.3)
  slab(p, concrete, width + 4.3, 0.096, 5.15, 8.6, 10.3)
  // Meet the Terrace walk outside the end return and personnel door.
  slab(p, concrete, 24.2, 0.096, -1.73, 3, 3.46)
  slab(p, concrete, end / 2, 0.097, -2.18, end + 0.2, 2.2)
  if (near) {
    for (const x of [0.4, 2.05, 4.05, 22.7, 25.7])
      slab(p, 0xa8a599, x, 0.102, x < end ? -2.18 : -1.73, 0.026, x < end ? 2.2 : 3.46)
    for (const x of [15.46, 17.8, 20.5, 22.85, 26.6, 30.4, 34.2, 38.2])
      slab(p, 0xa8a599, x, 0.102, depth + 1.25, 0.029, 2.5)
  }
  const { center: x, radius: r, length } = tanks
  for (const z of tanks.rows) {
    if (near) {
      box(p, concrete, x, 0.24, z, length, 0.48, 2 * r)
      for (const side of [-1, 1]) {
        box(p, shadow, x + side * 2.15, 0.69, z, 0.46, 0.58, 2.16)
        box(p, 0xb0b5b4, x + side * 2.15, 3.67, z, 0.42, 0.16, 0.53)
      }
      cyl(p, white, x, 2.19, z, r, length).rotation.z = half
    } else {
      const ends = group(p, x + length / 2, 0, z)
      ends.rotation.y = half
      panel(ends, white, 0, 2.18, 0, 3, 2.65)
      panel(ends, white, 0, 2.18, -length, -3, 2.65)
      for (const sign of [-1, 1]) panel(p, white, x, 2.18, z + sign * r, length * sign, 2.65)
      slab(p, white, x, 3.5, z, length, 2 * r)
    }
  }
}

function bank(p, { panel, slab, quad, near }, z, top) {
  const cell = group(p, 15.3, 0, z)
  if (near) {
    box(cell, shadow, 0, 9.04, 0, 16.7, 2.21, 6)
    box(cell, metal, 0, (10 + top) / 2, 0, 17.6, top - 10, 7.2)
    for (const side of [-1, 1]) {
      const edge = side * 3.54
      panel(cell, metal, 0, top + 1.04, edge, side * 17.7, 0.068)
      for (let i = -2; i <= 2; i++) panel(cell, metal, i * 4.36, top + 0.52, edge, side * 0.067, 1.04)
    }
    box(cell, 0xe0ded3, -1.65, 10.32, z < 10 ? 3.8 : -3.8, 20.9, 0.42, 0.42)
  } else {
    slab(cell, metal, 0, top, 0, 17.6, 7.2)
    if (z < 10) slab(cell, 0xe0ded3, -1.65, 10.53, 3.8, 20.9, 0.42)
    for (const side of [-1, 1]) panel(cell, shadow, 0, (deck + top) / 2, side * 3.6, side * 17.6, top - deck)
    const ends = group(p, 15.3, 0, z)
    ends.rotation.y = half
    for (const side of [-1, 1]) panel(ends, metal, 0, (deck + top) / 2, side * 8.8, side * 7.2, top - deck)
  }
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * 4.35
    quad(cell, 2, u, top + 0.04, 0, 4.25, 4.25, true, i)
    if (near) for (const side of [-1, 1]) quad(cell, 3, u, (top + 10) / 2, side * 3.62, side * 4.35, top - 10)
  }
}

export function satelliteChiller(root, plant, rings, mainFaces) {
  const site = group(root, origin[0], 0, origin[1])
  site.rotation.y = yaw
  const lod = new LOD()
  lod.position.set(width / 2, deck, depth / 2)
  site.add(lod)
  for (const near of [true, false]) {
    const layer = new Group()
    const skin = { ...metalwork(layer), near }
    shell(layer, skin)
    aprons(layer, skin)
    bank(layer, skin, 6.45, 15.97)
    bank(layer, skin, 27.53, 16.47)
    if (near) {
      box(layer, 0xded9ca, 3.3, 10.32, 17, 0.42, 0.42, 13.5)
      // Keep all shadow solids in the close level when the campus batches.
      // A positive local margin keeps the projecting NW end in the same tile.
      layer.position.set(1, 0, projection + 1)
      batch(layer, masonry(), masonry(false, true))
    } else skin.slab(layer, 0xded9ca, 3.3, 10.53, 17, 0.42, 13.5)
    const surface = skin.install()
    // Keep walking and camera tests on the full model at either distance.
    if (!near) surface.raycast = () => {}
    layer.position.copy(lod.position).negate()
    layer.visible = near
    lod.addLevel(layer, near ? 0 : 90, 0.06)
  }
}
