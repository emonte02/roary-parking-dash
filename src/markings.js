import { cscPoint, site } from './csc-site.js'
import { garages } from './garages.js'
import { eastCrossings, serviceCrossing } from './medical-site.js'
import { corridors, lanes, circles, onStreet, scale } from './streets.js'

// The same crosswalk envelope controls both the stripes and the breaks
// in the lane paint. Reject isolated fragments at the end of a sidewalk.
export const crossings = [
  // The open crossing stays east of the bridge construction area.
  [1340.9 / scale, 26.7 / scale, 0.021, 18.55],
  [1341.37 / scale, 49.38 / scale, 0.021, 15.55],
  [1321.8 / scale, 59.54 / scale, 1.55, 23.3],
  [1320.28 / scale, 18.6 / scale, 1.55, 17.9],
  [1335.8 / scale, 89.57 / scale, -0.04, 11.65],
  // SW 10th Terrace and the service lane beside the chiller plant.
  [1581.19 / scale, 220.8 / scale, -0.04, 14.3],
  [1668.91 / scale, 230.26 / scale, 1.57, 7.12],
  // From the accessible row at Duplicating toward Ground Breaking Plaza.
  [987.4 / scale, 631.96 / scale, Math.PI / 2 + 0.282, 15.5],
  [987.25 / scale, 661 / scale, Math.PI / 2 - 0.35, 11.25],
  // Split the Lot 34 crossing around the planted median.
  [1584.14 / scale, 797.5 / scale, 0, 8.7],
  [1584.14 / scale, 810.36 / scale, 0, 8.75],
  [384.55 / scale, 551.59 / scale, Math.PI / 2, 7.3],
  // The south sidewalk crosses the Lot 14 spur, not the diagonal bays.
  [1489.41 / scale, 390.08 / scale, 0.04, 8.25],
  [1518.7 / scale, 388.88 / scale, 1.11, 7.25],
  [1600.25 / scale, 356.25 / scale, -0.052, 8.1],
  // Lakeview return lane, the Parkview portal and the Tamiami lake road.
  [1157.03 / scale, 863.61 / scale, 1.03, 6.69],
  [845.3 / scale, 728.05 / scale, 1.52, 9.56],
  [1086.91 / scale, 940.12 / scale, 1.55, 6.66],
  [1087.06 / scale, 972.2 / scale, 1.55, 7.81],
  // Curb ramps at the residence circles, the Loop and the north lots.
  [1049.98 / scale, 921.98 / scale, 0.52, 8.0],
  [1087.23 / scale, 889.14 / scale, 0.36, 6.58],
  [1086.33 / scale, 922.16 / scale, -1.5, 6.77],
  [918.81 / scale, 692.51 / scale, 1.47, 4.93],
  [888.94 / scale, 697.5 / scale, 1.3, 6.6],
  // Athletics. Angles follow the street and each curb return.
  [319.65 / scale, 565.4 / scale, -0.018, 8.3],
  [378.1 / scale, 564.43 / scale, -0.018, 8.3],
  [385.92 / scale, 568.94 / scale, 1.55, 8.3],
  [516.2 / scale, 446.5 / scale, 1.02, 8.1],
  [538.22 / scale, 448.45 / scale, -0.55, 8.1],
  [604.51 / scale, 461.66 / scale, -1.196, 26.1],
  [844.92 / scale, 641.99 / scale, 0, 5.91],
  // Lot 26 crossings on SW 115th Avenue, aligned to both curb ramps.
  ...[0.1, 27.12].map((z) => {
    const [x, y] = cscPoint(88, z)
    return [x / scale, y / scale, Math.PI / 2 - site.angle, 8.15]
  }),
  [393.96 / scale, 875.14 / scale, Math.PI / 2 - 0.071, 8.62],
  // The west Ziff crossing has two diagonal boundary lines. The east
  // crossing reaches the pedestrian refuge on each side of the median.
  [845.13 / scale, 290.21 / scale, 1.296, 6.5, 'outline'],
  [926.58 / scale, 270.58 / scale, 1.55, 7.15, 'spaced'],
  [964.38 / scale, 270.58 / scale, 1.55, 7.15, 'spaced'],
  [927.34 / scale, 331.39 / scale, 1.55, 7.15, 'spaced'],
  [965.39 / scale, 331.39 / scale, 1.55, 7.15, 'spaced'],
  [810.05 / scale, 332.38 / scale, 1.49, 7.15, 'spaced'],
  // Three curb cuts on the east loop at Nursing and Medicine.
  ...eastCrossings.map(({ x, z }) => [x / scale, z / scale, Math.PI / 2, 8.3]),
  [serviceCrossing.x / scale, serviceCrossing.z / scale, serviceCrossing.angle, 7.2, 'spaced'],
  [760, 204, 0, 15],
  [820, 204, -0.39, 15],
  [793, 177, 1.57, 14],
  [793, 229, 1.57, 12],
  [859, 190, 1.57, 10],
  [871, 201, 0, 14],
  [931, 197, 1.12, 6],
  [922, 392, 0, 7],
  [841, 374, 0.22, 7],
  [821, 351, 0.47, 8],
  [1232, 431, 1.71, 10],
  // Student Health and the Veterans Affairs parking aisle.
  [889.2 / scale, 674.55 / scale, 0.924, 9.9, 'spaced'],
  [918 / scale, 657.4 / scale, 1.279, 8.3, 'spaced'],
  // Chapel and Student Success. The second curb cut crosses the
  // narrower approach from Lot 3, below the bend in the loop.
  [1462.4 / scale, 581.9 / scale, 1.28, 12.3],
  [1463.5 / scale, 535.8 / scale, 1.48, 11.4],
  [1477.4 / scale, 628.54 / scale, 1.7, 8.6],
  [1475.2 / scale, 671.3 / scale, Math.PI / 2, 8.3],
  // The main and service footways between the garages face each other.
  [1319.8 / scale, 789 / scale, 0, 8.9],
  [1319.8 / scale, 811 / scale, 0, 8.9],
  // Panther beside the main entry, then the walk from Tech Station to Red.
  [641.03 / scale, 318.34 / scale, 0, 8.58],
  [1182.27 / scale, 197.4 / scale, 0, 9.35],
  // East sidewalk across the two entries and the divided approach.
  [1405.3 / scale, 730.5 / scale, Math.PI / 2, 11.4],
  [1405.3 / scale, 861 / scale, Math.PI / 2, 11.4],
  [1405.3 / scale, 795.36 / scale, Math.PI / 2, 8.08],
  [1405.3 / scale, 807.47 / scale, Math.PI / 2, 8.08],
  [1275.3 / scale, 907.7 / scale, -0.56, 9.1],
  [1306 / scale, 905.6 / scale, 0.1, 8.6],
  // South arts routes from the drop-off, the east aisle and the studio bend.
  [1293.6 / scale, 936.73 / scale, -0.01, 7.94],
  [1368.79 / scale, 941.53 / scale, Math.PI / 2, 8.2],
  [435.08 / scale, 965 / scale, 0.97, 4.82],
  [1572.24 / scale, 651.18 / scale, 1.23, 6.8],
  [998, 180, -0.05, 12],
  [1102, 183, 0.01, 9],
  [1251, 311, 0.09, 9],
  [1208, 669, 0, 8],
  [1208, 679, 0, 7],
  [1189, 568, 0.63, 8],
  [548, 348, -0.32, 9],
  [662, 769, 0, 9],
  [730, 784, 1.05, 8],
  // SW 17th, at the main stadium gates and the west ticket plaza.
  [758.6 / scale, 910.48 / scale, -0.08, 9.2],
  [650.07 / scale, 941.43 / scale, -0.28, 9.45],
  [651.1 / scale, 951.27 / scale, 1.39, 9.36],
  [889.36 / scale, 968.8 / scale, 1.2, 10.8],
]
  .map(([u, v, a, w, style]) => {
    const x = u * scale,
      z = v * scale,
      c = Math.cos(a),
      s = Math.sin(a),
      bars = []
    for (let j = -w / 2; j < w / 2; j += 0.87) {
      if ([-1.7, 0, 1.7].every((t) => onStreet(x - j * s + t * c, z + j * c + t * s))) bars.push(j)
    }
    return { x, z, a, c, s, bars, style }
  })
  .filter(({ bars }) => bars.length >= 4)

