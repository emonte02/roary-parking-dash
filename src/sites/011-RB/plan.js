// Wing coordinates in metres, measured east and south from the northwest
// return. Share one rigid placement between the visible shell and the map.
export const origin = [910.75, 446.43]
export const rotation = 0.0235
const c = Math.cos(rotation),
  s = Math.sin(rotation)
export const campusPoint = ([x, z]) => [origin[0] + c * x + s * z, origin[1] - s * x + c * z]

export const center = 36.8
export const nose = [center, -6.45]
export const cheeks = [
  [29.2, 1.15],
  [44.4, 1.15],
]
export const stairAxis = 12.7
export const court = [
  [0, 0],
  [9.4, 0],
  [9.4, 2.78],
  [29.2, 2.78],
  cheeks[0],
  nose,
  cheeks[1],
  [44.4, 2.78],
  [64.2, 2.78],
  [64.2, 0],
  [73.6, 0],
  [73.6, 16.25],
  [69.2, 16.25],
  [69.2, 22.25],
  [63, 22.25],
  [55.1, 30.05],
  [48.9, 30.05],
  [41.1, 22.25],
  [39.7, 22.25],
  [39.7, 20.1],
  [34, 20.1],
  [34, 25.3],
  [24.1, 25.3],
  [21.6, 22.8],
  [19.1, 25.3],
  [5, 25.3],
  [5, 20.3],
  [7.3, 18],
  [7.3, 16],
  [0, 16],
]

// The rounded stairs project from the short ends. The west one is separate
// from the covered route that turns into the southwest corner.
export function tower(side) {
  const at = (x, z) => [center + side * (center + x), stairAxis + z]
  return [
    at(0, -1.44),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = (i * Math.PI) / 8
      return at(4.8 + 1.44 * Math.sin(a), -1.44 * Math.cos(a))
    }),
    at(0, 1.44),
  ]
}
export const RB = [court, tower(-1), tower(1)].map((ring) => ring.map(campusPoint))

// Above the arcade the west block is full height. The east block steps
// away twice from the low, angled hall on the lake side.
export function upper(south) {
  return [
    [0, 0],
    [27.8, 0],
    cheeks[0],
    cheeks[1],
    [45.8, 0],
    [73.6, 0],
    [73.6, 16.25],
    [69.2, 16.25],
    [69.2, south],
    [39.7, south],
    [39.7, 20.1],
    [34, 20.1],
    [34, 25.3],
    [0, 25.3],
  ]
}

export const view = [946.7, 2.2, 417.5, 947.4, 6.2, 444]
