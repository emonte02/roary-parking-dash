import { rect } from '../../plan-ring.js'

// Local origin at the west end of the clinic's diagonal wall. The short
// service return, stair light and the screened ends are solid at grade.
// The two projecting porches and the covered link are open underneath.
export const origin = [862.78, 622.8]
export const bearing = 0.029
export const diagonal = (50 * Math.PI) / 180
const c = Math.cos(bearing)
const s = Math.sin(bearing)
export function point(x, z) {
  return [origin[0] + x * c + z * s, origin[1] + z * c - x * s]
}

export function along(distance, offset = 0) {
  const a = Math.cos(diagonal)
  const b = Math.sin(diagonal)
  return [distance * a - offset * b, distance * b + offset * a]
}

export const west = rect(1.7, -26.45, 13.2, -13.95)
export const hall = [
  [13.2, -26.45],
  [13.2, -13.95],
  [42, -13.95],
  [42, -25],
  [30.55, -25],
  [30.55, -27.62],
  [28.25, -27.62],
  [28.25, -26.45],
]
export const clinic = [
  [0, -6],
  [0, 0],
  along(31.15),
  [23.9, 20.55],
  [36.55, 20.55],
  [36.55, -3.9],
  [21.95, -3.9],
  [21.95, -0.45],
  [10.65, -0.45],
  [10.65, -6],
]
export const step = rect(10.65, -3.75, 17.5, -0.45)
export const service = rect(30.55, 20.55, 36.4, 23.98)
export const northDoor = 26.48
export const southDoor = 13.35
export const fins = [3.05, 6.75, 10.42, 16.28, 19.97, 23.66, 27.35]
// Follow each projection out and back along the continuous wall. The
// recess between the central pair remains accessible up to the doors.
const frontage = fins.flatMap((d) => rect(d - 0.19, 0, d + 0.19, 0.94).map(([u, v]) => along(u, v)))
const ground = [...clinic.slice(0, 2), ...frontage, ...clinic.slice(2)]
export const SHSC = [west, hall, ground, step, service].map((ring) => ring.map(([x, z]) => point(x, z)))

export const view = [861.2, 2.25, 629.75, 870.35, 3.45, 633.72]
