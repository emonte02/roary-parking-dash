import { box, cyl, label, navy } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { paving } from '../../plazas.js'
import { southeast } from '../../plan-ring.js'
import { origin } from './plan.js'

const concrete = 0xddd3c0
const mulch = 0x84513c

function palmCourt(g, plant) {
  // A series of shallow lobes along the lawn, independent of the
  // straight column line and the stepped wall above the arcade.
  const edge = [
    [-3.5, 22.8],
    [-3.5, 27.6],
  ]
  for (let i = 0; i < 14; i++) {
    const u = 3.38 + i * 3.15
    for (let j = -3; j <= 3; j++) edge.push([u + 0.51 * j, 27.58 + 1.33 * Math.cos((j * Math.PI) / 6)])
  }
  edge.push([48.9, 27.6], [48.9, 22.8])
  mass(g, edge, -0.04, 0.031, concrete)
  box(g, 0xbcb2a1, 23.75, 0.028, 24.9, 48, 0.024, 3.9)
  box(g, 0x948c82, 23.75, 0.043, 26.77, 48, 0.009, 0.14)
  const beds = []
  for (let i = 0; i < 7; i++) {
    const x = 6.61 + 6.3 * i
    box(g, 0x938d84, x, 0.043, 24.9, 0.031, 0.009, 3.82)
    cyl(g, mulch, x, 0.019, 30.65, 1.33, 0.044)
    beds.push([x, 30.65])
    if (i === 0 || i === 6) continue
    // Low backless timber seats between the square piers.
    for (const dx of [-0.79, 0.79]) box(g, 0x494449, x + dx, 0.27, 26.04, 0.18, 0.43, 0.5)
    for (const dz of [-0.2, 0, 0.2]) box(g, 0x784634, x, 0.53, 26.04 + dz, 2.06, 0.11, 0.183)
  }
  for (const [i, [x, z]] of southeast(origin, [beds])[0].entries())
    plant(0, x, z, 5.93 + 0.39 * Math.cos(3 * i))
}

function entryLawn(root, plant) {
  // East Campus Circle. Leave the portal and the shared span apron free.
  for (const [x, z, h] of [
    [1457, 402.1, 4.75],
    [1460.25, 398.98, 4.27],
    [1462.2, 402.64, 5.02],
    [1464, 400.21, 4.3],
  ]) {
    cyl(root, mulch, x, 0.018, z, 0.77, 0.044)
    plant(0, x - 0.32, z + 0.22, h)
    plant(0, x + 0.34, z - 0.21, h - 0.77)
  }
  const marker = face(root, 1459.3, 404.67, 1.22)
  box(marker, 0xdaa645, 0, 0.78, 0, 2.22, 1.49, 0.31)
  box(marker, navy, 0, 0.65, 0.033, 2.15, 1.26, 0.34)
  label(marker, 'FIU', 0, 1.4, 0.161, 0.74, 0.26, 0, null, '#132c54', 'Georgia')
  label(marker, 'Academic Health', 0, 0.96, 0.213, 2, 0.29, 0, null, '#ffffff', 'Georgia')
  label(marker, 'Center 2', 0, 0.63, 0.214, 1.23, 0.29, 0, null, '#ffffff', 'Georgia')
  label(marker, 'AHC 2', 0, 0.28, 0.215, 0.65, 0.17, 0, null)
}

export function approaches(root, g, plant) {
  palmCourt(g, plant)
  // Join the two public paths from CP without extending either trunk
  // or its verge. The junction wraps the northwest stair.
  mass(
    g,
    [
      [-8.38, 13.3],
      [-8.38, 21.4],
      [-5.1, 26.95],
      [-3.48, 27.6],
      [-3.48, 22.78],
      [-5.56, 22.78],
      [-5.56, 13.3],
    ],
    -0.03,
    0.037,
    concrete,
  )
  // AHC1 owns the concrete beyond 410.5. The integration apron to
  // the east starts at 405 and comes up to the edge of the stair.
  paving(root, 1444, 407.25, 8, 6.5)
  mass(
    root,
    [
      [1435.3, 403.4],
      [1433.35, 406.35],
      [1437.75, 409.82],
      [1440, 410.5],
      [1440, 405.85],
    ],
    -0.03,
    0.035,
    concrete,
  )
  mass(
    root,
    [
      [1448, 403.6],
      [1448, 405],
      [1453, 405],
      [1453, 401.68],
      [1451.69, 400.24],
    ],
    -0.03,
    0.04,
    concrete,
  )
  entryLawn(root, plant)
  box(g, 0xc8c3ba, 39.55, 0.012, -11.45, 18.94, 0.048, 0.94)
  for (let j = 0; j < 3; j++) plant(2, 1459.7 + j * 0.76, 387.92 - j * 0.43, 1.85 + 0.26 * Math.sin(j))
  for (const [x, z, h] of [
    [1426.5, 350, 7.34],
    [1430.76, 353.8, 6.94],
    [1436.77, 359.78, 7.52],
    [1440.58, 363.85, 6.88],
  ])
    plant(1, x, z, h)
  for (const [x, z, h] of [
    [1409.82, 351, 6.05],
    [1406.5, 354.25, 5.6],
    [1402.74, 356.47, 5.92],
  ])
    plant(0, x, z, h)
}
