import { box, cyl } from '../../art.js'
import { mass } from '../../core-art.js'
import { alloy, silver, pale } from '../../health-art.js'
import { clearForProp } from '../../route.js'
import { origin, entrances } from './plan.js'

const stone = 0xdad8ce,
  joint = 0xbebbb0,
  earth = 0x65503e

function pave(root, g) {
  // Join the two walks from the crescent and the stair return at AHC4.
  // The old vehicle lane beside the lecture wall is pedestrian space now.
  mass(
    root,
    [
      [1386.43, 267.18],
      [1389.33, 267.18],
      [1395.6, 265.3],
      [1403.28, 265.3],
      [1404.2, 269.65],
      [1392.5, 280.6],
      [1387.5, 286.85],
      [1382.55, 281.83],
      [1385.08, 279.3],
      [1389.34, 278.04],
      [1391.72, 272.44],
      [1386.43, 270.55],
    ],
    0,
    0.037,
    stone,
  )
  mass(
    g,
    [
      [-0.1, -0.32],
      [2.5, -2.89],
      [7.05, -5.31],
      [8.8, -6.83],
      [11.81, -5.18],
      [11.65, -3.1],
      [33, -3.1],
      [39, -4.34],
      [42.38, -5.7],
      [43.53, -4.29],
      [40, -2.6],
      [40, 0.22],
      [36.86, 0.22],
      [36.86, 7.35],
      [0, 7.35],
    ],
    0,
    0.039,
    stone,
  )
  for (let i = 2; i < 18; i++) box(g, joint, i * 2.08, 0.041, 2.04, 0.032, 0.009, 10.1)

  // The shared crossing spur and the older diagonal from AHC5 meet
  // just outside the palm court. Keep a straight lane through the shade.
  mass(
    g,
    [
      [37, -2.85],
      [55.7, -2.85],
      [55.7, 9.48],
      [61.9, 9.48],
      [61.9, -2.35],
      [66.3, -2.35],
      [66.3, -5.4],
      [68.25, -5.4],
      [68.25, 6.65],
      [69.91, 9.8],
      [69.91, 28.9],
      [55.36, 28.9],
      [55.36, 0.25],
      [37, 0.25],
    ],
    0,
    0.035,
    stone,
  )
  // Widen only the west shoulder of the existing diagonal and fan
  // into the straight sheltered path before the palms.
  mass(
    g,
    [
      [64.87, -27.39],
      [67.34, -29.37],
      [67.34, -5.24],
      [67.06, -2.13],
      [62.08, -2.13],
      [64.87, -10.1],
    ],
    0,
    0.032,
    stone,
  )
  mass(
    g,
    [
      [66, -2.01],
      [70.4, -2.01],
      [73.4, -0.27],
      [71.49, 1.12],
      [66, 2.33],
    ],
    0,
    0.037,
    stone,
  )
  for (let i = 0; i < 9; i++) {
    const wide = i >= 4
    box(g, joint, wide ? 62.7 : 64.05, 0.04, i * 2.63, wide ? 14.15 : 4.2, 0.009, 0.035)
  }
  // Northeast approach to the service apron. The exterior walk stops
  // at the south handoff. Only the floor inside the recess continues.
  mass(
    root,
    [
      [1447.43, 322.16],
      [1449.44, 320.14],
      [1466.3, 339.85],
      [1466.3, 346.5],
      [1461.5, 346.5],
      [1459.6, 344.5],
    ],
    0,
    0.034,
    stone,
  )
  box(g, 0xc4c5be, 95.125, 0.004, 24.05, 3.35, 0.064, 7.7)

  box(g, stone, 35.0, 0, 26.67, 69.82, 0.08, 6.63)
  for (let i = 1; i < 34; i++) box(g, joint, i * 2.04, 0.042, 26.85, 0.03, 0.01, 6.21)
  for (const u of entrances) box(g, 0xc9c7bd, u, 0.044, 26.95, 2.34, 0.012, 5.92)
  for (const u of entrances.slice(0, 2)) box(g, stone, u, 0.001, 31.94, 2.08, 0.072, 4.16)
  box(g, stone, 30.1, 0.001, 33.85, 40.28, 0.069, 1.58)
  // The diagonal strip from the CP grove meets the main pair of doors.
  mass(
    g,
    [
      [50, 29.53],
      [52.3, 29.53],
      [52.3, 33.5],
      [50, 35.38],
    ],
    0,
    0.038,
    stone,
  )
  mass(
    g,
    [
      [62, 29.52],
      [69.89, 29.52],
      [69.89, 35.23],
      [68.14, 38.67],
      [66.37, 39.22],
      [62, 34.55],
    ],
    0,
    0.036,
    stone,
  )
}

