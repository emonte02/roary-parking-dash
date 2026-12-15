import { box, cyl, label } from '../../art.js'
import { mass, windowGrid, face } from '../../core-art.js'
import { doors, paving } from '../../plazas.js'
import { half, pale, silver, pearl, alloy, strip, palms } from '../../health-art.js'
import { origin, local } from './plan.js'

export function ahc2(root, plant) {
  const g = face(root, ...origin, -Math.PI / 4)
  const [main, annex] = local
  mass(g, main, 0, 21.15, pale)
  mass(g, annex, 0, 5.01, 0xcfcac0)
  box(g, alloy, 40, 5.05, -5.5, 20, 0.2, 11.14)
  box(g, 0xb3b1a9, 26.4, 21.16, 12.96, 49.74, 0.14, 24.62)
  box(g, pale, 37.19, 22.58, 7.61, 11.33, 2.92, 9.41)
  for (let j = 0; j < 5; j++) box(g, silver, 37.19, 21.87 + j * 0.35, 7.61, 11.61, 0.16, 9.66)
  const service = face(g, 40, -11, Math.PI)
  for (let j = -1; j <= 1; j++) windowGrid(service, j * 5.97, 2.37, 0.04, 4.32, 2.61, 3, 1, silver)
  doors(face(g, 49.9, -4.11, half), 0, 0.12, 1)
  for (const [x, z, a, w] of [
    [24.48, 26.6, 0, 48.84],
    [27.25, 0, Math.PI, 54.2],
    [0, 6.59, -half, 12.6],
  ]) {
    const f = face(g, x, z, a)
    for (let j = 0; j < 4; j++) {
      strip(f, 0, 6.93 + j * 4.08, w, Math.round(w / 5.7), true)
      box(f, silver, 0, 4.55 + j * 4.08, 0.05, w, 0.068, 0.13)
    }
    box(f, pearl, 0, 21.24, 0.14, w + 0.24, 0.42, 0.9)
  }
  // Sun shades follow the scalloped outside edge above the southwest walk.
  const walk = face(g, 24.5, 26.6)
  for (let i = -3; i <= 3; i++) {
    const x = i * 6.75
    windowGrid(walk, x, 2.17, 0.05, 5.96, 4.06, 3, 1, silver, 0.11)
    cyl(walk, pale, x, 4.4, 0.56, 3.47, 0.34)
    box(walk, pearl, x, 4.52, 0.47, 6.8, 0.22, 2.34)
  }
  doors(walk, 0, 0.39, 2)
  paving(walk, 0, 3.31, 48, 6.6)
  // Glazed stair slit behind the chamfered end, facing the AHC1 link.
  const end = face(g, 51.7, 23.9, Math.PI / 4)
  windowGrid(end, 0, 11.5, 0.14, 7.63, 22.79, 4, 11, silver, 0.16)
  box(end, pale, 2.48, 12.13, 0.68, 4.42, 24.26, 1.25)
  box(end, silver, -3.61, 10.96, 0.81, 0.61, 21.92, 1.62)
  const side = face(g, 54.4, 17.28, half)
  windowGrid(side, 0, 11.2, 0.04, 7.66, 22.4, 4, 11, pale)
  const blade = face(g, 58.1, 7.48, half)
  box(blade, pearl, 1.46, 12.36, -1.52, 8.8, 24.72, 3.82)
  box(blade, pale, -4.28, 11.87, -1.57, 2.73, 23.74, 3.2)
  box(end, pale, 0, 22.05, -0.93, 7.65, 1.86, 2.05)
  for (let j = 0; j < 6; j++) box(blade, silver, 1.46, 4 + j * 4, 0.4, 8.8, 0.053, 0.07)
  windowGrid(blade, -4.28, 11.87, 0.13, 2.62, 23.74, 2, 10, silver)
  label(blade, 'Herbert Wertheim', 1.46, 23.69, 0.44, 7.72, 0.84, 0, null, '#364651')
  label(blade, 'College of Medicine', 1.46, 22.74, 0.44, 7.72, 0.84, 0, null, '#364651')
  windowGrid(face(g, -5.6, 18.23, -half), 0, 10.11, 0, 6.9, 18.94, 4, 9, pale)
  paving(root, 1444, 412.59, 8, 17.1)
  palms(plant, [
    [1456.6, 406.3, 7.9],
    [1459.83, 403.45, 8.96],
    [1462.83, 400.12, 7.8],
    [1411, 385, 8.5],
    [1416, 391, 9.6],
    [1398, 373, 8.1],
  ])
}
