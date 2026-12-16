import { cscPoint, site } from '../../csc-site.js'

// The north-east corner is roofed over the walk from the east parking court.
// The arcade and vestibule jambs are separate obstacles indexed from their meshes.
export const floor = [site.admin[0], [55.7, 0], [55.7, 3.15], [60.75, 3.15], ...site.admin.slice(2)]
export const CSC = [floor.map(([x, z]) => cscPoint(x, z))]

// The free-standing screen turns northwest from the first surveyed
// Lot 26 pier to the south face of the western shop.
export const westArcade = [
  [-13.58, site.shops[0][1]],
  [-12.74, -6.46],
  [-11.41, -3.67],
  [-9.94, -1.25],
  [-8.52, 0.84],
  [-6.45, 3.47],
  ...site.arcade.slice(0, -1),
  [37.2, 25.78],
]

// Put the named walking stop in the gap between parked cars, sighted
// through the eastern entry arch. Guide 8 retains the shared car approach.
const [eyeX, eyeZ] = cscPoint(30.43, 38.85)
const [aimX, aimZ] = cscPoint(33.12, 19.3)
export const view = [eyeX, 2.35, eyeZ, aimX, 8.25, aimZ]
