import { box, cyl, mesh, labelPanel } from '../../art.js'
import { east, north, lake, gate, rear, fountain } from './plan.js'

const paving = 0xe0d5c3,
  shaded = 0xbdb5a7,
  band = 0xcbbba4
const bark = 0x594637,
  rim = 0xf1dfbf,
  graphite = 0x51565b
const green = 0x709345,
  pink = 0xc69e87,
  blue = 0x888f90

// Horizontal paving uses the same instanced quad as the inset panels.
// Keep all layers below tree contact shadows and outside the walking index.
function ground(p, paint, x, z, w, d, y = 0.026) {
  mesh(p, labelPanel, paint, x, y, z, w, d).rotation.x = -Math.PI / 2
}

function light(p, x, z) {
  cyl(p, graphite, x, 2.07, z, 0.072, 4.14)
  cyl(p, 0xf4edd3, x, 4.13, z, 0.21, 0.28)
  cyl(p, graphite, x, 4.34, z, 0.49, 0.15)
}

function seat(p, x, z) {
  box(p, 0x958579, x, 0.23, z, 1.76, 0.46, 0.49)
  box(p, rim, x, 0.49, z, 2.45, 0.12, 0.68)
}

// The open strip between the two rows of small squares stays on the
// east entrance axis. The long lawn and palm bed run along the gallery.
function northCourt(p, plant) {
  ground(p, paving, 770.62, 512.57, 42.25, 26.85)
  ground(p, shaded, 767.39, 527.7, 35.8, 3.4)
  for (const side of [-1, 1]) {
    for (const [i, x] of [757.1, 760.54, 763.98, 767.42, 777.47, 780.91, 784.35].entries()) {
      ground(p, (i + side) % 2 ? 0x799b46 : green, x, east + side * 1.94, 2.92, 2.94, 0.052)
    }
  }
  for (const x of [757.1, 767.42, 780.91]) light(p, x, 504.46)
  ground(p, green, 770.7, 514.84, 29.9, 8.87, 0.048)
  ground(p, 0x526d36, 769.05, 520.61, 26.5, 3.35, 0.05)
  for (let i = 0; i < 4; i++) plant(0, 762 + 6.16 * i, 519.84, 7.8 + 0.47 * (i % 2))
  for (let i = 0; i < 17; i++) plant(2, 756.9 + i * 1.51, 520.94, 1.36 + 0.2 * Math.cos(i))
  for (const x of [759.2, 767.25, 775.1]) seat(p, x, 522.87)
  for (const z of [500.72, 524.67]) ground(p, band, 767.35, z, 35.65, 0.17, 0.054)
  // The end projection extends over a covered patch at the southeast corner.
  ground(p, shaded, 788.5, 522.98, 6.5, 6.1, 0.062)
}

