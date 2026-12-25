import { joinPaint } from './road-joins.js'
import { joinShoulders } from './road-splits.js'
import { roadAlignment } from './road-alignment.js'
import bayEdges from '../data/bay-paint.json' with { type: 'json' }
import { cscPoint, site } from './csc-site.js'
import { garages } from './garages.js'
import { eastCrossings, serviceCrossing } from './medical-site.js'
import { corridors, lanes, circles, onStreet, scale } from './streets.js'

// Anchor to the two pedestrian landings in world metres. The paint
// renderer needs the perpendicular direction (the long axis of each bar).
function betweenLandings(x, z, u, v) {
  return [
    (x + u) / (2 * scale),
    (z + v) / (2 * scale),
    Math.atan2(x - u, v - z),
    Math.hypot(u - x, v - z),
    'anchored',
  ]
}

// The same crosswalk envelope controls both the stripes and the breaks
// in the lane paint. Reject isolated fragments at the end of a sidewalk.
export const crossings = [
  // Between the two entry sidewalks, just outside the brick paving.
  [941.94 / scale, 76.06 / scale, 1.55, 23.16],
  [1725.48 / scale, 810.45 / scale, -0.041, 29.63],
  // SW 107th at the SW 11th and SW 16th junctions. Split the
  // northern crossing at the raised pedestrian refuge.
  [1720.1 / scale, 342.8 / scale, 1.55, 18.9, 'spaced'],
  [1740 / scale, 343.2 / scale, 1.55, 12.8, 'spaced'],
  [1732 / scale, 381 / scale, 1.59, 32.4, 'spaced'],
  [1744.7 / scale, 788.7 / scale, 1.58, 40, 'spaced'],
  [1748.3 / scale, 833.7 / scale, 1.58, 37.6, 'spaced'],
  // At grade beneath the Tech Station bridge on SW 10th Street.
  [1157 / scale, 216.92 / scale, -0.116, 11.8, 'spaced'],
  // PG6 east exit, between the garage apron and the planted island.
  [1167.9 / scale, 151.2 / scale, 0, 9.8],
  // SW 109th has a southern crossing only. Leave the north leg open.
  [1340.9 / scale, 26.7 / scale, 0.021, 18.55],
  [1341.37 / scale, 49.38 / scale, 0.021, 15.55],
  [1321.8 / scale, 59.6 / scale, 1.53, 23.3],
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
  // Both Lakeview lanes, with a break at the end of the angled parking row.
  [1157.03 / scale, 863.61 / scale, 1.03, 6.69],
  [1145.5 / scale, 870.54 / scale, 1.03, 6.69],
  // Parkview portal and the Tamiami lake road.
  [845.3 / scale, 728.05 / scale, 1.52, 9.56],
  [1086.91 / scale, 940.12 / scale, 1.55, 6.66],
  [1087.06 / scale, 972.2 / scale, 1.55, 7.81],
  // Curb ramps at the residence circles, the Loop and the north lots.
  [1049.98 / scale, 921.98 / scale, 0.52, 8.0],
  [1087.23 / scale, 889.14 / scale, 0.36, 6.58],
  betweenLandings(1083.5, 920.5, 1091.7, 927.2),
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
  // Cross each carriageway separately at the roundabout refuge.
  betweenLandings(902, 235.8, 902, 243.6),
  betweenLandings(902, 245.8, 902, 252.2),
  betweenLandings(967.5, 228.6, 970, 238.8),
  betweenLandings(970, 241.5, 976.8, 252.1),
  [793, 177, 1.57, 14],
  [793, 229, 1.57, 12],
  // North and south side roads on University Drive.
  betweenLandings(1028.6, 217.6, 1017.4, 218.35),
  betweenLandings(1114.1, 235.3, 1107.2, 236.8),
  [922, 392, 0, 7],
  betweenLandings(977.4, 414.8, 977, 425.2),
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
  // East-west crossings across both garage drives.
  [1319.8 / scale, 789 / scale, Math.PI / 2, 10.4],
  [1319.8 / scale, 811 / scale, Math.PI / 2, 10.4],
  // Panther beside the main entry, then the walk from Tech Station to Red.
  betweenLandings(645.32, 318.34, 636.74, 318.34),
  betweenLandings(1186.945, 197.4, 1177.595, 197.4),
  // East sidewalk across the two entries and the divided approach.
  betweenLandings(1405.3, 724.8, 1405.3, 736.2),
  betweenLandings(1405.3, 855.3, 1405.3, 866.7),
  betweenLandings(1405.3, 791.32, 1405.3, 799.4),
  betweenLandings(1405.3, 803.43, 1405.3, 811.51),
  [1275.3 / scale, 907.7 / scale, -0.56, 9.1],
  [1305.7 / scale, 905.5 / scale, 0.08, 8.6],
  // South arts routes from the drop-off, the east aisle and the studio bend.
  [1292.7 / scale, 936.7 / scale, -0.01, 7.94],
  [1368.79 / scale, 941.53 / scale, Math.PI / 2, 8.2],
  [435.08 / scale, 965 / scale, 0.97, 4.82],
  [998, 180, -0.05, 12],
  [1102, 183, 0.01, 9],
  [1251, 311, 0.09, 9],
  // Continue the SW 16th sidewalks across the side streets, outside the junction.
  betweenLandings(1442.7, 787.55, 1434.7, 787.55),
  betweenLandings(1442.7, 814.6, 1434.7, 814.6),
  [1189, 568, 0.63, 8],
  // Panther Garage, SW 11th and the lot entrance. The diagonal
  // crossings have short, unbordered bars inside the perimeter.
  [662.8 / scale, 397.1 / scale, 1.19, 14, 'perimeter'],
  [668.5 / scale, 416.1 / scale, 1.13, 15, 'perimeter'],
  [658.1 / scale, 409 / scale, -0.24, 16, 'perimeter'],
  [670.9 / scale, 403.7 / scale, -0.38, 15, 'perimeter'],
  [664.6 / scale, 406.3 / scale, 0.38, 15, 'diagonal'],
  [664.6 / scale, 406.3 / scale, -1.12, 12, 'diagonal'],
  [698.6 / scale, 398.7 / scale, 0.99, 7, 'perimeter'],
  betweenLandings(785.6, 905.9, 785.6, 915.7),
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
      anchored = style === 'anchored',
      step = anchored ? w / Math.ceil(w / 0.87) : style === 'perimeter' || style === 'diagonal' ? 1.22 : 0.87,
      bars = []
    for (let j = -w / 2 + (anchored ? step / 2 : 0); j < w / 2; j += step) {
      if ([-1.7, 0, 1.7].every((t) => onStreet(x - j * s + t * c, z + j * c + t * s))) bars.push(j)
    }
    return { x, z, a, c, s, bars, style, step }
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
      Math.abs(along) <= 1.7 + pad &&
      offset >= bars[0] - cross.step / 2 - pad &&
      offset <= bars.at(-1) + cross.step / 2 + pad
    )
  })
}

