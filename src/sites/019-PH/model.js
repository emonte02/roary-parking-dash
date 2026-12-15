import { elevations, panels } from './elevations.js'
import { box } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import { walls, arc, around, lobby, north, court, pitch, piers, south, supports } from './plan.js'

const half = Math.PI / 2
const cream = 0xf3edda,
  sand = 0xe5c993,
  stone = 0xe4d8c0,
  trim = 0xf8f5e6,
  aluminium = 0x969696,
  charcoal = 0x32363a
const roof = 15.33,
  deck = 4.18

function slab(root, ring, low, high) {
  mass(root, ring, low, high - 0.14, cream)
  mass(root, ring, high - 0.14, high, aluminium)
}

function shell(root) {
  for (const ring of walls) {
    const shaded = ring === north || ring === court
    mass(root, ring, -0.05, deck, shaded ? 0xd4c9b5 : ring === south ? stone : cream)
  }
  for (const ring of piers) mass(root, ring, 0, deck, sand)
  for (const { x, z, angle } of supports) box(root, sand, x, 2.94, z, 0.72, 5.88, 0.72).rotation.y = angle
  // The court wing is carried across the passage. End returns stand
  // either side of the depressed circular roof, clear of its centre.
  slab(root, rect(881.6, 756.5, 897.95, 854.7), deck, roof)
  slab(root, south, deck, roof)
  slab(root, rect(881.6, 854.7, 890.85, 865.7), deck, roof)
  slab(root, rect(897.7, 872.55, 908.6, 882), deck, roof)
  slab(root, rect(888.5, 800.65, 895.65, 810.45), roof, 16.73)
}

function rotunda(root, sheet) {
  const ring = [
    ...arc(11.63, -half, half, 18),
    [897.7, 867.6],
    [904.1, 867.6],
    ...arc(6.4, half, half, 12),
    [897.7, 865.7],
  ]
  sheet.solid(lobby, 0, 5.85, 0x30373b)
  sheet.solid(ring, 5.85, 13.46, cream)
  const crown = [...arc(11.63, -half, half, 18), ...arc(6.6, 0, -half, 12)]
  sheet.solid(crown, 13.46, roof, sand)
  sheet.solid(arc(6.6, -half, 2 * Math.PI, 32).slice(0, -1), 13.46, 13.48, 0x878381)
  // Parapet on the courtyard side of the well.
  sheet.solid([...arc(6.45, half, half, 12), ...arc(6.21, Math.PI, -half, 12)], 13.46, 14.6, sand)
  // The two short shoulders return to the round courtyard elevation.
  mass(root, rect(890.85, 854.7, 897.7, 865.7), deck, 13.46, cream)
  mass(root, rect(897.7, 867.6, 908.6, 872.55), deck, 13.46, cream)
  sheet.solid(
    [[890.85, 865.7], [890.85, 854.7], [897.7, 854.7], ...arc(6.6, Math.PI, half, 10)],
    13.46,
    roof,
    cream,
  )
  sheet.solid(
    [[897.7, 872.55], [908.6, 872.55], [908.6, 867.6], ...arc(6.6, 1.278, -1.278, 10)],
    13.46,
    roof,
    cream,
  )
}

function door(root, x, z, yaw) {
  const g = face(root, x, z, yaw)
  box(g, glazing, 0, 1.46, 0.045, 2.22, 2.85, 0.08)
  for (const u of [-1.12, 0, 1.12]) box(g, charcoal, u, 1.46, 0.1, 0.085, 2.9, 0.11)
  for (const y of [0.21, 2.28, 2.88]) box(g, charcoal, 0, y, 0.1, 2.29, 0.105, 0.11)
  for (const u of [-0.15, 0.15]) box(g, trim, u, 1.1, 0.19, 0.042, 0.61, 0.07)
}

