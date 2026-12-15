// The street-facing quadrant is tangent to the long gallery and the south wall.
// Recess the central strip of windows at grade, leaving both stone returns solid.
export function bend(degrees, setback = 0) {
  const a = (degrees * Math.PI) / 180
  return [1224.5 + (39.1 - setback) * Math.cos(a), 862.15 + (39.1 - setback) * Math.sin(a)]
}

export function arc(from, to, count, setback = 0) {
  return Array.from({ length: count + 1 }, (_, i) => bend(from + ((to - from) * i) / count, setback))
}

export const service = [
  [1200.15, 901.25],
  [1210.75, 890.65],
  [1216.1, 896],
  [1210.85, 901.25],
]
export const ground = [
  [1252.1, 824.52],
  [1261.48, 815.14],
  [1261.48, 872.93],
  ...arc(16, 30, 4),
  ...arc(30, 55, 6, 1.95),
  ...arc(55, 90, 9),
  [1210.85, 901.25],
  [1250.05, 862.05],
  [1252.1, 862.05],
]
export const PPFAM = [ground, service]

// The 22 m walking arrival lands on the southeast Blue Garage diagonal.
export const view = [1285.5, 5.8, 878.75, 1261.5, 7.4, 866]
