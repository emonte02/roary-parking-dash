import { box } from '../../art.js'
import { glazing } from '../../materials.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { doors, paving, planter } from '../../plazas.js'
import { half, pale, silver, sand, alloy, columns, identifier, labWindows, along } from '../../health-art.js'
import { origin, local } from './plan.js'

export function ahc3(root, plant) {
  const g = face(root, ...origin, -Math.PI / 4),
    [lecture, east] = local
  mass(g, lecture, 0, 9.09, sand)
  mass(g, east, 0, 22.01, sand)
  // Curved lobby at the auditorium, with a deep covered drop-off.
  for (let i = 1; i < 7; i++) {
    const a = lecture[i],
      b = lecture[i + 1]
    windowGrid(along(g, a, b), 0, 2.23, 0.06, Math.hypot(a[0] - b[0], a[1] - b[1]), 4.39, 3, 2, silver, 0.09)
  }
  columns(g, 4.66, 0.47, 39.44, 5, 9.12, sand, 0.76)
  columns(g, 13.23, 27.32, 57.12, 6, 9.12, sand, 0.8)
  paving(g, 22.2, 2.65, 38, 5.91)
  paving(g, 38.9, 24.68, 67.01, 7.41)
  paving(g, 64.29, 15.5, 13.59, 17.86)
  box(g, sand, 28.71, 15.52, 13.83, 57.52, 12.98, 27.66)
  box(g, 0xa49d92, 28.71, 22.11, 13.83, 57.57, 0.24, 27.87)
  for (const x of [8.8, 46.53]) box(g, pale, x, 23.2, 9.74, 13.62, 2.19, 16.34)
  box(g, alloy, 27.72, 22.43, 18.41, 22.18, 0.54, 4.07)
  const returnWall = face(g, 57.51, 11.15, half)
  windowGrid(returnWall, 0, 4.53, 0.04, 21.58, 8.65, 12, 4, alloy)
  doors(returnWall, -4.32, 0.46, 2)
  labWindows(face(g, 57.51, 7.16, half), 13.98, 8, 3, 9.26)
  labWindows(face(g, 48.62, 0, Math.PI), 17.52, 8, 2, 0.25)
  windowGrid(face(g, 0, 10.52, -half), 0, 4.53, 0.04, 8.96, 8.74, 5, 4, alloy)
  const south = face(g, 30.76, 27.67)
  labWindows(face(g, 38.37, 27.67), 37, 20, 3, 9.26)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      const x = 4.19 + i * 4.27
      box(g, glazing, x, 11.71 + j * 4.12, 27.74, 1.94, 1.78, 0.26)
      box(g, sand, x - 1, 11.7 + j * 4.12, 28.41, 0.19, 1.96, 1.51)
    }
  // Open-air second-storey gallery along the green.
  windowGrid(south, 0, 4.51, -5.3, 51.6, 8.95, 26, 4, alloy)
  doors(south, 17, -4.92, 2)
  for (const y of [4.53, 8.98]) box(south, pale, 0, y, -2.06, 53.42, 0.44, 6.72)
  box(south, 0x75a2a8, 0, 5.22, 1.14, 53.41, 0.98, 0.087)
  for (let i = -14; i <= 14; i++) box(south, silver, i * 1.89, 5.3, 1.17, 0.08, 1.1, 0.09)
  box(south, alloy, 0, 5.79, 1.21, 53.56, 0.1, 0.13)
  labWindows(face(g, 28.69, 0, Math.PI), 55.3, 28, 3, 9.27)
  labWindows(face(g, 0, 13.9, -half), 25, 12, 3, 9.27)
  // Upper link between the two wings. The ground passage is 13.7 m wide.
  box(g, sand, 64.37, 15.51, 21.18, 13.78, 12.98, 12.91)
  for (const [z, a] of [
    [14.71, Math.PI],
    [27.65, 0],
  ])
    labWindows(face(g, 64.35, z, a), 13.7, 8, 3, 9.29)
  box(g, pale, 74.44, 12.46, 20.74, 6.78, 24.92, 12.41)
  windowGrid(face(g, 71, 21.26, -half), 0, 12.14, 0.22, 4.63, 23.45, 3, 10, silver)
  for (const [x, z, a, w] of [
    [84.11, 33.1, 0, 25.2],
    [84.24, 14.59, Math.PI, 24.9],
    [71.2, 24, -half, 17.7],
    [97, 24, half, 17.8],
  ])
    labWindows(face(g, x, z, a), w, w > 20 ? 12 : 8, 5, 0.14)
  doors(face(g, 71.2, 28.8, -half), 0, 0.85, 1)
  // Mount the sign directly on the gallery edge.
  identifier(south, 3, 17, 1.34, 4.48)
  for (const x of [16, 29, 54, 71]) planter(g, plant, x, 32.92, 1.55)
}