// Keep intersections clear, but paint straight through mere changes in lane count.
const junctions = circles.map(([x, z]) => [x, z, 25])
// Leave the full pedestrian scramble and the southeast exit mouth open.
junctions.push([664.6, 406.3, 13], [655, 370, 4.8])
// Between the two carriageways there is open asphalt. Suppress the
// short edge stripes and divider fragments left between junction nodes.
const openJunctions = [
  // SW 115th crosses SW 17th between survey nodes. Keep both the
  // through divider and shoulders out of the four curb returns.
  [385, 858, 402, 872],
  // The SW 116th approach ends between nodes too.
  [236, 852.8, 248, 868],
  // Stadium plaza, SW 14th and the three crossings at SW 11th.
  [760, 902, 780, 914],
  [760, 727, 778, 741],
  [1478, 381, 1491, 400],
  // SW 8th at SW 109th, SW 112th and the Snapper Creek approach.
  // Include the south curb return up to the SW 109th crosswalk.
  [1310, 29, 1333, 57.7],
  [933, 38, 951, 56],
  [713, 43, 724, 61],
  // University Drive through the divided SW 109th approach.
  [1320, 212, 1332, 222],
  // SW 107th at SW 8th and SW 16th. The through carriageway
  // crosses short turn connectors with duplicate upstream arrows.
  [1704, 11, 1741, 52],
  [1712, 344, 1748, 380],
  [1732, 790, 1766, 832],
  [1736, 922, 1770, 960],
  // The slip lane merges here. Keep its arrow upstream of through traffic.
  [1717, 233, 1724, 249],
  // Between the two crossings on the garage approach.
  [1314, 793, 1325, 807],
]
function inOpenJunction(x, z) {
  return openJunctions.some(([west, north, east, south]) => x > west && x < east && z > north && z < south)
}