function canopy(g) {
  // The narrow roof garden is visible above the arcade fascia.
  box(g, 0xb1ae9b, 39.4, 9.99, 26.55, 60.36, 0.16, 4.81)
  box(g, pale, 39.4, 10.08, 29.08, 60.51, 0.32, 0.23)
  for (const [u, w] of [
    [13.5, 8.72],
    [31, 26.12],
    [51.7, 14.9],
  ]) {
    box(g, 0x5d7331, u, 10.12, 26.57, w, 0.15, 4.46)
    for (let i = 0; i < Math.floor(w * 1.31); i++) {
      const x = u - w / 2 + 0.46 + i * 0.76
      box(
        g,
        i % 3 === 0 ? 0x899d45 : 0x78923c,
        x,
        10.25,
        28.31,
        0.94,
        0.23 + 0.22 * Math.sin(i * 8.7),
        1 + 0.24 * Math.cos(i),
      )
    }
  }
}

export function approaches(root, g, plant) {
  pave(root, g)
  canopy(g)
  function grow(kind, u, v, h) {
    const x = origin[0] + (u - v) * Math.SQRT1_2,
      z = origin[1] + (u + v) * Math.SQRT1_2
    if (clearForProp(x, z, kind === 0 ? 2.6 : kind === 1 ? 4 : 1.15)) plant(kind, x, z, h)
  }
  // The rows flank opposite ends of the shaded court.
  for (const [u, v, h] of [
    [58.7, -11.6, 9.3],
    [58.84, -5.41, 9.94],
    [58.77, 0.87, 9.65],
    [58.91, 7.1, 9.2],
    [61, 34.7, 8.5],
    [60.9, 41.13, 9.94],
    [61.47, 47.6, 9.1],
  ])
    grow(0, u, v, h)

  function bed(u, v, w, d) {
    box(g, earth, u, 0.038, v, w, 0.073, d)
    const n = Math.ceil(w / 0.95)
    for (let i = 0; i < n; i++)
      grow(
        v > 30 && i % 8 === 2 ? 3 : 2,
        u + w * ((i + 0.5) / n - 0.5),
        v + 0.12 * Math.sin(i * 4.5),
        0.82 + 0.19 * Math.cos(i),
      )
  }
  for (const [u, w] of [
    [6.54, 5.63],
    [18.49, 12.38],
    [36.79, 17.32],
    [56.67, 6.71],
  ])
    bed(u, 30.65, w, 1.12)
  for (const u of [7.54, 18.7, 37.1, 55.31]) grow(1, u, 30.68, 3.05)
  bed(47.13, -1.12, 13.2, 1.71)
  for (const u of [42.19, 46.94, 52.05]) grow(2, u, -1.11, 1.97)
  bed(82.19, 14.38, 18.45, 1.47)
  for (const u of [75.1, 79.65, 84.25, 88.9]) grow(2, u, 14.34, 1.94)

  // Raised stone planter to one side of the shared sheltered walk.
  box(g, 0x70878a, 59.34, 0.34, 24.47, 5.34, 0.68, 1.62)
  box(g, 0x435335, 59.34, 0.72, 24.47, 5.12, 0.14, 1.42)
  for (let i = 0; i < 6; i++) grow(2, 57.24 + i * 0.85, 24.47, 1.84 + 0.24 * Math.sin(i))
  // Two small metal tables under the lecture overhang, inside the
  // column line and clear of both the west doors and the east grille.
  for (const [u, v] of [
    [29.9, 4.81],
    [32.55, 5.34],
  ]) {
    cyl(g, alloy, u, 0.4, v, 0.089, 0.76)
    cyl(g, silver, u, 0.81, v, 0.54, 0.066)
    for (const s of [-1, 1]) {
      const x = u + s * 0.77
      box(g, silver, x, 0.49, v, 0.44, 0.067, 0.46)
      for (const z of [-0.18, 0.18]) box(g, alloy, x, 0.25, v + z, 0.39, 0.41, 0.042)
      box(g, silver, x + s * 0.2, 0.73, v, 0.061, 0.45, 0.46)
    }
  }
  for (const [u, v] of [
    [14.08, 31.6],
    [45.68, 31.93],
    [72.74, 4.4],
    [36.13, -3.94],
  ]) {
    cyl(g, alloy, u, 1.64, v, 0.068, 3.28)
    cyl(g, pale, u, 3.31, v, 0.18, 0.27)
    cyl(g, silver, u, 3.48, v, 0.39, 0.081)
  }
}
