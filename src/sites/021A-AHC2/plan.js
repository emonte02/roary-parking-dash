import { rect, southeast } from '../../plan-ring.js'

// +u follows the long wall toward the bridge, +v looks into the palm court.
export const origin = [1422.55, 352.5]
const eastEnd = [
  [49, 26.6],
  [54.5, 21.1],
  [54.5, 13.55],
  [58.1, 13.55],
  [58.1, 2.1],
  [54.55, 2.1],
  [54.55, -0.55],
  [41, -0.55],
  [41, 0],
]

export const plate = [[0, 0], [0, 13], [-5.6, 13], [-5.6, 23.25], [0, 23.25], [0, 26.6], ...eastEnd]

// The lawn side of the building sits on piers. The first-floor return
// leaves the two walks from Chemistry clear under the northwest corner.
export const local = [
  [[0, 0], [0, 13], [-5.6, 13], [-5.6, 22.82], [0, 22.82], [0, 23], [47.8, 23], [47.8, 26.6], ...eastEnd],
  rect(30.1, -11, 49.9, 0),
]
export const AHC2 = southeast(origin, local)

export const view = [1475.8, 3.1, 423.5, 1458.5, 13.6, 398.6]