export function inCrossing(x, z, pad = 0) {
  return crossings.some((cross) => {
    const dx = x - cross.x,
      dz = z - cross.z
    if (Math.abs(dx) > 16 || Math.abs(dz) > 16) return false
    const { c, s, bars } = cross
    const along = dx * c + dz * s,
      offset = dz * c - dx * s
    return (
      Math.abs(along) <= 1.7 + pad && offset >= bars[0] - 0.44 - pad && offset <= bars.at(-1) + 0.44 + pad
    )
  })
}

// Keep intersections clear, but paint straight through mere changes in lane count.
const junctions = circles.map(([x, z]) => [x, z, 25])
// Thresholds have their own directional arrows and divider.
for (const g of garages) for (const t of g.gates) junctions.push([t.x, t.z, 4.4])
const nodes = new Map()
for (const [, , , , path, width] of lanes) {
  for (const end of [path[0], path.at(-1)]) {
    const key = String(end)
    if (!nodes.has(key)) nodes.set(key, { end, widths: [] })
    nodes.get(key).widths.push(width)
  }
}
for (const { end, widths } of nodes.values()) {
  if (widths.length < 3) continue
  widths.sort((a, b) => b - a)
  junctions.push([...end, widths[1] + 0.5])
}

// Miter the normal once at each station. The same endpoint is shared by both
// adjoining strips, including through a taper and across reversed source ways.
export function ribbon(points, closed = false) {
  const dirs = points.map(([x, z], i) => {
    const [u, v] = points[(i + 1) % points.length],
      L = Math.hypot(u - x, v - z) || 1
    return [(z - v) / L, (u - x) / L]
  })
  return points.map(([x, z, ...profile], i) => {
    const a = dirs[(i + points.length - 1) % points.length],
      b = dirs[i]
    if (!closed && i === 0) return [x, z, ...b, ...profile]
    if (!closed && i === points.length - 1) return [x, z, ...a, ...profile]
    const d = Math.max(0.6, 1 + a[0] * b[0] + a[1] * b[1])
    return [x, z, (a[0] + b[0]) / d, (a[1] + b[1]) / d, ...profile]
  })
}

