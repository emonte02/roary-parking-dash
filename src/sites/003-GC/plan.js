import { rect } from '../../plan-ring.js'

// Ground solids only. The cantilever over CW4, terrace roofs and both
// entrance porticoes are deliberately outside these walking/map polygons.
export const rotunda = [1259.4, 522, 7.25]
export function regular(x, z, r, n, start = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = start + (i * 2 * Math.PI) / n
    return [x + r * Math.sin(a), z + r * Math.cos(a)]
  })
}

export const shore = [
  [1310.7, 608.3],
  [1317, 612],
  [1333.1, 612],
  [1337.5, 610.8],
  [1340, 605],
  [1337, 596],
  [1337, 590],
  [1339.4, 585.2],
  [1344.5, 578.8],
  [1344.5, 575.7],
]

// The ballroom projects north to a short flat portal. The wall, glass
// and walkable boundary all follow the same chord endpoints.
export const ballroomX = 1344.45
export const bow = Array.from({ length: 6 }, (_, i) => {
  const x = 2.2 + i * 3.18
  return [x, 513.2 + 0.016 * (x * x - 2.2 ** 2)]
})
const ballroomFront = [1, -1].flatMap((sign) =>
  (sign === 1 ? bow.toReversed() : bow).map(([x, z]) => [ballroomX + sign * x, z]),
)

// The flat service wing steps down from the two taller lake-side volumes.
export const dockWing = rect(1312.6, 552.4, 1333.6, 571.3)
// One-storey corner under the returning canopy, separate from the high hall.
export const cafeWing = rect(1275.4, 518.85, 1296.4, 534.8)
export const dining = [
  [1206, 565.6],
  [1212, 574.1],
  [1222.5, 580.6],
  [1232.5, 580.6],
  // The upper storey bridges the west landing. The ground wall is recessed.
  [1251.4, 580.6],
  [1251.4, 586],
  [1248.2, 586],
  [1248.2, 604.9],
  [1260, 604.9],
  [1260, 609.5],
  [1267.8, 609.5],
  [1267.8, 626.6],
  [1291.9, 627.6],
  [1291.9, 613.7],
  [1299, 613.7],
  [1309.6, 621],
  [1315.6, 615.2],
  ...shore,
  [1312.6, 575.7],
  [1312.6, 571.3],
  [1312.6, 552.4],
  [1366, 552.4],
  [1366, 546.9],
  [1364.5, 546.9],
  [1364.5, 541],
  [1365.8, 541],
  [1365.8, 520.8],
  [1365.8, 517.2],
  [1362.15, 517.2],
  ...ballroomFront,
  [1326.75, 517.2],
  [1322.65, 517.2],
  [1322.65, 518.85],
  [1296.4, 518.85],
  [1296.4, 534.8],
  [1266.8, 534.8],
  [1266.8, 532.6],
  [1262.8, 528.6],
  [1254, 524.2],
  [1245.5, 526.1],
]

// Use the same east perimeter above the low fountain wing. Split at
// the roof return so the low parapet does not carry the full second level.
export const diningUpper = [...dining.slice(3), [1232.5, 539.1], [1232.5, 561.8]]

export const south = [
  [1242.6, 639.3],
  [1242.6, 661.45],
  [1247.65, 661.45],
  [1247.65, 664.9],
  [1251.15, 664.9],
  [1251.15, 668.95],
  [1267.75, 668.95],
  [1267.75, 660.4],
  [1282.05, 660.4],
  [1282.05, 669],
  [1317.6, 669],
  [1317.6, 643.9],
  [1310, 643.9],
  [1310, 634],
  [1308, 634],
  [1307.6, 630.2],
  [1293, 629.5],
  [1291.9, 627.6],
  [1267.8, 626.6],
  [1251.1, 626.6],
  [1251.1, 630.5],
  [1247.65, 630.5],
  [1247.65, 639.3],
]
export const shop = rect(1317.6, 644, 1347.3, 668.7)
export const lantern = [1345.85, 667.37, 3.61]
export const GC = [
  dining,
  dockWing,
  cafeWing,
  south,
  shop,
  regular(...rotunda, 32),
  regular(...lantern, 8, Math.PI / 8),
]
export const view = [1273, 2.6, 697, 1272, 4.5, 669]

// Integration input for the shared planting mask. Keep generated trees,
// benches and verge flowers off the covered pavement and the café threshold.
export const northArcadeReserve = [1272.4, 515, 50.4, 4.4]
