// Local metres east of the ridge and south of the photographed north end.
// The neighboring shelters are separate structures across the yard.
export const north = [301.68, 596.25]
export const yaw = 0.029
export const half = 12.4
export const length = 30.5
export const view = [301.05, 2.15, 572.6, north[0], 3.34, north[1]]

export function at(u, v) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [north[0] + c * u + s * v, north[1] + c * v - s * u]
}

// Along a side the offset is measured from the north corner.
export const entry = { center: -7.55, width: 1.02, inset: 0.16 }
export const bays = [
  { center: -5.1, width: 3.2, inset: 0.22 },
  { center: 5, width: 3.2, inset: 0.22 },
]
export const west = { center: 10.4, width: 0.95, inset: 0.14 }
export const east = { center: 16.25, width: 1, inset: 0.14 }

function recess({ center, width, inset }, point) {
  const a = center - width / 2,
    b = center + width / 2
  return [point(a, 0), point(a, inset), point(b, inset), point(b, 0)]
}

// Follow the set-back leaves, keeping the eaves and apron walkable.
export const outline = [
  [-half, 0],
  ...[entry, ...bays].flatMap((opening) => recess(opening, (u, depth) => [u, depth])),
  [half, 0],
  ...recess(east, (v, depth) => [half - depth, v]),
  [half, length],
  [-half, length],
  ...recess(west, (v, depth) => [-half + depth, v]).reverse(),
]
export const W7 = [outline.map(([u, v]) => at(u, v))]
