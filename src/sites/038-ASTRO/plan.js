import { rect } from '../../plan-ring.js'

export const observatory = { x: 1306.26, z: 414.43, radius: 3.56, spring: 18.18 }
export const forecourt = { west: 1302.65, east: 1309.87, north: 415.3, lip: 422.12, rise: 0.48, tread: 0.37 }
export const ramp = { start: 1296.15, end: forecourt.west, z: 421.19, width: 1.78 }

// At ground level the arc returns to a flat pair of doors. Keep this
// indentation on both the walking map and the visible wall.
export const drumFoot = (() => {
  const { x, z, radius } = observatory
  const half = 1.2
  const start = Math.asin(half / radius)
  const ring = Array.from({ length: 47 }, (_, i) => {
    const a = start + ((Math.PI - start) * 2 * i) / 46
    return [x + radius * Math.sin(a), z + radius * Math.cos(a)]
  })
  return [...ring, [x - half, z + 2.82], [x + half, z + 2.82]]
})()

export const ASTRO = [
  rect(1300.9, 396.35, 1311.65, 414.65),
  rect(1304.6, 390.15, 1308.8, 393.15),
  rect(1298.33, 402.5, 1300.9, 408.5),
  drumFoot,
]

// South along the lawn axis, leaving room for the dome on a phone.
export const view = [1306.26, 2.4, 439, 1306.26, 10.6, 414.43]

// The approach is a raised slab with three treads and a sloping return
// toward Owa Ehan. Keep the regular collision test active on the slab.
export function terraceHeight(u, v) {
  const { west, east, north, lip, rise, tread } = forecourt
  if (v < north || v >= lip + 3 * tread || u > east || u < ramp.start) return 0
  if (u < west) {
    if (Math.abs(v - ramp.z) > ramp.width / 2) return 0
    return (rise * (u - ramp.start)) / (ramp.end - ramp.start)
  }
  if (v <= lip) return rise
  if (Math.abs(u - observatory.x) > 1.18) return 0
  return ((3 - Math.floor((v - lip) / tread)) * rise) / 4
}
