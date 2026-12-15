// Metres, +Z south. Looking in from the drop-off, u runs to the right
// and d back toward the street. The opposite wing turns a right angle.
export const portal = (u, d) => [1119.5 + (u + d) * Math.SQRT1_2, 833 + (d - u) * Math.SQRT1_2]
export const wing = (u, d) => [1120 + (u - d) * Math.SQRT1_2, 871 + (d + u) * Math.SQRT1_2]
export const view = [1129.75, 1.85, 843.54, 1124.22, 3.73, 837.12]

export const plaza = [1105, 813]
export const apron = [portal(-10, -8.3), portal(7.5, -8.3), portal(7.5, 9.75), portal(-10, 9.75)]
export const rows = [
  { d: 7.1, posts: [-5.45, -1.6, 2.45, 6.35] },
  { d: -7.45, posts: [-8.65, -4.95, -0.6, 3.15, 6.9] },
]

export function arc(x, z, radius, start, sweep, steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = start + (i * sweep) / steps
    return [x + radius * Math.cos(a), z + radius * Math.sin(a)]
  })
}

export const drum = arc(1113.8, 849.7, 13.35, Math.PI, Math.PI / 4, 12)
export const lobby = arc(-12.6, 2.2, 4.7, -0.95, 1.9, 10).map(([u, d]) => portal(u, d))
export const canopy = [[1065.15, 862.4], [1074.9, 862.4], ...arc(1070, 859.3, 11.5, 1.13, 0.88, 10)]
export const west = [
  [1070.8, 849.9],
  [1077.8, 849.9],
  [1077.8, 847.6],
  [1085.95, 847.6],
  [1085.95, 849.8],
  [1089.7, 849.8],
  [1089.7, 847.3],
  [1097.7, 847.3],
  [1097.7, 849.7],
  [1102, 849.7],
  [1103.25, 862.4],
  [1101, 862.4],
  [1101, 864.55],
  [1093.1, 864.55],
  [1093.1, 862.4],
  [1089.15, 862.4],
  [1089.15, 864.55],
  [1081.2, 864.55],
  [1081.2, 862.4],
  [1079.25, 862.4],
  [1079.25, 863.8],
  [1076.1, 863.8],
  [1076.1, 862.4],
  [1070.8, 862.4],
  [1070.8, 860.2],
  [1068.25, 860.2],
  [1068.25, 852.1],
  [1070.8, 852.1],
]
const returnOutline = [
  [-18, -7.95],
  [-13.45, -7.95],
  [-13.45, -10.65],
  [4.4, -10.65],
  [4.4, -8.2],
  [7.55, -8.2],
  [7.55, -6.68],
  [12.7, -6.68],
  [12.7, -4.5],
  [15, -4.5],
  [15, 3.65],
  [12.7, 3.65],
  [12.7, 5.5],
  [5.4, 5.5],
  [5.4, 7.72],
  [-2.55, 7.72],
  [-2.55, 5.5],
  [-6.5, 5.5],
  [-6.5, 7.72],
  [-14.4, 7.72],
  [-14.4, 5.5],
  [-18, 5.5],
]
export const south = returnOutline.map(([u, d]) => wing(u, d))
// Include the walk-side projecting sills in the collision perimeter.
// The elevated car camera just grazes this corner on the southwest turn.
const southFoot = returnOutline.map(([u, d]) => wing(u, d === 7.72 ? d + 0.19 : d))

// The walk goes through to the palm court. Only the two enclosed sides,
// including the bowed glazed front, belong in the ground and map solids.
export const hub = [
  [1099.8, 849.7],
  ...drum,
  portal(-14.65, -5.6),
  portal(-10.65, -5.6),
  ...lobby,
  portal(-6.9, 6.1),
  portal(-6.9, 7.1),
  portal(-11.1, 7.1),
  portal(-11.1, 9.15),
  portal(-18.6, 9.15),
  wing(-13.4, -7.6),
  wing(-13.4, 5.25),
  [1103.1, 862.4],
  [1100, 862.4],
]
export const east = [
  portal(7.55, 7.1),
  portal(7.55, -5.7),
  portal(14.5, -5.7),
  portal(14.5, -1.7),
  [1130.15, 819.7],
  [1130.15, 818.4],
  [1129.25, 818.4],
  [1129.25, 812.2],
  [1155.7, 812.8],
  [1155.7, 814.8],
  [1158.8, 814.8],
  [1158.8, 816.4],
  [1164, 816.4],
  [1164, 818.4],
  [1166.15, 818.4],
  [1166.15, 826.6],
  [1164, 826.6],
  [1164, 828.7],
  [1156.55, 828.7],
  [1156.55, 830.95],
  [1148.45, 830.95],
  [1148.45, 828.7],
  [1144.8, 828.7],
  [1144.8, 830.95],
  [1136.7, 830.95],
  [1136.7, 828.7],
  [1133, 828.7],
  portal(10.35, 7.1),
]
export const LHS = [west, hub, southFoot, east]
