import { eastGarden } from '../../gate-grounds.js'
import { frame, panels, portal, tower } from '../../gate-masonry.js'

// SW 16th Street follows a slight skew through the two independent piers.
export const eastPiers = [
  [1703.24, 788.53],
  [1701.45, 830.25],
]
const yaw = -0.041
export function eastEntrance(grounds, plant) {
  const sheet = panels()
  for (const [i, [x, z]] of eastPiers.entries()) {
    portal(sheet, x, z, yaw, 1.85)
    tower(sheet, x, z, yaw + Math.PI / 2, 1.78, true)
    const side = i ? 1 : -1
    // Curved wall behind each tower. The walk through the tower stays
    // open to the street as well as to the paired rows of royals.
    for (let j = 0; j < 14; j++) {
      const theta = ((j + 0.5) * Math.PI) / 26
      const a = x - 1.43 + 13 * (1 - Math.cos(theta)),
        b = z + side * (1.8 + 13 * Math.sin(theta))
      const angle = side * (theta - Math.PI / 2)
      const p = frame(a, b, angle)
      for (const s of [-1, 1]) sheet.face(p, 0xf0c68e, -0.81, 0.81, 0, 1.61, 0.22 * s, undefined, s < 0)
      sheet.flat(p, 0xffe8bd, -0.82, 0.82, -0.26, 0.26, 1.63)
      sheet.barriers.push([a, b, 1.64, angle, 0, 1.63, 0.44])
    }
  }
  eastGarden(sheet, plant)
  sheet.install(grounds)
}