function waterCourt(p, plant) {
  const [x, z] = fountain
  ground(p, paving, 763.9, 553.15, 28.8, 31.4)
  ground(p, shaded, 780.825, 553.15, 5.05, 31.4)
  // Alternating stone beds, with clear axial and outside walks.
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const u = x + a * 5.93,
        v = z + b * 5.93
      ground(p, a * b > 0 ? blue : pink, u, v, 8.39, 8.39, 0.048)
      for (const [dx, dz] of [
        [8.68, 3.24],
        [8.68, 8.35],
        [3.17, 8.35],
      ]) {
        plant(0, x + a * dx, z + b * dz, 9.38 + 0.55 * b + 0.11 * dx)
      }
      for (let i = 0; i < 46; i++) {
        const dx = 3.91 * Math.sin(i * 4.76),
          dz = 3.78 * Math.sin(i * 1.2)
        ground(p, i % 2 ? 0xb2a48d : 0xc3b5a4, u + dx, v + dz, 0.075 + (0.14 * (i % 5)) / 4, 0.095, 0.054)
      }
    }
  for (const side of [-1, 1]) {
    light(p, x + side * 10.86, z - side * 5.43)
    seat(p, 752.18, z + side * 8.44)
    // Fixed tables with blue tops in the shade of the perimeter walls.
    const a = x + side * 5.15
    box(p, 0xc98d35, a, 0.46, 567.42, 1.49, 0.83, 0.22)
    box(p, 0x155580, a, 0.91, 567.42, 2.06, 0.11, 0.86)
    for (const t of [-1, 1]) {
      box(p, 0xd9a13d, a, 0.45, 567.42 + t * 0.71, 2.06, 0.11, 0.29)
      box(p, 0x936834, a, 0.22, 567.42 + t * 0.71, 1.3, 0.44, 0.14)
    }
  }
  // Flush apron below the collision threshold. Only the raised rim blocks a walk.
  cyl(p, band, x, 0.064, z, 3.53, 0.062)
  cyl(p, rim, x, 0.33, z, 1.91, 0.57)
  cyl(p, 0x699493, x, 0.62, z, 1.69, 0.035)
  for (const [dx, dz, h] of [
    [-0.67, -0.49, 1.85],
    [0.73, -0.2, 2.56],
    [-0.22, 0.77, 2.12],
  ]) {
    box(p, 0x43392e, x + dx, h + 0.65, z + dz, 0.72, 0.104, 0.72).rotation.y = 0.38
    // Corbelled bronze uprights rise to three distinct heights.
    for (let i = 0; i < 5; i++) {
      const w = 0.33 + i * 0.074
      box(p, i % 2 ? 0x806141 : bark, x + dx, 0.636 + (h * (i + 0.5)) / 5, z + dz, w, h / 5, w).rotation.y =
        0.38
    }
  }
}

function approaches(p, plant) {
  // Meet the shared avenue and sidewalk at x827, staying inside the site.
  ground(p, shaded, 822.1, 506.63, 9.8, 14.96)
  ground(p, paving, 822.1, east, 9.8, 4.2, 0.048)
  for (const s of [-1, 1]) ground(p, band, 822.1, east + 2.18 * s, 9.8, 0.16, 0.053)
  ground(p, paving, 824.35, 516.02, 5.3, 3.83)
  for (const x of [819.53, 822.1, 824.67]) ground(p, 0xb4a68e, x, east, 0.046, 4.2, 0.056)
  ground(p, shaded, 804.48, east, 25.45, 4.1, 0.045)
  ground(p, shaded, north, 488.66, 3.84, 31.32)
  ground(p, shaded, 743.63, lake, 11.75, 3.3, 0.04)
  ground(p, shaded, gate, 533.43, 3.1, 8.05, 0.044)
  ground(p, paving, 734.37, lake, 6.76, 3.36)
  ground(p, paving, north, 471, 5.44, 4, 0.046)
  ground(p, paving, 774, 470.96, 37.5, 2.17)
  ground(p, band, 747.62, 471.88, 9.6, 2.24)
  ground(p, paving, rear, 582.63, 2.24, 4.74)
  ground(p, shaded, rear, 581.45, 5.5, 2.4, 0.045)
  // The lake, outer walk and through paths are shared. Frame the west
  // threshold with a break in the palms and keep the garage approach open.
  for (const [i, z] of [495.6, 507, 520.4, 533.6, 547.1, 560.75, 573.8].entries()) {
    plant(0, 733.32, z, 9.47 + 0.6 * (i % 3))
    for (const s of [-1, 1]) plant(2, 732.38, z + 0.71 * s, 1.12)
  }
  for (let i = 0; i < 4; i++) plant(0, 768.5 + 6.51 * i, 469.36, 8.25 + 0.52 * (i % 2))
  for (let i = 0; i < 8; i++) plant(0, 748.55 + 5.64 * i, 584.16, 8.51 + 0.65 * (i % 2))
  for (let i = 0; i < 13; i++) plant(2, 818.84, 519 + i * 1.54, 1.38)
}

export function grounds(root, plant) {
  approaches(root, plant)
  northCourt(root, plant)
  waterCourt(root, plant)
}
