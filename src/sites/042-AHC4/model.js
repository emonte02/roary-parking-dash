import { box } from '../../art.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { half, pale, silver, pearl, alloy, columns, identifier, along } from '../../health-art.js'
import { approaches } from './grounds.js'
import { envelope } from './envelope.js'
import { AHC4 } from './plan.js'
import { stairs } from './stairs.js'

// Dark thresholds sit inside a light return, below a fixed transom.
function pair(g, x) {
  box(g, alloy, x, 1.38, 0.16, 2.34, 2.76, 0.26)
  for (const s of [-1, 1]) {
    box(g, glazing, x + s * 0.55, 1.38, 0.31, 1.02, 2.54, 0.11)
    box(g, silver, x + s * 0.55, 0.17, 0.38, 1.04, 0.17, 0.05)
    box(g, pearl, x + s * 0.16, 1.2, 0.43, 0.046, 0.64, 0.052)
  }
  box(g, alloy, x, 2.8, 0.27, 2.46, 0.11, 0.4)
}

function entrances(root) {
  const [west, hall, east] = AHC4
  mass(root, west, 0, 5.16, pale)
  mass(root, hall, 0, 5.16, 0xe5d8c3)
  mass(root, east, 0, 5.16, pale)
  const entry = face(root, 1312, 256.2, half)
  windowGrid(entry, 0, 2.43, 0.015, 9.12, 4.57, 6, 2, alloy, 0.078)
  pair(entry, 2.2)
  const lecture = along(root, hall[4], hall[5])
  windowGrid(lecture, 0, 2.43, 0.04, 20.49, 4.53, 13, 2, alloy, 0.082)
  pair(lecture, -7.45)
  const niche = along(root, hall[9], hall[10])
  windowGrid(niche, 0, 2.35, 0.02, 3.09, 4.48, 2, 2, alloy, 0.087)
  pair(niche, 0)
  box(niche, pale, 0, 3.63, 0.58, 3.31, 0.2, 1.48)
  const labs = face(root, 1356.5, 260, -half)
  windowGrid(labs, 0, 2.36, 0.01, 5.39, 4.52, 4, 2, alloy, 0.091)
  pair(labs, 0)
  // Narrow slit at the return and service leaves beneath the west end.
  windowGrid(face(root, 1386.4, 252, half), 0, 2.38, 0.02, 4.66, 4.56, 3, 2, alloy)
  const apron = face(root, 1303.5, 264.6)
  box(apron, alloy, 0, 1.42, 0.05, 2.12, 2.84, 0.14)
  for (const s of [-1, 1]) box(apron, silver, s * 0.49, 1.39, 0.15, 0.94, 2.69, 0.1)
  box(apron, pearl, 0, 3.18, 0.69, 3.35, 0.19, 1.61)
  // Recessed plinth along the street, with light and shadow between bays.
  columns(root, 1324.36, 239.55, 1383.08, 9, 5.15, pale, 0.68)
  columns(root, 1331, 264.19, 1383.08, 8, 5.15, pale, 0.57)
  for (let i = 0; i < 9; i++) {
    box(root, 0xbbb8ad, 1327.62 + i * 6.52, 4.89, 240, 5.8, 0.13, 2.44)
    box(root, 0xf8f2df, 1327.62 + i * 6.52, 4.8, 240, 1.54, 0.055, 0.24)
  }
  identifier(face(root, 1317.36, 238.34, Math.PI), 4, 0, 0.02, 5.75)
}

export function ahc4(root, plant) {
  envelope(root)
  entrances(root)
  stairs(root)
  approaches(root, plant)
}
