// Survey axes run slightly south of east. The map and the walking index
// consume absolute metres, including the inset behind the loading jambs.
export const origin = [1611.4, 225.74]
export const yaw = -0.0087
export const width = 38.25
export const depth = 34.05
export const end = 5.45
export const projection = 1.08
export const loading = { center: 19.15, width: 4.6, inset: 1, height: 4.25 }
export const tanks = { center: 43.1, length: 7.1, radius: 1.5, rows: [2.1, 8.35] }

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const site = (u, v) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c]

const left = loading.center - loading.width / 2
const right = left + loading.width
const shell = [
  [0, -projection],
  [0, depth],
  [left, depth],
  [left, depth - loading.inset],
  [right, depth - loading.inset],
  [right, depth],
  [width, depth],
  [width, 0],
  [end, 0],
  [end, -projection],
]

// Keep the apron, the space between the two vessels and the slot at
// the wall walkable. Only the two raised equipment bases are solids.
const bases = tanks.rows.map((z) => {
  const x = tanks.center - tanks.length / 2
  const r = tanks.radius
  return [
    [x, z - r],
    [x, z + r],
    [x + tanks.length, z + r],
    [x + tanks.length, z - r],
  ]
})
export const SCP = [shell, ...bases].map((ring) => ring.map(([x, z]) => site(x, z)))
