import { rect } from '../../plan-ring.js'

// The long hall spans recessed walks at both ends. Its white roof also
// steps out sideways over the lower wings halfway down the building.
export const hall = [
  [579, 472],
  [587.5, 472],
  [587.5, 477.55],
  [609, 477.55],
  [609, 472],
  [617.5, 472],
  [617.5, 554.4],
  [609, 554.4],
  [609, 552.45],
  [587.5, 552.45],
  [587.5, 554.4],
  [579, 554.4],
]
export const upperHall = [
  [579, 472],
  [617.5, 472],
  [617.5, 498.5],
  [624.4, 498.5],
  [624.4, 528],
  [617.5, 528],
  [617.5, 554.4],
  [579, 554.4],
  [579, 528],
  [572.25, 528],
  [572.25, 498.5],
  [579, 498.5],
]

// The splayed ends have rounded stairs at the four outer corners.
export const reflect = (ring) => ring.map(([x, z]) => [x, 1026.4 - z]).reverse()
export const north = [
  [617.5, 474.35],
  [621.6, 474.35],
  [623.3, 474.7],
  [624.7, 475.65],
  [625.55, 477.1],
  [625.85, 478.55],
  [625.85, 481],
  [633.85, 489],
  [624.35, 498.5],
  [617.5, 498.5],
]
export const south = reflect(north)
export const west = [
  [579, 474.3],
  [575.9, 474.3],
  [574.2, 474.9],
  [573.1, 476.2],
  [572.6, 477.8],
  [572.6, 481.1],
  [558.2, 495.5],
  [558.2, 530.9],
  [572.6, 545.3],
  [572.6, 548.6],
  [573.1, 550.2],
  [574.2, 551.5],
  [575.9, 552.1],
  [579, 552.1],
]
export const spur = [
  [558.2, 495.5],
  [550.9, 488.2],
  [549.2, 488.7],
  [542.6, 482.1],
  [541.55, 480.4],
  [541.2, 478.45],
  [541.6, 476.55],
  [542.8, 474.9],
  [544.55, 473.8],
  [546.5, 473.5],
  [548.3, 473.95],
  [550, 475.1],
  [564.8, 488.9],
]
export const office = rect(509.7, 486.95, 529, 500)
export const training = [
  [517.2, 500],
  [544.7, 500],
  [544.7, 526.25],
  [519.8, 526.25],
  [519.8, 507],
  [517.2, 507],
]
export const link = rect(544.7, 500, 558.2, 526.25)

// Keep the covered strip in front of the glazing clear, including the
// outside of the ticket window and the tall reveal beside the south exit.
export const lobby = [
  [617.5, 498.5],
  [624.35, 498.5],
  [638.8, 484.05],
  [638.8, 535],
  [640, 535],
  [640, 540.35],
  [637.25, 537.6],
  [635.4, 539.45],
  [624.35, 527.9],
  [617.5, 527.9],
]
export const tickets = rect(638.8, 502.05, 640.6, 507.35)
// Include the projecting counter in the ground perimeter only. The
// roof and upper curtain wall follow the straight line behind it.
const [nw, sw, se, ne] = tickets
const lobbyFloor = [...lobby.slice(0, 3), nw, ne, se, sw, ...lobby.slice(3)]
export const OBCC = [hall, west, north, south, lobbyFloor, spur, reflect(spur), training, link, office]
export const view = [687, 7, 496, 634, 6.1, 514.3]
