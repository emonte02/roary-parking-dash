import { rect } from '../../plan-ring.js'

// The view from the stadium lines up the two glass trusses.
export const view = [773, 2.4, 890, 785, 10.9, 826]

function axis(x, z, degrees) {
  const a = (degrees * Math.PI) / 180
  const c = Math.cos(a),
    s = Math.sin(a)
  const at = (u, d) => [x + u * c + d * s, z - u * s + d * c]
  const pad = (l, n, r, b) => rect(l, n, r, b).map(([u, d]) => at(u, d))
  return { x, z, a, at, pad }
}
export const west = axis(743, 731.15, 25)
export const east = axis(792.85, 739.65, 15)
export const lounge = axis(773.65, 835, -30)

// Keep the folded outside profile continuous at each elbow. The east tail
// sits over an open colonnade facing the lawn and the garage courtyard.
export const westRoof = [
  west.at(-7.2, 0),
  west.at(-7.2, 65.1),
  [765.6, 792.25],
  [765.6, 844],
  [780.2, 844],
  [780.2, 785.85],
  [776.45, 785.85],
  west.at(7.2, 3.1),
  west.at(1.65, 3.1),
  west.at(1.65, 0),
]
export const eastRoof = [
  east.at(-7.2, 2.8),
  east.at(-7.2, 54.5),
  [801.9, 794.15],
  [801.9, 870.6],
  [865.9, 870.6],
  [865.9, 856.1],
  [816.6, 856.1],
  [816.6, 785.3],
  [812.54, 785.3],
  east.at(7.2, 0),
  east.at(-1.65, 0),
  east.at(-1.65, 2.8),
]

export const decks = {
  left: 817.4,
  right: 854.8,
  north: 738.2,
  south: 828.6,
  gate: [840.4, 850.2],
  soffit: 3.05,
  top: 6.96,
}

export const stairs = [rect(817.4, 738.2, 823, 742), rect(848.3, 821.4, 854.8, 828.6)]
export const screens = [
  rect(823, decks.north, decks.gate[0], decks.north + 0.38),
  rect(decks.gate[1], decks.north, decks.right, decks.north + 0.38),
  rect(854.42, 738.58, 854.8, 818.1),
  rect(854.42, 820.5, 854.8, 821.4),
  rect(817.4, 828.22, 823.6, 828.6),
  rect(826, 828.22, 845.4, 828.6),
  rect(847.8, 828.22, 848.3, 828.6),
  rect(817.4, 744.7, 817.78, 817.5),
  rect(817.4, 820, 817.78, 828.22),
]

export const westLobby = rect(767.6, 810.5, 779.8, 828.15)
export const eastLobby = rect(803.42, 820, 816.6, 829)
export const corner = rect(805.3, 834.2, 815.2, 867.6)
export const returnStair = rect(861.2, 856.5, 865.5, 870.25)
export const underLounge = rect(770.6, 836.2, 778.4, 840.05)
export const westEnd = west.pad(-5.35, 3.2, 6.65, 24.7)
export const eastEnd = east.pad(-5.8, 3.03, 6.35, 14.3)
export const enclosed = [
  westEnd,
  west.pad(-5.15, 50.7, 6.5, 60.8),
  westLobby,
  underLounge,
  eastEnd,
  east.pad(2.55, 14.3, 6.35, 20.7),
  rect(805.45, 790, 816.5, 814.8),
  eastLobby,
  corner,
  returnStair,
]

// Piers, V supports and perimeter screens are indexed by their physical boxes.
// Do not register a full-width footprint for the cantilever or the garage.
export const piers = []
for (const [arm, rows] of [
  [west, [27, 35.7, 44.4, 48.8]],
  [east, [23.1, 31.8, 42.25, 49.2]],
])
  for (const d of rows)
    for (const u of [-5.15, 5.15]) piers.push(arm.pad(u - 0.39, d - 0.51, u + 0.39, d + 0.51))
for (const z of [793.8, 802.45, 809, 838.8])
  for (const x of [767.3, 778.9]) piers.push(rect(x - 0.43, z - 0.44, x + 0.43, z + 0.44))
for (const z of [788.4, 817.25, 836, 846.4, 855.5, 867.65])
  piers.push(rect(802.95, z - 0.42, 803.74, z + 0.42))
for (const x of [824.65, 831.55, 838.9, 847.65, 856.4])
  for (const z of [857.2, 867.35]) piers.push(rect(x - 0.48, z - 0.9, x + 0.48, z + 0.9))
export const forks = [-4.25, 4.25].map((u) => lounge.pad(u - 0.66, 19.805, u + 0.66, 21.155))
export const PVH = [...enclosed, ...stairs]
