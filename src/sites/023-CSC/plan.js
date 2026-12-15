import { cscPoint, site } from '../../csc-site.js'

// The north-east corner is roofed over the walk from the east parking court.
// The arcade and vestibule jambs are separate obstacles indexed from their meshes.
export const floor = [site.admin[0], [55.7, 0], [55.7, 3.15], [60.75, 3.15], ...site.admin.slice(2)]
export const CSC = [floor.map(([x, z]) => cscPoint(x, z))]

// Put the named walking stop in the gap between parked cars, sighted
// through the eastern entry arch. Guide 8 retains the shared car approach.
const [eyeX, eyeZ] = cscPoint(30.43, 38.85)
const [aimX, aimZ] = cscPoint(33.12, 19.3)
export const view = [eyeX, 2.35, eyeZ, aimX, 8.25, aimZ]
