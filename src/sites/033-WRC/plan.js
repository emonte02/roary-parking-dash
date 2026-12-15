import { rect } from '../../plan-ring.js'

// Metres east and south. Each footprint stops at the wall behind the
// columns, so the upper track and the entry canopy can shelter players.
export const north = 734
export const south = 765
export const original = 9.1
export const oldCourt = 10.2
export const track = 13.95
export const gym = 12.2
export const canopy = 14.48

export const west = [
  [707.4, 589.5],
  [707.5, 600.8],
  [708, 610],
  [709, 619.2],
  [710.6, 628.2],
]
export const curve = [
  [723.5, 653.5],
  [726.1, 659.4],
  [729.2, 665.1],
  [732.7, 670.6],
  [736.6, 675.8],
  [741, 680.6],
  [745.7, 685.1],
]
// The glazing behind the six curved screens follows a smaller arc.
export const inset = curve.map(([x, z], i) => [x + 3.6 - i * 0.16, z - 1.35 - i * 0.25])
export const blade = [
  ...west,
  [712.7, 641.3],
  [728, 636.9],
  [730.1, 643],
  [772, 630.3],
  [772, 606.6],
  [716.7, 606.6],
  [713.6, 589.5],
]
const returnWall = [
  [772, 674.6],
  [772, 633.4],
  [730.1, 645.4],
  [729.5, 643.1],
  [726, 644.2],
  [728.3, 651.8],
]
export const fan = [...curve, [748.6, 681.9], [756, 687], [760, 674.6], ...returnWall]
export const lowerFan = [...curve, [748.6, 681.9], [747.8, 679.5], [755, 679.5], [757, 674.6], ...returnWall]
export const portico = [
  [757, 674.5],
  [753, 698],
  [777, 698],
  [773, 674.5],
]
export const drum = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8
  return [728.35 + 3.62 * Math.sin(a), 604.6 + 3.62 * Math.cos(a)]
})
// Loading doors are set back under the upper link at x786, clear
// of both the original drive and the shorter shared apron.
export const loading = 784.45
export const enclosure = rect(800.4, 605.85, 805.7, 633.65)
export const WRC = [
  [
    [717.2, 606.6],
    [719.6, 623.6],
    [708.9, 627.6],
    [712.7, 641.3],
    [728, 636.9],
    [730.4, 645],
    [772, 633.4],
    [772, 605],
    [north + 1.4, 605],
    [north + 1.4, 608.9],
    [north - 1.4, 608.9],
    [north - 1.4, 606.6],
  ],
  drum,
  rect(772, 598, 800.4, 633.4),
  [
    ...inset,
    [755, 679.5],
    [755, 684],
    [757, 674.5],
    [772, 674.5],
    [772, 633.4],
    [730.4, 645],
    [729.5, 643.1],
    [726, 644.2],
    [728.3, 651.8],
  ],
  rect(772, 633.4, loading, 645.2),
  rect(772, 645.2, 826, 674.6),
  [
    [757, 674.5],
    [755, 684],
    [755, 694],
    [south - 1.4, 694],
    [south - 1.4, 690.6],
    [south + 1.4, 690.6],
    [south + 1.4, 694],
    [775, 694],
    [775, 684],
    [773, 674.5],
  ],
  enclosure,
]

// From the bend in the street, looking between the FIU screens and
// the colonnade. The walking landing falls on the south approach.
export const view = [735.7, 3.55, 714.46, 747.05, 6.45, 681.4]
