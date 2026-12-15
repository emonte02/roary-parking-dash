import { box, group } from '../../art.js'
import { origin, yaw, length, depth, step, edge, entry, court, rows, stations, recess } from './plan.js'
import { panels, sheet, gussets, stucco, shutter, sash, door, sign, pad, bed } from './finish.js'

const half = depth / 2,
  overhang = 0.36
const rim = 0xe1e4dd,
  shade = 0x828983,
  green = 0x58786e,
  concrete = 0xc8c4b7

function roof({ face, barrier }, left, right, eave, ridge) {
  const end = half + overhang
  // Fold the rake down over the gable. The wall continues to the
  // underside at the eave so no light leaks through over the return.
  for (const side of [-1, 1]) {
    const z = half + side * end
    barrier(left, z, right, z, eave - 0.17, eave + 0.017)
    for (let a = left; a < right; a += 22) {
      const b = Math.min(right, a + 22)
      face(
        0xe8eeef,
        [a, eave + 0.008, z],
        [b, eave + 0.008, z],
        [b, ridge + 0.008, half],
        [a, ridge + 0.008, half],
        sheet,
      )
    }
    face(
      rim,
      [left, eave - 0.17, z],
      [right, eave - 0.17, z],
      [right, eave + 0.017, z],
      [left, eave + 0.017, z],
    )
    for (const x of [left, right]) {
      if (x === right && x === step) continue
      face(rim, [x, eave - 0.17, z], [x, ridge - 0.17, half], [x, ridge + 0.025, half], [x, eave + 0.025, z])
    }
  }
  face(
    rim,
    [left, ridge + 0.023, half + 0.12],
    [right, ridge + 0.023, half + 0.12],
    [right, ridge + 0.023, half - 0.12],
    [left, ridge + 0.023, half - 0.12],
  )
}

// Face the street and the court independently. Each aperture replaces part
// of the wall, including the sloping light into the sides of its recess.
function elevation(face, north, left, right, eave, openings) {
  const z = north ? 0 : depth
  const back = north ? recess : depth - recess
  function wall(a, b, y, h) {
    // The entry end reads darker under the tree crowns than the exposed west bays.
    const color = north ? (b <= 40 ? 0x938e86 : 0x7c7b6d) : 0xb3b4aa
    face(color, [a, y, z], [b, y, z], [b, h, z], [a, h, z], stucco, north)
  }
  let last = left
  for (const [x, w, glazed] of openings) {
    const a = x - w / 2,
      b = x + w / 2
    const bottom = glazed ? 1.08 : 0.06
    const top = w > 2 ? 2.92 : 2.27
    wall(last, a, -0.07, eave)
    wall(a, b, top, eave)
    if (glazed) wall(a, b, -0.07, bottom)
    for (const u of [a, b])
      face(
        0x817b6e,
        [u, bottom, z],
        [u, bottom, back],
        [u, top, back],
        [u, top, z],
        undefined,
        (u === a) === north,
      )
    face(0x464940, [a, top, z], [b, top, z], [b, top, back], [a, top, back], undefined, !north)
    const lip = north ? -0.09 : depth + 0.1
    face(rim, [a, bottom, lip], [b, bottom, lip], [b, bottom, back], [a, bottom, back], undefined, north)
    face(
      0xffffff,
      [a, bottom, back],
      [b, bottom, back],
      [b, top, back],
      [a, top, back],
      glazed ? sash : w > 2 ? shutter : door,
      north,
    )
    last = b
  }
  wall(last, right, -0.07, eave)
}

function hall(face, cover) {
  // The west end has a lower, slightly steeper and much shorter gable.
  roof(cover, -0.25, step, 3.81, 5.04)
  roof(cover, step, length + 0.21, 4.03, 5.2)
  const windows = [39.5, 45.1, 48.4, 56.1, 58.65].map((x) => [x, 1, true])
  for (const [a, b, height, ridge] of [
    [0, step, 3.81, 5.04],
    [step, length, 4.03, 5.2],
  ]) {
    const eave = height + 0.008 + ((ridge - height) * overhang) / (half + overhang)
    elevation(face, true, a, b, eave, b === length ? [...windows, entry] : [])
    elevation(
      face,
      false,
      a,
      b,
      eave,
      court.filter(([x]) => x >= a && x < b),
    )
    for (const x of [a, b]) {
      if (x === b && b === step) continue
      face(0xc4baa6, [x, -0.07, 0], [x, -0.07, depth], [x, eave, depth], [x, eave, 0], stucco, x === length)
      face(
        0xd4cbb8,
        [x, eave, 0],
        [x, eave, depth],
        [x, ridge + 0.008, half],
        undefined,
        undefined,
        x === length,
      )
    }
  }
}