// Thresholds have their own directional arrows and divider.
for (const g of garages) for (const t of g.gates) junctions.push([t.x, t.z, 4.4])
// The two ends of the stadium splitter are tight turns in one closed
// source way. Break the paint at the merge before its inside edge folds.
junctions.push([900.4, 970.9, 5.4], [869.71, 931.63, 4.8])
const fixedJunctions = junctions.slice()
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

function streetRibbon(road, edge) {
  const samples = roadAlignment(road, edge)
  const count = samples.length - 1
  // Symmetric triangular filter leaves straight lines and constant tapers
  // unchanged. Reflect about the endpoints so the joins stay fixed.
  const smooth = samples.map((p, i) =>
    p.map((v, k) => {
      let sum = 0
      for (let r = 1; r <= 4; r++) {
        const left = samples[i - r]?.[k] ?? 2 * samples[0][k] - samples[Math.min(count, r - i)][k]
        const right =
          samples[i + r]?.[k] ?? 2 * samples[count][k] - samples[Math.max(0, 2 * count - i - r)][k]
        sum += (left + right - 2 * v) * (5 - r)
      }
      return v + sum / 25
    }),
  )
  return ribbon(smooth)
}

// Work along each shoulder independently. A T junction opens just one
// edge. Check two distances to avoid hitting pavement beyond a thin verge.
function collectShoulder(runs, points, road, side) {
  const line = ribbon(points)
  const open = line.map(([, , u, v], i) => {
    if (points[i].skip) return null
    const nx = side * u,
      nz = side * v
    const [x, z] = points[i]
    if (inCrossing(x, z, 0.72) || inOpenJunction(x, z)) return null
    if (road === 'Southwest 109th Avenue' && x < 1320 && z > 50 && z < 108 && nx < 0) return null
    if (fixedJunctions.some(([u, v, r]) => (x - u) ** 2 + (z - v) ** 2 < r * r)) return null
    if (!onStreet(x, z)) return null
    if (road === 'SW 107th Ave') {
      // Leave the University Drive slip lane and median turnouts clear.
      if ((z > 221 && z < 245) || (z > 637 && z < 659) || (z > 1205 && z < 1243)) return null
      return false
    }
    return onStreet(x + nx * 1.65, z + nz * 1.65) && onStreet(x + nx * 2.55, z + nz * 2.55)
  })
  // A long parallel strip of asphalt is a shoulder, not a driveway.
  // Keep a break at actual branch nodes (including unnamed access roads).
  for (let i = 0; i < open.length;) {
    if (open[i] !== true) {
      i++
      continue
    }
    const start = i
    while (open[i] === true) i++
    if (i - start < 23) continue
    for (let j = start; j < i; j++) {
      const [x, z] = points[j]
      if (!junctions.some(([u, v, r]) => (x - u) ** 2 + (z - v) ** 2 < (r + 2) ** 2)) open[j] = false
    }
  }
  // Ignore isolated probe hits, but never bridge crossings or junctions.
  for (let i = 1; i < open.length - 1; i++) {
    if (open[i] === true && open[i - 1] === false && open[i + 1] === false) open[i] = false
  }
  for (let i = 0; i < open.length;) {
    if (open[i] !== false) {
      i++
      continue
    }
    const start = i
    while (open[i + 1] === false) i++
    if (i - start >= 3) runs.push(points.slice(start, i + 1))
    i++
  }
}

