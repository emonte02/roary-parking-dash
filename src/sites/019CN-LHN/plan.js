// The public through-walk runs diagonally across the four-storey link.
// u increases towards the lounge, v towards the shared palm court.
export const court = (u, v) => [1094 + (u + v) * Math.SQRT1_2, 802 + (v - u) * Math.SQRT1_2]

// The driving reveal adds up to 2.8 m of lift. Frame the sign under the bays.
export const view = [1107.2, 0.6, 815.2, 1101, 2.9, 809]
export const highRoof = 19.96
export const lowRoof = 13.68
export const shadeRoof = 3.65

// Curved six-storey lounge overlooking the plaza. Each chord carries one
// window stack. The narrower light terminates the curve at the east wing.
export const lounge = [45, 32, 19, 6, 0].map((a) => {
  const angle = (a * Math.PI) / 180
  return [1102 + 14.8 * Math.cos(angle), 789.35 + 14.8 * Math.sin(angle)]
})

const junction = court(11.3, -2.4)
const returnWall = court(11.3, 5.6)
const innerCorner = court(14.6, 5.6)
const outerCorner = court(14.6, 10.3)
const northeast = [
  returnWall,
  innerCorner,
  outerCorner,
  ...lounge,
  [1119, 789.3],
  [1119, 791.4],
  [1127, 791.3],
  [1127, 789.1],
  [1130.8, 789],
  [1130.8, 791.2],
  [1138.8, 791.1],
  [1138.8, 788.9],
  [1146.1, 788.7],
  [1146.1, 786.5],
  [1148.35, 786.5],
  [1148.35, 778.4],
  [1146.2, 778.4],
  [1146.2, 776.3],
  [1140.9, 776.3],
  [1140.9, 774.9],
  [1137.6, 774.9],
  [1137.6, 776.3],
  [1135.7, 776.3],
  [1135.7, 774],
  [1127.7, 774],
  [1127.7, 776.3],
  [1124, 776.3],
  [1124, 774],
  [1116, 774],
  [1116, 776.3],
  [1113.9, 776.3],
  [1113.9, 777.3],
  [1112.5, 777.3],
  [1111.7, 776.4],
  [1112.5, 775.6],
  [1111, 774.1],
  [1112.6, 772.5],
  [1107, 766.8],
  [1105.4, 768.4],
  [1102.7, 765.8],
  [1104.3, 764.2],
  [1098.6, 758.5],
  [1097, 760.1],
  [1092, 754.9],
  [1090.4, 756.4],
  [1089, 755],
  [1083.2, 760.5],
  [1084.6, 761.9],
  [1083.2, 763.3],
  [1086.8, 767.2],
  [1085.8, 768.2],
  [1087.9, 770.5],
  [1086.5, 771.9],
  [1098.6, 784.7],
  [1100.9, 782.5],
  [1102.5, 784.7],
  [1104.7, 786.2],
  [1099.4, 791.5],
  junction,
]

// The bridge is wider above the piers. Neither overhanging pair of bays
// belongs on the walking map. The glazed lobby projects into one side.
export const eastLobby = [
  court(7.6, -2.4),
  court(7.6, 0.5),
  court(6.1, 0.5),
  court(6.1, 5.9),
  court(7.6, 5.9),
  court(7.6, 10.3),
  outerCorner,
]
export const main = [...northeast.slice(3), ...eastLobby]
export const upperMain = northeast
const southwest = [
  court(-12.9, -2.4),
  [1084, 810.2],
  [1083, 811.1],
  [1081.8, 811.1],
  [1081.8, 810],
  [1079.8, 810],
  [1079.8, 807.8],
  [1071.7, 807.8],
  [1071.7, 809.95],
  [1068.1, 809.95],
  [1068.1, 807.8],
  [1060, 807.8],
  [1060, 809.9],
  [1052.8, 809.9],
  [1052.8, 811.9],
  [1050.35, 811.9],
  [1050.25, 820],
  [1052.6, 820],
  [1052.6, 822.2],
  [1057.7, 822.3],
  [1057.7, 823.75],
  [1061, 823.8],
  [1061, 825.7],
  [1087.3, 826.4],
  [1087.4, 820.4],
  [1086.3, 820.4],
  [1086.3, 818.8],
  [1087.7, 817.1],
  court(-15, 10.5),
]
export const west = [...southwest, court(-7.6, 10.5), court(-7.6, -2.4)]
export const upperWest = [
  ...southwest,
  court(-7.7, 10.5),
  court(-7.7, 12.7),
  court(0.3, 12.5),
  court(0.3, 10.3),
  court(4, 10.3),
  court(4, 12.5),
  court(12, 12.3),
  court(12, 10.3),
  outerCorner,
  innerCorner,
  returnWall,
  junction,
  court(9, -2.4),
  court(9, -4.65),
  court(1, -4.65),
  court(1, -2.4),
  court(-2.85, -2.4),
  court(-2.85, -4.8),
  court(-10.95, -4.8),
  court(-10.95, -2.4),
]

// This separate ground-level porch faces the shaded walk towards Everglades.
export const porch = [
  [1077.6, 761.5],
  [1073, 765.8],
  [1073.8, 767.6],
  [1074.9, 769.3],
  [1076.2, 770.7],
  [1077.7, 771.9],
  [1079.4, 772.9],
  [1084.95, 767.3],
  [1086.8, 767.2],
  [1083.2, 763.3],
  [1080.7, 764.9],
]
export const porchBack = [
  [1077.2, 762],
  [1082.2, 767.35],
  [1081.7, 768.1],
  [1083.1, 769.15],
  porch[7],
  porch[8],
  porch[9],
  porch[10],
  porch[0],
]
// Freestanding posts are indexed as boxes, like the overhead beams.
// A building ring would cover the open crossing on the campus map.
export const LHN = [main, west, porchBack]
