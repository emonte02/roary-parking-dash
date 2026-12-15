import { LOD, Group } from 'three'
import { batch, box } from '../../art.js'
import { plots } from './plots.js'
import { shade, yard, garden } from './plan.js'
import { panels, net, weave, wire } from './fabric.js'

const steel = 0x929e99
const tie = 0x3c4946
const white = 0xffffff

// Slim crossed faces retain the round post silhouette from either end of
// the trail. Each complete wire run also goes into the collision index.
function post({ strip }, x, z, h, r) {
  strip(x - r, z, x + r, z, 0, h, steel)
  strip(x, z - r, x, z + r, 0, h, 0x677674)
}

function fence(skin, x, z, u, v, h) {
  const n = Math.round(Math.hypot(u - x, v - z) / 3)
  for (let i = 0; i < n; i++) {
    const a = x + ((u - x) * i) / n,
      b = z + ((v - z) * i) / n
    skin.strip(
      a,
      b,
      x + ((u - x) * (i + 1)) / n,
      z + ((v - z) * (i + 1)) / n,
      0.06,
      h - 0.04,
      white,
      wire,
      true,
    )
    if (i > 0) post(skin, a, b, h + 0.04, 0.031)
  }
  skin.strip(x, z, u, v, h - 0.04, h, steel)
}

function enclosure(root, skin, { west, east, north, south, gate }, h, opensSouth) {
  for (const x of [west, east]) {
    fence(skin, x, north, x, south, h)
    for (const z of [north, south]) post(skin, x, z, h + 0.07, 0.05)
  }
  for (const z of [north, south]) {
    if (!opensSouth && z === south) {
      fence(skin, west, z, east, z, h)
      continue
    }
    // At the nursery end the leaves meet. The opposite pair folds back
    // against the fence, clearing the grass approach to the screen door.
    const closed = opensSouth && z === north
    for (const side of [-1, 1]) {
      const x = gate + side * 1.55
      fence(skin, x, z, side < 0 ? west : east, z, h)
      box(root, steel, x, h / 2, z, 0.105, h + 0.15, 0.105)
      const end = closed ? gate + side * 0.035 : x + side * 1.48
      const face = z + (z === north ? -0.105 : 0.105)
      skin.strip(x, face, end, face, 0.13, h - 0.12, white, wire, true)
      for (const y of [0.12, h - 0.11])
        box(root, steel, (x + end) / 2, y, face, Math.abs(end - x), 0.05, 0.05)
      box(root, steel, end, h / 2, face, 0.05, h - 0.18, 0.05)
      for (const y of [0.3, h - 0.29]) box(root, tie, x, y, face, 0.14, 0.08, 0.14)
    }
  }
}

function shadeHouse(root, skin) {
  const { west, east, north, south } = shade
  const w = (east - west) / 4,
    d = (south - north) / 6,
    h = 2.88
  // Longitudinal seams run between wire supports. Keep the small dip
  // between supports, particularly visible at the end above the gates.
  for (let i = 0; i < 4; i++) {
    const x = west + w * i
    for (let j = 0; j < 6; j++) {
      const z = north + d * j
      const tone = [0xf2f1ea, 0xffffff, 0xe6e8e5][(i + j * 2) % 3]
      for (const edge of [x, x + w]) {
        const middle = x + w / 2
        skin.quad(
          [edge, h, z],
          [edge, h, z + d],
          [middle, h - 0.105, z + d],
          [middle, h - 0.105, z],
          tone,
          weave,
        )
      }
    }
  }
  for (const x of [west, east]) {
    box(root, tie, x, h - 0.07, (north + south) / 2, 0.082, 0.14, south - north)
    for (let j = 0; j <= 6; j++) {
      const z = north + d * j
      post(skin, x, z, h + 0.025, 0.047)
      if (j < 6) skin.strip(x, z, x, z + d, 0.08, h - 0.125, white, net)
    }
  }
  for (const z of [north, south]) {
    box(root, tie, (west + east) / 2, h - 0.1, z, east - west, 0.16, 0.085)
    const left = yard.gate - 1.18,
      right = yard.gate + 1.18
    for (const [a, b] of [
      [west, left],
      [right, east],
    ]) {
      const count = Math.ceil((b - a) / 3.6)
      for (let i = 0; i < count; i++) {
        const x = a + ((b - a) * i) / count
        skin.strip(x, z, a + ((b - a) * (i + 1)) / count, z, 0.08, h - 0.15, white, net)
        if (i) post(skin, x, z, h, 0.045)
      }
    }
    skin.strip(left, z, right, z, 2.33, h - 0.15, white, net)
    box(root, steel, yard.gate, 2.32, z, right - left, 0.085, 0.13)
    for (const x of [left, right]) box(root, steel, x, 1.37, z, 0.092, 2.74, 0.11)
    for (const side of [-1, 1]) {
      const x = yard.gate + 0.59 * side
      skin.strip(x - 0.57, z, x + 0.57, z, 0.05, 2.28, 0xb8c1b6, net)
      box(root, tie, yard.gate + side * 0.037, 1.17, z, 0.065, 2.24, 0.085)
      for (const y of [0.115, 1.01, 2.24]) box(root, steel, x, y, z, 1.12, 0.058, 0.075)
    }
    box(root, 0xc2b999, yard.gate, 1.065, z, 0.26, 0.08, 0.16)
  }
}

function detailedGarden(root, plant) {
  const skin = panels()
  shadeHouse(root, skin)
  enclosure(root, skin, yard, 2.1, true)
  // A transverse rail separates the propagation yard and the shaded run.
  fence(skin, yard.west, 808, yard.east, 808, 2.1)
  enclosure(root, skin, garden, 1.78, false)
  plots(root, skin, plant)
  skin.install(root)
}

// At long range the line of the screen, the beds and the pot rows
// still read clearly. Replace their frames and shoots with tops in
// the same atlas, leaving collision on the close model at all ranges.
function distantGarden(root) {
  const skin = panels()
  for (const area of [yard, garden, shade]) {
    const { west: x, east: u, north: z, south: v } = area
    const h = area === shade ? 2.88 : area === yard ? 2.1 : 1.78
    const pattern = area === shade ? net : wire
    for (const a of [x, u]) skin.strip(a, z, a, v, 0, h, white, pattern)
    for (const b of [z, v]) skin.strip(x, b, u, b, 0, h, white, pattern)
  }
  const { west, east, north, south } = shade
  for (let i = 0; i < 4; i++) {
    const x = west + ((east - west) * i) / 4
    const u = x + (east - west) / 4
    skin.quad([x, 2.88, north], [x, 2.88, south], [u, 2.88, south], [u, 2.88, north], white, weave)
  }
  plots(null, skin)
  skin.install(root)
}

export function preserveHouse(root, plant, finish, faces) {
  const levels = new LOD()
  levels.position.set(560.6, 1, 826)
  const near = new Group(),
    far = new Group()
  detailedGarden(near, plant)
  batch(near, finish, faces)
  distantGarden(far)
  far.children[0].raycast = () => {}
  near.position.copy(levels.position).negate()
  far.position.copy(near.position)
  levels.addLevel(near, 0)
  levels.addLevel(far, 128, 0.05)
  far.visible = false
  root.add(levels)
}