export function paintStreets(gold, white, stud) {
  for (const [, oneway, line] of corridors) {
    const edge = ribbon(line)
    let run = 0
    for (let i = 1; i < edge.length; i++) {
      const from = edge[i - 1],
        to = edge[i]
      const L = Math.hypot(from[0] - to[0], from[1] - to[1])
      const at = (t) => from.map((v, k) => v + (to[k] - v) * (t / L))
      // Advance by physical metres. Dashes don't restart at a survey seam.
      for (let t = 0; t < L - 1e-7;) {
        const phase = (run + t + 1e-7) % 9
        const end = Math.min(L, t + 1.5, t + (phase < 3 ? 3 : 9) - phase + 1e-7)
        const a = at(t),
          b = at(end)
        const [x, z, nx, nz, w, m] = at((t + end) / 2)
        t = end
        if (junctions.some(([u, v, r]) => (x - u) ** 2 + (z - v) ** 2 < r * r)) continue
        if (inCrossing(x, z, 1)) continue
        for (const side of [-1, 1]) {
          const probe = side * (w + 2.2)
          // A neighboring crosswalk may clip just the edge of an
          // intersection, even when the median is well clear of it.
          if (
            !onStreet(x + nx * probe, z + nz * probe) &&
            !inCrossing(x + nx * side * w, z + nz * side * w, 0.8)
          )
            white.add(a, b, side * a[4], 0.13, side * b[4])
          if (oneway) continue
          gold.add(a, b, side * a[5], 0.135, side * b[5])
          if (phase < 3 && w - m > 4.95) white.add(a, b, side * (a[4] - 3.18), 0.145, side * (b[4] - 3.18))
        }
        if (oneway && phase < 3) {
          for (let k = 3.18; k < 2 * w - 1.75; k += 3.18) white.add(a, b, k - a[4], 0.145, k - b[4])
        }
        if (!oneway && phase < 1e-5) {
          if (m > 0.63) {
            // Diagonal bars in the flush median.
            const l = Math.hypot(nx, nz)
            const normalX = nx / l,
              normalZ = nz / l
            const shift = Math.min(0.85, m * 0.72)
            const u = x + normalZ * shift - normalX * (m - 0.05),
              v = z - normalX * shift - normalZ * (m - 0.05)
            gold.add([u, v, normalZ, -normalX], [2 * x - u, 2 * z - v, normalZ, -normalX], 0, 0.19)
          } else if (m < 0.19) stud.add(a, [a[0] + a[3] * 0.2, a[1] - a[2] * 0.2, a[2], a[3]], 0, 0.135)
        }
      }
      run += L
    }
  }
}