function grade(root) {
  function pave(x, z, u, v, top = 0.038, color = 0xe1d8c4) {
    box(root, color, (x + u) / 2, top - 0.055, (z + v) / 2, u - x, 0.11, v - z)
  }
  pave(879, 809.6, 901, 812.8, 0.048)
  pave(881.55, 807.48, 897.98, 819, 0.041, 0xcac2b3)
  for (const x of [881.55, 895.75]) {
    pave(x, 756.4, x + 2.25, 807.48)
    pave(x, 819, x + 2.25, 854.8)
  }
  pave(881.55, 754, 888.5, 756.5)
  // Flush joins with the two short walks from the sand court. Align
  // the edge with the first bay rather than the middle of its pier.
  pave(897.96, 766.5, 899.42, 768.49, 0.044)
  pave(897.96, 773.63, 899.42, 775.64, 0.044)
  pave(895.8, 833, 901, 836.2, 0.044)
  pave(881.5, 865.7, 897.7, 877)
  pave(897.7, 857.8, 904.25, 867.65, 0.032)
  pave(897.68, 881.15, 908.6, 884)
  pave(900.8, 858.2, 904.5, 860.8)
  pave(952.9, 869, 957.74, 881.2)
  // Recessed canopy lights and expansion strips lead through to both exits.
  for (const x of [883, 887.5, 892, 896.5]) {
    box(root, 0xada190, x, 0.053, 811.2, 0.033, 0.012, 3.2)
    for (const z of [809, 814.25]) {
      box(root, 0x7c705d, x, 4.13, z, 1.28, 0.075, 0.42)
      box(root, 0xfff4d2, x, 4.08, z, 1.13, 0.04, 0.27)
    }
  }
  for (const z of [807.75, 818.7]) box(root, 0xbdb19b, 889.75, 3.98, z, 16.3, 0.42, 0.42)
  door(root, 952.9, 870.3, half)
  door(root, 888, 807.5, 0)
  door(root, 895.8, 834.6, half)
  door(root, 899, 882, 0)
  door(root, 886.45, 756.5, Math.PI)
  const [u, v] = around(6.35, 1.5 * half)
  door(root, u, v, 1.5 * half)
}

export function pantherHall(root, plant) {
  shell(root)
  const sheet = panels(root)
  rotunda(root, sheet)
  grade(root)
  elevations(root, sheet)
  sheet.install()
  roofDetails(root)
  gardens(root, plant)
}

function roofDetails(root) {
  // Narrow flashing and low roof cowls visible from above.
  for (const x of [881.61, 897.94]) box(root, trim, x, 15.36, 805.6, 0.24, 0.18, 98.2)
  for (const z of [865.7, 882]) box(root, trim, 930.75, 15.36, z, 44.3, 0.18, 0.24)
  for (let i = 0; i < 5; i++) {
    const offset = i * pitch * 2
    for (const [x, z] of [
      [887.8, 760.85 + offset],
      [891.7, 815 + offset],
      [913 + offset, 875.5],
    ]) {
      box(root, 0x676767, x, 15.49, z, 0.8, 0.31, 0.58)
      box(root, 0xc1bdb4, x, 15.67, z, 0.95, 0.09, 0.73)
    }
  }
}

function gardens(root, plant) {
  // Keep the ground-floor name visible between the royal palms.
  for (const z of [818.4, 825.6, 831.1, 840.8, 848.8]) plant(0, 899.6, z, 9.4 + 0.55 * Math.sin(z))
  for (const [x, z] of [
    [886.55, 872.4],
    [894.1, 877.25],
    [900, 856.6],
    [905.3, 865.5],
  ]) {
    box(root, 0x625337, x, 0.025, z, 2.83, 0.085, 1.04)
    plant(0, x, z, 4.5)
    for (let i = -1; i <= 1; i++) plant(2, x + 0.92 * i, z + 0.22 * Math.cos(i), 1.32)
  }
  // Border the rounded bay, with a break on axis to approach the glazing.
  for (let i = 0; i < 5; i++) plant(2, 892.95 + i * 0.96, 877.96 + 0.19 * i, 1.15 + 0.13 * Math.sin(i))
  for (let x = 909.6; x < 952; x += 2) plant(2, x, 864.95, 0.77 + 0.09 * Math.sin(x))
}