export function paintStreets(gold, white, stud) {
  // These narrow garage drives carry a single divider, without edge
  // lines. End the eastern one before the Tech Station crossing.
  clippedStripe(gold, 1021.64, 203.6, 0, 1, 11.4, 0.19)
  clippedStripe(gold, 1181.4, 189.6, 0, 1, 2.4, 0.19)
  const streets = corridors
    .filter(([, , , painted = true]) => painted)
    .map(([road, oneway, line]) => ({ road, oneway, line, edge: streetRibbon(road, line) }))
  joinShoulders(streets)
  const whiteEdges = [],
    goldEdges = []
  for (const { road, oneway, line, edge, sides } of streets) {
    // The eastern SW 11th and SW 17th approaches and the south
    // access drive have edge lines without a continuous yellow divider.
    const edgeOnly =
      !oneway &&
      ((road === 'Southwest 11th Street' && line[0][0] === 1675) ||
        (road === 'Southwest 17th Street' && line[0][0] === 1591.4) ||
        (!road && line[0][1] === 1395.1))
    for (const side of [-1, 1]) {
      // SW 14th has two opposing routes on a single pavement. They
      // share one painted centre, so don't overlay two white shoulders.
      const shared = road === 'Southwest 14th Street' && oneway && side === -1
      if (shared && line[0][0] > line.at(-1)[0]) continue
      const runs = shared || (road === 'SW 107th Ave' && side === -1) ? goldEdges : whiteEdges
      collectShoulder(runs, sides.get(side), road, side)
    }
    // University Drive at Solar House has a turn pocket before the
    // splitter. The traffic fork is upstream of the actual island nose.
    const solar = road === 'East Campus Circle' && line.at(-1)[0] === 873.8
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
        if (!(solar && x > 868) && junctions.some(([u, v, r]) => (x - u) ** 2 + (z - v) ** 2 < r * r)) continue
        if (inOpenJunction(x, z)) continue
        if (inCrossing(x, z, 1)) continue
        const divider = !oneway && !edgeOnly && !(road === 'Southwest 17th Street' && x > 1514.1 && z < 877)
        // Leave the west edge of the southbound turn lane open at SW 109th.
        const turnMouth = road === 'Southwest 109th Avenue' && x < 1320 && z > 50 && z < 108
        for (const side of [-1, 1]) {
          if (turnMouth && side * nx < 0) continue
          if (!divider) continue
          // A skew crossing can meet the far divider before the road axis.
          if (m < 0.6 || !inCrossing(x + nx * side * m, z + nz * side * m, 0.9))
            gold.add(a, b, side * a[5], 0.135, side * b[5])
          if (phase < 3 && w - m > 4.95) white.add(a, b, side * (a[4] - 3.18), 0.145, side * (b[4] - 3.18))
        }
        if (oneway && phase < 3) {
          if (turnMouth) {
            // Preserve the through divider while the outside turn lane opens.
            white.add(a, b, 3.18 - a[4], 0.145, 3.18 - b[4])
          } else {
            for (let k = 3.18; k < 2 * w - 1.75; k += 3.18) white.add(a, b, k - a[4], 0.145, k - b[4])
          }
        }
        if (divider && phase < 1e-5) {
          if (m > 0.63) {
            // Diagonal bars in the flush median.
            const l = Math.hypot(nx, nz)
            const normalX = nx / l,
              normalZ = nz / l
            const shift = Math.min(0.85, m * 0.72)
            const u = x + normalZ * shift - normalX * (m - 0.05),
              v = z - normalX * shift - normalZ * (m - 0.05)
            // A hatch can reach a zebra even when its centre is clear.
            if (inCrossing(u, v, 0.1) || inCrossing(2 * x - u, 2 * z - v, 0.1)) continue
            gold.add([u, v, normalZ, -normalX], [2 * x - u, 2 * z - v, normalZ, -normalX], 0, 0.19)
          } else if (m < 0.19) stud.add(a, [a[0] + a[3] * 0.2, a[1] - a[2] * 0.2, a[2], a[3]], 0, 0.135)
        }
      }
      run += L
    }
    if (solar) {
      const nose = ribbon([
        [873.8, 245.2],
        [877, 245.45],
        [880, 245.52],
        [883, 245.41],
        [886, 245.1],
        [891.9, 244.1],
      ])
      // Share the final normal so the two offset yellows meet exactly.
      nose[0] = edge.at(-1)
      for (let i = 1; i < nose.length; i++) {
        for (const side of [-1, 1]) gold.add(nose[i - 1], nose[i], side * 0.15, 0.135)
      }
      for (let i = 0; i < 6; i++) clippedStripe(white, 881 + 1.9 * i, 242.7 - 0.12 * i, 1, -0.063, 0.8, 0.145)
    }
  }
  const clear = ([x, z]) =>
    !inCrossing(x, z, 0.72) &&
    !inOpenJunction(x, z) &&
    !fixedJunctions.some(([u, v, r]) => (x - u) ** 2 + (z - v) ** 2 < r * r) &&
    onStreet(x, z) &&
    onStreet(x + 0.1, z) &&
    onStreet(x - 0.1, z) &&
    onStreet(x, z + 0.1) &&
    onStreet(x, z - 0.1)
  for (const [color, runs] of [[white, whiteEdges], [gold, goldEdges]]) {
    for (const points of joinPaint(runs, clear)) {
      const line = ribbon(points)
      for (let i = 1; i < line.length; i++) color.add(line[i - 1], line[i], 0, 0.13)
    }
  }
}

