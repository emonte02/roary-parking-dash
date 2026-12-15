import { rect } from '../../plan-ring.js'

export const observatory = { x: 1306.26, z: 414.43, radius: 3.56 }
export const ASTRO = [
  rect(1300.9, 396.35, 1311.65, 414.65),
  rect(1304.6, 390.15, 1308.8, 393.15),
  rect(1298.3, 402.5, 1300.9, 408.5),
  Array.from({ length: 32 }, (_, i) => [
    observatory.x + observatory.radius * Math.cos((i * Math.PI) / 16),
    observatory.z + observatory.radius * Math.sin((i * Math.PI) / 16),
  ]),
]

export const view = [1324, 2.8, 436, 1306, 10.7, 414.4]
