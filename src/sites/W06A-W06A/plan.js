import { rect } from '../../plan-ring.js'

// The two flush end panels stop short of the padded field screen. Leave
// the north return open to the service walk behind the visitor bench.
export const ends = [rect(273, 370.15, 275.64, 372.58), rect(273, 390.12, 275.64, 392.55)]
export const back = rect(273, 374.56, 273.2, 390.12)
export const posts = Array.from({ length: 7 }, (_, i) => 388.6 - i * 2.41)
export const screen = rect(275.9, posts.at(-1) - 0.09, 276.1, posts[0] + 0.09)
export const bench = rect(273.2, 374.96, 273.72, 389.92)
export const cabinet = rect(274.1, 392.55, 275.48, 392.96)
// Trace the continuous wall, south return and attached cabinet as one
// solid. The walking index picks up the separate north end, bench and
// screen directly from their boxes, keeping the covered aisle open.
const south = ends[1]
export const W06A = [
  [back[0], south[1], cabinet[0], cabinet[1], cabinet[2], cabinet[3], south[2], south[3], back[2], back[3]],
]