// Trim the actual ribbon at a curved curb. Testing only the bar centre
// lets the two ends of an outline spill onto a landing or a traffic island.
function clippedStripe(paint, x, z, dx, dz, length, width) {
  const steps = Math.ceil(length / 0.08)
  let start = 0,
    lo = 0,
    hi = 0
  for (let i = 0; i <= steps; i++) {
    const t = (length * i) / steps
    let clear = true
    for (let j = -3; j <= 3; j++) {
      const w = (width * j) / 6
      if (!onStreet(x + t * dx - w * dz, z + t * dz + w * dx)) {
        clear = false
        break
      }
    }
    if (!clear) start = i + 1
    else if (i - start > hi - lo) {
      lo = start
      hi = i
    }
  }
  if (((hi - lo) * length) / steps < 0.15) return
  const at = (i) => [x + dx * ((length * i) / steps), z + dz * ((length * i) / steps), -dz, dx]
  paint.add(at(lo), at(hi), 0, width)
}

export function paintCrossings(paint) {
  for (const { x, z, c, s, bars, style, step } of crossings) {
    for (const [i, offset] of bars.entries()) {
      const u = x - offset * s,
        v = z + offset * c
      if (style === 'perimeter' || style === 'diagonal') {
        if (style === 'perimeter')
          for (const side of [-1.35, 1.35])
            clippedStripe(
              paint,
              u + (step / 2) * s + side * c,
              v - (step / 2) * c + side * s,
              -s,
              c,
              step,
              0.15,
            )
        clippedStripe(paint, u - 0.94 * c, v - 0.94 * s, c, s, 1.88, 0.5)
        continue
      }
      if (style !== 'spaced')
        for (const side of [-1.62, 1.62])
          clippedStripe(
            paint,
            u + (step / 2) * s + side * c,
            v - (step / 2) * c + side * s,
            -s,
            c,
            step,
            0.13,
          )
      if (style === 'outline' || (style === 'spaced' && (i % 2 === 0 || i === bars.length - 1))) continue
      clippedStripe(paint, u - 1.575 * c, v - 1.575 * s, c, s, 3.15, style === 'spaced' ? 0.54 : 0.39)
    }
  }
  // Stop bars on the approaching carriageway only, ahead of each zebra.
  for (const [x, z] of [
    [1718.4, 339],
    [1735.7, 385],
    [1734.8, 785],
    [1753.8, 837.5],
  ])
    clippedStripe(paint, x, z, 1, -0.03, 9.6, 0.36)
  // SW 115th northbound before SW 11th and southbound at SW 17th.
  clippedStripe(paint, 386, 572, 1, -0.022, 3.4, 0.36)
  clippedStripe(paint, 389.2, 852.8, 1, -0.037, 3.55, 0.36)
  // Westbound SW 17th at SW 115th and southbound SW 116th.
  clippedStripe(paint, 401.55, 859.15, -0.03, 1, 7.65, 0.36)
  clippedStripe(paint, 238.7, 852.85, 1, -0.028, 3.4, 0.36)
  // Stop bar at the single outbound portal approach, before the sidewalk.
  clippedStripe(paint, 644.6, 367.8, 0, 1, 4.4, 0.34)
  // Transverse approach stripe on the inside of the service drive bend.
  const { x, z, angle } = serviceCrossing
  const c = Math.cos(angle),
    s = Math.sin(angle)
  clippedStripe(paint, x - 3.3 * c - 0.3 * s, z - 3.3 * s + 0.3 * c, -s, c, 2.2, 0.32)
}

