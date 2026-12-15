import { box } from '../../art.js'
import { fascia } from './fascia.js'

const chalk = 0xe2e1db
const concrete = 0xcac8bf
const soffit = 2.94
const roof = 3.76
const paving = 0xcfc9bd
const offset = 1.69
const splay = 1.56

function slab(root, color, lower, upper, x0, z0, x1, z1) {
  box(root, color, (x0 + x1) / 2, (lower + upper) / 2, (z0 + z1) / 2, x1 - x0, upper - lower, z1 - z0)
}

// The covered shortcut cuts the re-entrant corner on a 45 degree line.
// Sink the other three edges inside the straight runs, clear of their faces.
function bevel(root, color, lower, upper, x, z) {
  const side = splay * Math.SQRT2
  box(root, color, x, (lower + upper) / 2, z, side, upper - lower, side).rotation.y = Math.PI / 4
}

function post(root, x, z, w = 0.52, d = 0.52) {
  box(root, concrete, x, 0.3, z, w + 0.07, 0.36, d + 0.07)
  box(root, 0x96938c, x, 0.484, z, w + 0.014, 0.018, d + 0.014)
  box(root, chalk, x, 1.82, z, w, 2.66, d)
  box(root, 0xaba99f, x, 0.06, z, w + 0.07, 0.12, d + 0.07)
}

// Match the paired arcade at the midpoint. At each turn the incoming
// row owns the corner, except for the two separate ends of the DM splay.
function piers(root, west, east, north, cross, south, end, branch) {
  const seam = (west + east) / 2
  function row(a, b, count, place, first = 1) {
    for (let i = first; i <= count; i++) place(a + ((b - a) * i) / count)
  }
  for (const sign of [-1, 1]) {
    const side = sign * offset
    const inside = sign === 1
    const corner = cross - side - (inside ? splay : 0)
    row(
      north,
      corner,
      inside ? 3 : 4,
      (z) => {
        post(root, west + side, z, 0.52, 0.31)
        // The post heads lap the ribbed face on the way into DM.
        if (z < corner) box(root, concrete, west + sign * 1.99, 3.02, z, 0.19, 0.71, 0.31)
      },
      0,
    )

    const start = west - side + (inside ? 0 : splay)
    const stop = east - side
    const across = (x) => post(root, x, cross + side, x === seam ? 0.52 : 0.31)
    row(start, seam, inside ? 3 : 2, across, inside ? 1 : 0)
    row(seam, stop, 3, across)
    row(cross + side, south + side, inside ? 2 : 3, (z) => post(root, stop, z, 0.52, 0.31))
    post(root, end, south + side, 0.31)
  }
  // The west side shares the first support with the transverse span.
  const outer = seam + ((east - offset - seam) * 2) / 3
  for (const x of [outer, branch + 1.52]) {
    if (x !== outer) post(root, x, cross + offset, 0.3, 0.3)
    post(root, x, (cross + south) / 2, 0.3, 0.3)
    post(root, x, south + (x === outer ? offset : -offset), 0.3, 0.3)
  }
}

// The light paving is scored across the walk. Thin soffit joints mark the
// larger precast sections, set back from the continuous outer skirt.
function joints(root, x0, z0, x1, z1, alongX, count) {
  for (let i = 1; i < count; i++) {
    const x = alongX ? x0 + ((x1 - x0) * i) / count : (x0 + x1) / 2,
      z = alongX ? (z0 + z1) / 2 : z0 + ((z1 - z0) * i) / count
    const w = alongX ? 0.025 : x1 - x0,
      d = alongX ? z1 - z0 : 0.025
    box(root, 0xa9a298, x, 0.07, z, w, 0.006, d)
    if (i % 2 === 1) box(root, 0xb7b6b1, x, soffit, z, w, 0.018, d)
  }
}

export function dmArcade(root, path) {
  const [[west, north], [, cross], [east], [, south], [end]] = path
  // The west and east PC returns fold back around an open planting slot.
  // Keep both landings level with PC's playable west door.
  const branch = east - 4.96
  function runs(half, leg, turn, reach, lay) {
    lay(west - half, north - reach, west + half, cross - half)
    lay(west - half, cross - half, east + leg, cross + half)
    lay(branch - 1.62, cross + half, branch + 1.62, south - turn)
    lay(east - leg, cross + half, east + leg, south - turn)
    lay(branch - 1.62, south - turn, end + reach, south + turn)
  }

  runs(2.06, 2.06, 2.06, 0.225, (...bounds) => slab(root, paving, -0.002, 0.068, ...bounds))
  bevel(root, paving, 0, 0.065, west + 2.06, cross - 2.06)
  runs(1.99, 1.7, 1.66, 0.275, (...bounds) => slab(root, chalk, soffit, roof, ...bounds))
  bevel(root, chalk, soffit + 0.004, roof - 0.004, west + 1.99, cross - 1.99)
  const left = west - 1.99,
    right = west + 1.99
  const front = cross - 1.99,
    back = cross + 1.99
  const outer = branch - 1.62,
    inner = branch + 1.62
  const toe = south - 1.66,
    heel = south + 1.66
  // Warm reflected light from DM gives way to the cool shade under
  // the trees at the first bend. Carry the change around the corner.
  const warm = 0xfffaef,
    cool = 0xb5c3d1
  fascia(root, soffit, roof, [
    [
      [left, north - 0.275],
      [right, north - 0.275, warm],
      [right, north + 7, warm],
      [right, north + 10.5, cool],
      [right, front - splay, cool],
      [right + splay, front, cool],
      [west + 9, front],
      [east + 1.7, front],
      [east + 1.7, toe],
      [end + 0.275, toe],
      [end + 0.275, heel],
      [outer, heel],
      [outer, back],
      [left, back],
    ],
    [
      [inner, back],
      [inner, toe],
      [east - 1.7, toe],
      [east - 1.7, back],
    ],
  ])
  joints(root, west - 1.85, north, west + 1.85, cross, false, 8)
  joints(root, west, cross - 1.85, east, cross + 1.85, true, 12)
  joints(root, outer + 0.12, cross, inner - 0.12, south, false, 6)
  joints(root, east - 1.57, cross, east + 1.57, south, false, 6)
  piers(root, west, east, north, cross, south, end, branch)
  slab(root, concrete, 0, 0.28, branch + 1.65, cross + 2.3, east - 2.09, south - 2.3)
  slab(root, 0x68543e, 0.28, 0.3, branch + 1.76, cross + 2.41, east - 2.2, south - 2.41)
}