function porch(g, face, cover) {
  const center = entry[0] - 0.23
  // Small sloped hood over just the entry and adjacent sash.
  box(g, green, center, 2.84, -0.86, 3.62, 0.105, 1.81).rotation.x = -0.255
  cover(
    green,
    [center - 1.81, 2.68, -1.73],
    [center + 1.81, 2.68, -1.73],
    [center + 1.81, 3.12, 0],
    [center - 1.81, 3.12, 0],
  )
  box(g, 0x86a79a, center, 2.53, -1.73, 3.68, 0.19, 0.1)
  for (const x of [center - 1.72, center + 1.72]) {
    cover(green, [x, 2.52, -1.71], [x, 2.52, 0], [x, 3.08, 0])
    box(g, shade, x, 2.3, -0.48, 0.062, 0.065, 1.14).rotation.x = 0.49
  }
  box(g, 0x394f60, 61.1, 1.63, -0.046, 0.27, 0.33, 0.08)
  box(g, 0xb5b7a9, 61.1, 1.68, -0.094, 0.19, 0.047, 0.025)
  for (const x of [11.8, 28.6, 51.55, 65.7]) {
    box(g, 0x89877c, x, 1.98, -0.062, 0.09, 3.93, 0.105)
  }
  // A low marker on the grass island, clear of both legs of the walk.
  const x = 64,
    z = -8.52
  box(g, 0x45494b, x, 0.21, z, 1.41, 0.42, 0.33)
  box(g, 0x1a3352, x, 0.66, z, 1.49, 0.88, 0.25)
  face(
    0xffffff,
    [x + 0.75, 0.21, z - 0.132],
    [x - 0.75, 0.21, z - 0.132],
    [x - 0.75, 1.1, z - 0.132],
    [x + 0.75, 1.1, z - 0.132],
    sign,
  )
}

function canopy(g, { face, barrier }, post) {
  const width = length - step,
    mid = (length + step) / 2
  const span = edge - depth,
    z = (edge + depth) / 2
  box(g, 0xa6b4b2, mid, 3.5, z, width, 0.14, span)
  for (let a = step; a < length; a += 22) {
    const b = Math.min(length, a + 22)
    face(0xd6dfdd, [a, 3.58, edge], [b, 3.58, edge], [b, 3.58, depth], [a, 3.58, depth], sheet)
  }
  barrier(step, edge, length, edge, 3.28, 3.58)
  face(green, [step, 3.28, edge], [length, 3.28, edge], [length, 3.58, edge], [step, 3.58, edge])
  for (const x of [step, length]) {
    barrier(x, depth, x, edge, 3.28, 3.58)
    face(green, [x, 3.28, depth], [x, 3.28, edge], [x, 3.58, edge], [x, 3.58, depth])
  }
  for (const v of rows) {
    box(g, shade, mid, 3.32, v, width, 0.245, 0.16)
    for (const u of stations) post(u, v)
  }
  for (const u of stations) {
    barrier(u, depth, u, edge, 3.23, 3.45)
    face(0xc1ccc6, [u, 2.81, depth], [u, 2.81, edge], [u, 3.45, edge], [u, 3.45, depth], gussets)
  }
}

function paving(face) {
  function slab(a, b, l, r, color = concrete, pattern) {
    face(color, [a, 0.074, r], [b, 0.074, r], [b, 0.074, l], [a, 0.074, l], pattern)
  }
  slab(-1.65, 0, -0.35, depth)
  slab(-1.65, step, depth, 12.26, concrete, pad)
  for (let a = step; a < length; a += 22) slab(a, Math.min(length, a + 22), depth, edge + 0.16, 0xbebeb2, pad)
  face(
    0x8b8c83,
    [step, 0.08, depth],
    [length, 0.08, depth],
    [length, 0.08, depth + 0.35],
    [step, 0.08, depth + 0.35],
    undefined,
    true,
  )
  slab(58.02, 61.56, -2.02, 0.01)
  slab(59.29, 60.85, -4.04, -2.02)
  slab(length, length + 1.17, -0.3, edge + 0.12)
  // The other branch runs diagonally to the east walk around the rake.
  face(
    concrete,
    [69.56, 0.074, -3.68],
    [71.22, 0.074, -4.27],
    [72.72, 0.074, -0.29],
    [71.54, 0.074, 0],
    undefined,
    true,
  )
}

function garden(plant, face) {
  // The low beds stop on either side of the landing. Keep the palms off
  // the two legs of the fork so the sign and the doorway stay visible.
  for (const [a, b] of [
    [49, 57.92],
    [61.67, 66.1],
    [66.1, 70.6],
  ]) {
    face(0xffffff, [a, 0.35, -0.04], [b, 0.35, -0.04], [b, 0.01, -0.99], [a, 0.01, -0.99], bed)
  }
  for (const [x, z, size] of [
    [283, 881, 9.4],
    [294.5, 881.7, 10.2],
    [320.3, 881.6, 11.3],
    [329.6, 882, 9.4],
  ])
    plant(1, x, z, size)
  for (const [x, z, size] of [
    [297.6, 887, 5.7],
    [304.5, 881.8, 10.8],
    [308.3, 887, 5.7],
    [312.3, 886.4, 5.5],
    [315.1, 886.6, 5.2],
    [336.2, 885.65, 6.8],
    [340.7, 886.2, 5.8],
    [343.1, 881.7, 10.5],
    [344.2, 873.89, 10.3],
    [340.7, 873.2, 9.25],
  ])
    plant(0, x, z, size)
}

export function westThree(root, plant) {
  const g = group(root, origin[0], 0, origin[1])
  g.rotation.y = yaw
  const { face, post, install } = panels(g)
  const cover = panels(g, true)
  hall(face, cover)
  porch(g, face, cover.face)
  canopy(g, cover, post)
  cover.install()
  paving(face)
  garden(plant, face)
  install()
}
