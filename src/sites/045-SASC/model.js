import { courts } from './courts.js'
import { terrace } from './terrace.js'
import { box, group } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { elevations, wall, portal, sand, shell, cap } from './elevations.js'
import { hall, school, origin, yaw } from './plan.js'

const tall = 18.55,
  low = 13.7,
  bottom = 4.2
const upper = [
  [-33, -15.46],
  [-44.4, -15.46],
  [-44.4, -13.5],
  [-52.56, -13.5],
  [-52.56, 3.98],
  [-59.5, 30.5],
  [-57.35, 62.85],
  [-48.75, 62.25],
  [-48.26, 70.25],
  [-37.2, 69.48],
  [-39.76, 33.4],
  [-33, 9],
]
const auditorium = [
  [-22.95, 2.35],
  [-22.95, 45],
  [1.12, 45],
  [-0.08, 32],
  [-0.08, 2.35],
]
function building(p) {
  mass(p, school, 0, bottom, shell)
  mass(p, hall, 0, bottom, sand)
  mass(p, upper, bottom, tall, sand)
  mass(p, auditorium, bottom, low, sand)
  for (const [ring, height] of [
    [upper, tall],
    [auditorium, low],
  ])
    mass(p, ring, height, height + 0.082, cap)
  // Low paired vents on the hall, a scattered run of exhausts on the school.
  for (const [u, v] of [
    [-16, 25],
    [-6, 28],
    [-10, 28],
    [-46, 13],
    [-44, 28],
    [-46, 31],
    [-48, 52],
    [-47, 57],
  ]) {
    const y = u < -23 ? tall : low
    box(p, 0xb6b6a9, u, y + 0.32, v, 1.28, 0.5, 1.74)
    box(p, 0x687576, u, y + 0.6, v, 1.11, 0.09, 1.55)
  }
  for (const j of [5, 7])
    portal(wall(p, upper[j + 1], upper[j + 2]), j === 5 ? 8.62 : 11.09, bottom, tall - bottom, 2.65)
  for (const j of [0, 2])
    portal(wall(p, upper[j], upper[j + 1]), j === 0 ? 11.4 : 8.16, bottom, tall - bottom, 2.65)
  portal(face(p, -11.44, 2.35, Math.PI), 22.94, 0, low, 2.35)
  portal(face(p, -10.7, 45), 24.5, 0, low, 4.8, true)
  elevations(p, upper, school)
  terrace(p)
  for (const [u, v] of [
    [-48.8, -12],
    [-37, -12],
    [-48.8, -6.8],
    [-37, -6.8],
    [-43.4, 65.1],
    [-39.5, 65.1],
    [-36.4, 25],
    [-24.8, 18],
    [-24.8, 26],
    [-24.8, 35],
  ]) {
    box(p, shell, u, bottom / 2, v, 0.72, bottom, 0.72)
  }
}

export function studentSuccess(root, plant, wings, mainFaces) {
  const p = group(root, origin[0], 0, origin[1])
  p.rotation.y = yaw
  building(p)
  courts(root, p, plant)
}

// The original landmark hook still runs later in campus assembly.
export function welcomeCourt() {}
