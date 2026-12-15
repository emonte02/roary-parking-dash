import { rect } from '../../plan-ring.js'

// North is up. The long walls lean slightly east on the way to CBC.
export const origin = [868.5, 260.9]
export const yaw = 0.02
export function sitePoint([x, z]) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [origin[0] + x * c + z * s, origin[1] + z * c - x * s]
}

export const corner = [29, 4.25]
export const southRadius = 6.53
export const south = [16.85, 67.05]
export function arc([x, z], r, start, end, steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = start + ((end - start) * i) / steps
    return [x + r * Math.sin(a), z + r * Math.cos(a)]
  })
}

export const head = [
  [0, 25.9],
  [0, 17.7],
  [-1.05, 17.7],
  [-1.05, 4.55],
  [0.95, 4.55],
  [0.95, 0],
  [18.85, 0],
  [18.85, 4.25],
  [21.15, 4.25],
  ...arc(corner, 7.85, -Math.PI / 2, 0, 12).slice(1),
  [29, 14.4],
  [31, 14.4],
  [31, 25.9],
]

// The west passage opens up immediately behind the jambs. The two
// south walks continue beside the low semicircular end.
export const west = rect(0, 28.8, 8.32, 65.4)
export const east = rect(25.8, 25.9, 31, 65.4)
export const roundEnds = [
  arc(corner, 7.78, 0, 2 * Math.PI, 36).slice(0, -1),
  [[9.95, 60.64], ...arc(south, southRadius, -Math.PI / 2, Math.PI / 2, 16), [23.75, 60.64]],
]

export const arcadePitch = 51 / 18
export const eastPosts = Array.from({ length: 19 }, (_, i) => [33.15, 14.4 + arcadePitch * i])
export const courtPosts = []
for (let i = 0; i <= 10; i++) {
  for (const x of [10.1, 23.3]) courtPosts.push([x, 28.7 + 2.86 * i])
}
for (let i = 1; i < 5; i++) {
  for (const z of [28.7, 57.3]) courtPosts.push([10.1 + 2.64 * i, z])
}

// Only the large wall masses belong on the map. The walking index picks
// up individual jambs and piers from the same instanced boxes used for play.
export const ZEB = [head, west, east, ...roundEnds].map((ring) => ring.map(sitePoint))

// Look into the signed entrance from the path out of the parking lot.
export const view = [851, 2.25, 288.78, 869, 3.75, 288.2]
