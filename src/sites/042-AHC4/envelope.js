import { box } from '../../art.js'
import { face, windowGrid } from '../../core-art.js'
import { pale, pearl, silver, slate, alloy, half } from '../../health-art.js'
import { glazing } from '../../materials.js'
import { precast } from './precast.js'

const steel = 0x9fa9b0
const graphite = 0x293644
// Retain the campus sky reflections, shade variation and antialiased frames.
const blueGlass = glazing.clone()
blueGlass.onBeforeCompile = glazing.onBeforeCompile
blueGlass.color.setHex(0x244e8e)

// The tall plant enclosure occupies just the north part of the roof.
// A continuous shallow shelf caps the sunshades on the campus side.
function roof(root) {
  box(root, pale, 1334.45, 22.71, 252, 99.78, 0.46, 26.45)
  box(root, 0xdedcd0, 1334.45, 22.96, 260.99, 99.24, 0.06, 7.36)
  box(root, pale, 1335.52, 24.66, 248, 102.04, 3.48, 18.08)
  box(root, 0xd4d8d8, 1335.52, 29.21, 248, 102.04, 5.66, 18.08)
  box(root, 0xe8e7df, 1335.52, 32.06, 248, 101.68, 0.09, 17.8)
  for (const z of [238.85, 257.18]) {
    box(root, steel, 1335.52, 32.64, z, 102.2, 1.3, 0.31)
    box(root, steel, 1335.52, 26.08, z, 102.18, 0.55, 0.35)
  }
  for (const x of [1284.63, 1386.38]) box(root, steel, x, 32.65, 248, 0.32, 1.28, 18.5)
  for (const x of [1302, 1321, 1349, 1367]) {
    box(root, steel, x, 32.46, 255.2, 7.7, 0.78, 3.8)
    box(root, 0xedece5, x, 32.87, 255.2, 7.9, 0.11, 3.96)
  }
  for (const x of [1293, 1295]) box(root, steel, x, 32.86, 252.2, 0.44, 1.53, 0.52)
  const north = face(root, 1337.43, 238.74, Math.PI)
  windowGrid(north, 0, 27.09, 0, 97.72, 1.96, 30, 1, steel, 0.13)
  for (let i = 0; i < 7; i++) box(north, 0xb6bfc1, 0, 28.32 + i * 0.57, -0.17, 97.8, 0.038, 0.15)
  box(north, pearl, -1.1, 24.44, -0.03, 93.7, 2.94, 0.54)
}

// Three uninterrupted bands of blue curtain wall. The silver structure
// reads through the glass behind dark mullions at every fourth module.
function curtain(root) {
  const g = face(root, 1353.22, 238.75, Math.PI)
  const width = 61
  const rise = 5.85
  for (let i = 0; i < 3; i++) {
    const base = 5.12 + rise * i
    box(g, blueGlass, 0, base + rise / 2, 0.08, width, rise, 0.19)
    box(g, 0x183969, 0, base + 0.59, 0.2, width, 1.13, 0.11)
    for (const v of [0.1, 1.19, 2.55, 3.95, 5.31])
      box(g, graphite, 0, base + v, 0.32, width + 0.12, 0.073, 0.18)
    for (let j = 2; j < 38; j += 5)
      box(g, 0x6e8699, width * (j / 38 - 0.5), base + 3.43, 0.2, 0.35, 4.42, 0.07)
  }
  for (let j = 0; j <= 38; j++) box(g, 0x203046, width * (j / 38 - 0.5), 13.98, 0.31, 0.086, 17.73, 0.17)
  box(g, slate, 0, 5.03, 0.15, width + 0.13, 0.26, 0.54)
  box(g, pearl, 0, 23.15, 0.12, width + 0.22, 0.57, 0.47)
}

function ends(root) {
  // Panelled west wall wraps over the northwest corner above the drive.
  const west = face(root, 1284.52, 248, -half)
  box(west, 0xd2d4d3, 0, 16.6, 0.06, 18.52, 33.2, 0.21)
  for (let i = 1; i < 8; i++) box(west, silver, -9.23 + i * 2.31, 16.61, 0.18, 0.046, 33.2, 0.08)
  for (let i = 1; i < 23; i++) {
    const y = i * 1.45
    box(west, 0xa9afb0, 0, y, 0.19, 18.5, 0.042, 0.08)
    if (i % 4 === 0) box(west, steel, 0, y - 0.19, 0.2, 18.5, 0.056, 0.085)
  }
  const north = face(root, 1286.52, 238.86, Math.PI)
  box(north, 0xd2d4d3, 0, 16.58, 0.1, 4.12, 33.14, 0.42)
  box(north, pearl, -2.96, 15.34, 0.05, 1.89, 20.87, 0.49)
  box(north, pearl, -3.88, 13.79, 0.1, 3.46, 17.72, 0.28)
  // Recessed eastern core and open-sided projecting landings.
  box(root, pale, 1385.07, 13.86, 252.25, 2.88, 17.48, 9.52)
  box(root, pale, 1383.79, 13.86, 260.94, 0.49, 17.48, 7.94)
  windowGrid(face(root, 1386.5, 252.25, half), 0, 13.88, 0.01, 4.8, 17.25, 3, 9, silver, 0.09)
  box(root, pale, 1386.16, 11.9, 240.01, 0.55, 23.8, 0.71)
  for (let i = 0; i < 4; i++) {
    const y = 5.2 + i * 5.85
    box(root, pale, 1385.1, y, 247.93, 3.04, 0.42, 17.67)
    for (const z of [239.35, 247.22]) {
      box(root, pearl, 1385.12, y + 0.69, z, 2.96, 1.11, 0.21)
      box(root, steel, 1385.12, y + 1.34, z, 2.96, 0.08, 0.13)
    }
    if (i < 3) {
      box(root, glazing, 1383.74, y + 2.85, 243.44, 0.13, 5.42, 7.99)
      box(root, pearl, 1386.48, y + 0.78, 243.34, 0.14, 1.2, 8.1)
    }
  }
}

export function envelope(root) {
  box(root, slate, 1298.36, 13.8, 251.9, 27, 17.58, 25.45)
  box(root, slate, 1353.2, 13.8, 251.83, 60.98, 17.58, 25.59)
  box(root, pale, 1353.2, 5.15, 251.9, 60.98, 0.39, 25.61)
  box(root, pearl, 1317.28, 21.31, 241.85, 11.16, 2.76, 6.45)
  box(root, pearl, 1317.28, 5.18, 239.39, 11.05, 0.52, 0.77)
  box(root, pearl, 1317.28, 5.14, 264.58, 11.23, 0.42, 1.02)
  box(root, slate, 1317.28, 13.85, 264.39, 11.13, 17.42, 0.25)
  // The stair court is open to the street. Close the rear volume above
  // the bridge and wrap the glass around the sides of the reveal.
  box(root, pale, 1317.3, 15.93, 258.93, 10.88, 13.1, 10.74)
  box(root, pale, 1320.57, 7.16, 259.02, 4.36, 4.06, 10.73)
  box(root, pale, 1317.36, 5.16, 259.02, 10.79, 0.34, 10.85)
  for (const side of [-1, 1]) {
    const wall = face(root, 1317.28 + side * 5.37, 246.22, -side * half)
    windowGrid(wall, 0, 13.79, 0.01, 14.35, 17.36, 8, 9, alloy, 0.09)
    for (const y of [5.22, 11.09, 16.93]) box(wall, silver, 0, y, 0.25, 14.4, 0.4, 0.43)
  }
  roof(root)
  curtain(root)
  ends(root)
  precast(root)
}
