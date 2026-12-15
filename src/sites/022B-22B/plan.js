import { cscPoint } from '../../csc-site.js'

// CSC metres. The two long faces each have a pair of loading bays.
// Each end has one wider opening between the corner returns.
export const center = [70.98, -62.16]
export const halfWidth = 3.2
export const halfLength = 4.66
export const sideBays = [-1.76, 1.76]
export const sideWidth = 3
export const endWidth = 5.32
export const recess = 0.205

// Follow the closed shutters, not the outer lip of the roof or the concrete pad.
// Trace west and south, then rotate the same profile onto east and north.
const half = [
  [-halfWidth, -halfLength],
  ...sideBays.flatMap((z) => {
    const start = z - sideWidth / 2
    const end = z + sideWidth / 2
    return [
      [-halfWidth, start],
      [recess - halfWidth, start],
      [recess - halfWidth, end],
      [-halfWidth, end],
    ]
  }),
  [-halfWidth, halfLength],
  [-endWidth / 2, halfLength],
  [-endWidth / 2, halfLength - recess],
  [endWidth / 2, halfLength - recess],
  [endWidth / 2, halfLength],
]

export const storagePlan = [
  [...half, ...half.map(([x, z]) => [-x, -z])].map(([x, z]) => cscPoint(center[0] + x, center[1] + z)),
]
