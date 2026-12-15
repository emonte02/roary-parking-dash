import { box, cyl } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { arcadePitch, sitePoint } from './plan.js'

const slab = 0xddd4c7
const half = Math.PI / 2
function path(p, x, z, u, v, color = slab) {
  mass(p, rect(x, z, u, v), -0.042, 0.022, color)
}

function court(p, plant) {
  // The square paving grid runs straight through the shaded gallery.
  path(p, 8.32, 28.8, 25.8, 65.4, 0xcdbfae)
  for (let i = 0; i <= 10; i++) box(p, 0x997d70, 17, 0.026, 28.7 + i * 2.86, 17.1, 0.012, 0.26)
  for (let i = 0; i <= 5; i++) box(p, 0x977763, 10.1 + i * 2.64, 0.031, 43, 0.28, 0.012, 28.9)
  for (const [x, z, r, h] of [
    [19.95, 50.45, 2.26, 7.75],
    [16.5, 40.15, 1.25, 6.7],
  ]) {
    cyl(p, 0xb59e83, x, 0.23, z, r, 0.46)
    cyl(p, 0xefd8b9, x, 0.455, z, r + 0.11, 0.12)
    cyl(p, 0x70513c, x, 0.53, z, r - 0.23, 0.05)
    plant(0, ...sitePoint([x, z]), h)
    for (let i = 0; i < 9; i++) {
      const a = (i * 2 * Math.PI) / 9
      plant(2, ...sitePoint([x + (r - 0.55) * Math.sin(a), z + (r - 0.55) * Math.cos(a)]), 0.79, 0.53)
    }
  }
  // Small circular tables and pale parasols stay outside the cross aisles.
  for (const [x, z] of [
    [20, 34],
    [11.93, 38.4],
    [20.65, 43.9],
    [11.98, 47.1],
  ]) {
    cyl(p, 0x4c5354, x, 1.29, z, 0.065, 2.58)
    cyl(p, 0x83908c, x, 0.79, z, 0.67, 0.086)
    cyl(p, 0xd9e2df, x, 2.47, z, 1.12, 0.105)
    for (const side of [-1, 1]) box(p, 0x948c7e, x, 0.28, z + side * 0.97, 1.18, 0.48, 0.36)
  }
}

// Curved yellow seats, tile inlays and colored tables beside the west path.
function mosaic(p) {
  path(p, -4.4, 29.8, -0.55, 39.7, 0x66534c)
  for (let i = 0; i < 13; i++) {
    box(p, 0xf6efe3, -3.98, 0.034, 30.21 + 0.75 * i, 0.52, 0.02, 0.35).rotation.y = 0.6 * i
  }
  for (const [x, z, dir, c] of [
    [-2.76, 31.45, 1, 0xb64435],
    [-2.13, 34.57, -1, 0x24848e],
    [-2.76, 37.69, 1, 0xc45139],
  ]) {
    cyl(p, c, x, 0.4, z, 0.22, 0.76)
    cyl(p, c, x, 0.815, z, 0.61, 0.11)
    for (let i = -3; i <= 3; i++) {
      const a = dir * half + i * 0.45
      const seat = face(p, x + 1.25 * Math.sin(a), z + 1.25 * Math.cos(a), a)
      box(seat, i % 2 ? 0xeb9a11 : 0xf6b91d, 0, 0.26, 0, 0.59, 0.5, 0.57)
      box(seat, 0xffd84a, 0, 0.5, 0, 0.57, 0.065, 0.59)
    }
  }
}

function planting(plant) {
  const tree = (kind, x, z, h) => plant(kind, ...sitePoint([x, z]), h)
  for (let i = 0; i < 9; i++) tree(0, 44.55, 17.75 + 6.85 * i, 9.9 + 0.73 * Math.sin(i))
  for (let i = 0; i < 13; i++) tree(0, 35.9, 19.5 + 3.41 * i, 2.85 + 0.35 * Math.cos(i))
  for (const [x, z, h] of [
    [39, 23, 6.6],
    [38.55, 35, 6.9],
    [39.4, 46.6, 7.3],
    [38.8, 58.8, 6.85],
    [29.25, 70.1, 6.4],
    [2.6, 69.45, 7.6],
    [-7, 62, 8.4],
    [-11, 48, 7.8],
    [-9, 2.4, 7.2],
    [5, -3.5, 5.6],
    [40, 4.4, 5.9],
  ])
    tree(1, x, z, h)
  for (const [x, z] of [
    [-14, 21],
    [-12.6, 32.2],
    [-12, 40.1],
    [-7, 40.9],
    [-15, 52.6],
    [-9, 70],
  ])
    tree(0, x, z, 8.75)
  for (let i = 0; i < 14; i++) tree(2, -0.55, 40.3 + 1.6 * i, 0.81 + 0.1 * Math.sin(i))
}

export function grounds(p, plant) {
  // Meet the west aisle at x850 and the north and east campus sidewalks.
  path(p, -19, 26.02, 0, 28.68)
  path(p, 0, 25.9, 25.8, 28.8, 0xc1ad95)
  path(p, 14.7, -7.4, 17.9, 0)
  path(p, -18.5, 10.7, -6, 13.05)
  path(p, -6, 5, -1.05, 17.45)
  for (const z of [5, 17.45]) box(p, 0xe4cfac, -3.5, 1.22, z, 5, 2.44, 0.25)
  box(p, 0xe4cfac, -5.94, 1.22, 8, 0.25, 2.44, 6)
  path(p, 31, 12.1, 33.73, 65.4, 0xbda891)
  path(p, 33.73, 10.15, 49.7, 13.2)
  path(p, 31.4, 10.15, 33.73, 12.1)
  path(p, 7.1, 65.4, 26.2, 76)
  path(p, 31, 65.4, 34.1, 76.2)
  path(p, 26.2, 73.65, 31, 76.2)
  for (let i = 0; i < 18; i++) {
    const z = 14.4 + arcadePitch * (i + 0.5)
    box(p, 0xd8caba, 32.68, 0.025, z, 2.04, 0.01, 2.18)
  }
  for (let i = 1; i < 8; i++) box(p, 0x9a9386, -2.36 * i, 0.023, 27.35, 0.024, 0.012, 2.66)
  court(p, plant)
  mosaic(p)
  planting(plant)
}