function arrow(paint, x, z, vx, vz, move) {
  if (!move || move === 'none') return
  const lines = []
  function stroke(a, b, c, d) {
    const length = Math.hypot(c - a, d - b)
    const nx = ((b - d) * vx - (c - a) * vz) / length,
      nz = ((b - d) * vz + (c - a) * vx) / length
    const point = (t, u) => [x + t * vx - u * vz, z + t * vz + u * vx, nx, nz]
    lines.push([point(a, b), point(c, d)])
  }
  stroke(-1.6, 0, 0.46, 0)
  if (move.startsWith('merge_to_')) {
    const side = move.endsWith('left') ? -1 : 1
    stroke(0.46, 0, 1.52, 0.86 * side)
    stroke(0.77, 0.86 * side, 1.52, 0.86 * side)
    stroke(1.42, 0.16 * side, 1.52, 0.86 * side)
  } else {
    if (move.includes('through')) {
      stroke(0.45, 0, 1.65, 0)
      for (const s of [-1, 1]) stroke(0.91, s * 0.43, 1.65, 0)
    }
    for (const s of [-1, 1]) {
      if (!move.includes(s === 1 ? 'right' : 'left')) continue
      stroke(0.42, 0, 0.42, s * 0.98)
      stroke(0.05, s * 0.59, 0.42, s * 0.98)
      stroke(0.79, s * 0.59, 0.42, s * 0.98)
    }
    if (move.includes('reverse')) {
      stroke(0.42, -0.98, -0.64, -0.98)
      for (const s of [-1, 1]) stroke(-0.18, -0.98 + s * 0.32, -0.64, -0.98)
    }
  }
  // Keep an entire symbol together, including the arrowhead.
  for (const [a, b] of lines)
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const u = a[0] + (b[0] - a[0]) * t,
        v = a[1] + (b[1] - a[1]) * t
      if (
        inCrossing(u, v, 0.2) ||
        inOpenJunction(u, v) ||
        !onStreet(u, v) ||
        !onStreet(u + 0.09 * a[2], v + 0.09 * a[3]) ||
        !onStreet(u - 0.09 * a[2], v - 0.09 * a[3])
      )
        return false
    }
  for (const [a, b] of lines) paint.add(a, b, 0, 0.18)
  return true
}

