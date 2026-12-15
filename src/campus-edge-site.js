import { site } from './sites/SH-SH/plan.js'
import { rect } from './plan-ring.js'
import { ribbon } from './north-site.js'

// Inset from opaque walls, below each fascia. The approaches and the
// space underneath the Solar House deck must remain visible.
export const edgeWalls = [
  [498.01, 346.9, 498.01, 363.6, 0.04, 3.48, 65],
  [491, 346.9, 498.01, 346.9, 0.04, 3.48, 65],
  [491, 363.6, 498.01, 363.6, 0.04, 3.48, 65],
  ...[-1, 1].flatMap((s) => [
    [...site(-4.91, s * 3.99), ...site(4.91, s * 3.99), 0.75, 4.12, 80],
    [...site(s * 4.91, -3.99), ...site(s * 4.91, 3.99), 0.75, 4.12, 80],
  ]),
]

// Leave the measured grove beside the pond and the two table shelters
// clear of the road and lawn generators. West 7 already has a yard reserve.
export const edgeReserves = [
  [486, 324, 30, 42.6],
  [1478, 179, 18, 29],
  [829, 199, 72, 38],
  [537, 850, 15, 15],
  [1037, 473, 5.1, 26],
]

export const edgePaths = [
  // The north and south pads have independent spurs to the Bike Shop walk.
  rect(501.9, 324.96, 503.48, 363.95),
  rect(502.59, 333.19, 504.97, 334.74),
  rect(506.57, 336.9, 508.06, 344.23),
  rect(498.15, 342.76, 515.95, 345.01),
  rect(506.44, 344.15, 507.96, 351.43),
  rect(500.87, 355.98, 504.69, 358.06),
  rect(506.41, 358.86, 507.91, 364.76),
  rect(502.51, 363.53, 515.87, 365.57),
  rect(515.52, 343.18, 520.44, 345.13),
  rect(519.55, 363.47, 521.65, 365.56),
  // The timber approaches return to the continuous walk on University Drive.
  rect(850.84, 232.39, 880.08, 234.53),
  ribbon(2.13, [
    [879.85, 233.55],
    [894, 232.14],
    [900.7, 230.77],
    [904.02, 231.43],
  ]),
  rect(902.95, 231.21, 905.16, 234.84),
  // The square pavilion opens northeast onto the running trail. Only this
  // side is paved, leaving the field-side lawn right up to the other bays.
  [
    [543.39, 852.62],
    [548.98, 857.68],
    [550.01, 857.44],
    [549.86, 852.11],
    [547.12, 851.87],
  ],
  rect(1041.65, 490.04, 1042.74, 491.38),
]

// The racks stand on a continuous hard surface outside the driving mask.
const stands = [
  [251.72, 574.46, 264.61, 581.12],
  [255.26, 584.9, 263.14, 590.59],
  [252.42, 608.9, 255.61, 616.07],
  [256.92, 604.91, 264.62, 614.07],
]
export const boatAprons = stands.map((bounds) => [rect(...bounds)])

export function onBoatApron(x, z, u, v) {
  return stands.some(
    ([west, north, east, south]) =>
      x >= west &&
      x <= east &&
      u >= west &&
      u <= east &&
      z >= north &&
      z <= south &&
      v >= north &&
      v <= south,
  )
}