export function paintArrows(paint) {
  // Westbound through arrow before the SW 115th stop line.
  arrow(paint, 407.5, 863.35, -1, 0.02, 'through')
  // PG3 southeast exit is one way, straight out to East Campus Circle.
  arrow(paint, 637, 370, 1, 0, 'through')
  for (const [, count, , turns, line] of lanes) {
    if (!turns) continue
    const moves = turns.split('|')
    // Walk back from the junction along the actual approach. If the first
    // position straddles a crossing, move the symbol upstream within its lane.
    for (const [k, move] of moves.entries()) {
      if (!move || move === 'none') continue
      let distance = 0,
        target = 6
      const d = (k - (count - 1) / 2) * 3.18
      for (let i = line.length - 1; i > 0 && target <= 14; i--) {
        const [a, b] = line[i - 1],
          [x, z] = line[i],
          L = Math.hypot(x - a, z - b)
        if (L < 0.05) continue
        const vx = (x - a) / L,
          vz = (z - b) / L
        while (target <= distance + L && target <= 14) {
          if (
            arrow(
              paint,
              x - (target - distance) * vx - vz * d,
              z - (target - distance) * vz + vx * d,
              vx,
              vz,
              move,
            )
          ) {
            target = Infinity
            break
          }
          target += 1
        }
        distance += L
      }
    }
  }
  // Student Health drop-off, beside the row of angled parking stalls.
  arrow(paint, 876.17, 656.38, -0.663, -0.749, 'through')
  arrow(paint, 873.05, 658.29, 0.663, 0.749, 'through')
}

// Key by ground position so the garage and parking-space ordering can change.
const bayLimits = new Map(bayEdges.map(([x, z, side, ...limits]) => [x + ',' + z + ',' + side, limits]))
const fullStripe = [0, -2.675, 2.675]

export function paintBays(paint, spaces) {
  for (const { x, z, angle, width } of spaces) {
    if (width) continue
    const u = Math.sin(angle),
      v = Math.cos(angle)
    for (const side of [-1, 1]) {
      const [shift, start, end] = bayLimits.get(x + ',' + z + ',' + side) ?? fullStripe
      paint.add(
        [x + u * start, z + v * start, v, -u],
        [x + u * end, z + v * end, v, -u],
        side * 1.335 + shift,
        0.105,
      )
    }
  }
}

// A pair of adjacent stalls describes the same stripe twice, sometimes
// from opposite ends. Draw one checked edge instead of two diverging ones.
// Keep distinct stripes at access aisles and on opposite sides of a row.
export function paintParkingRows(paint, spaces) {
  const cells = new Map()
  const key = (x, z) => x * 8192 + z
  const close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.44
  const end = ([x, z, nx, nz], offset) => [x + nx * offset, z + nz * offset]
  paintBays(
    {
      add(a, b, offset, width) {
        const from = end(a, offset),
          to = end(b, offset)
        const x = Math.floor((from[0] + to[0]) / 2),
          z = Math.floor((from[1] + to[1]) / 2)
        for (let i = x - 1; i <= x + 1; i++)
          for (let j = z - 1; j <= z + 1; j++) {
            const pairs = cells.get(key(i, j))
            if (!pairs) continue
            for (const [u, v] of pairs)
              if ((close(from, u) && close(to, v)) || (close(from, v) && close(to, u))) return
          }
        const id = key(x, z)
        if (!cells.has(id)) cells.set(id, [])
        cells.get(id).push([from, to])
        paint.add(a, b, offset, width)
      },
    },
    spaces,
  )
}
