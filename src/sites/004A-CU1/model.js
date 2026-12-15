import { box, cyl, group, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { bank, hall, bay, yard, fanRows } from './plan.js'

const stone = 0xccc9ba,
  edge = 0xf0ebe0,
  steel = 0x718080,
  shadow = 0x293b40
const east = Math.PI / 2

function screen(g, x, y, w, h, bars) {
  box(g, shadow, x, y, 0.026, w, h, 0.07)
  for (let i = 0; i < bars; i++)
    box(g, steel, x, y + h * ((i + 0.5) / bars - 0.5), 0.102, w, (h * 0.43) / bars, 0.123).rotation.x = 0.19
  for (let i = -1; i <= 1; i++) box(g, edge, x + i * w * 0.5, y, 0.128, 0.134, h + 0.12, 0.185)
  for (const sign of [-1, 1]) box(g, stone, x, y + sign * h * 0.5, 0.1, w, 0.11, 0.21)
}

function coolingDeck(root) {
  mass(root, bank, 0, 7.86, stone)
  const west = face(root, 1024.25, 392.3, -east)
  box(west, 0x989988, 0, 0.5, 0.015, 54, 1, 0.095)
  box(west, edge, 0, 7.82, 0.056, 54, 0.22, 0.27)
  for (const z of fanRows) {
    const row = group(root, 1027.96, 7.86, z)
    box(row, steel, 0, 0.32, 0, 7.01, 0.65, 12.89)
    box(row, 0x424e4d, 0, 0.64, 0, 6.59, 0.11, 12.55)
    for (const s of [-1, 1]) {
      box(row, 0xb9c2be, s * 3.4, 0.71, 0, 0.26, 0.32, 12.86)
      box(row, 0xb9c2be, 0, 0.71, s * 6.26, 6.63, 0.32, 0.22)
    }
    for (const dz of [-3.8, 0, 3.8]) {
      cyl(row, 0xb0b9b3, 0, 0.82, dz, 1.87, 0.55)
      cyl(row, shadow, 0, 1.101, dz, 1.68, 0.055)
      for (let i = 0; i < 4; i++)
        box(row, steel, 0, 1.15, dz, 3.12, 0.07, 0.31).rotation.y = (i * Math.PI) / 4
      cyl(row, 0xaeb3a9, 0, 1.21, dz, 0.41, 0.21)
    }
    const run = z - 392.3
    screen(west, run, 4.66, 12.27, 4.9, 14)
    box(west, edge, run - 6.52, 4, 0.06, 0.43, 8, 0.22)
  }
  const end = face(root, 1029.4, 419.3, 0)
  screen(end, 0, 4.66, 8.62, 4.9, 14)
  for (const x of [1031.98, 1033.05]) box(root, 0xb0b9b3, x, 8.37, 392.3, 0.48, 0.47, 52.9)
}

function hallFront(root) {
  mass(root, hall, 0, 10.1, stone)
  mass(root, bay, 0, 5.61, stone)
  const g = face(root, 1049.86, 392.3, east)
  for (const z of [365.3, 381.84, 388.35, 419.3]) box(root, edge, 1042.2, 10.24, z, 15.54, 0.35, 0.26)
  for (const x of [1034.55, 1049.86]) box(root, edge, x, 10.26, 392.3, 0.2, 0.39, 54)
  box(g, 0xb1ad9f, 0, 0.29, 0.03, 54, 0.57, 0.13)
  for (const y of [3.76, 6.44, 9.65]) box(g, 0x8b8a7c, 0, y, 0.026, 54, 0.066, 0.07)
  for (let i = 0; i < 8; i++) {
    const x = 6.68 * (i - 3.5)
    screen(g, x, 7.96, 5.96, 2.28, 8)
    box(g, edge, x - 3.32, 4.96, 0.081, 0.28, 9.91, 0.22)
  }
  // The short service doors face the aisle. Keep the clear strip between
  // the face of the wall and the ends of the parked cars free of props.
  for (const x of [-23.18, 5.84, 23.6]) {
    box(g, shadow, x, 1.37, 0.091, 2.47, 2.76, 0.12)
    for (const s of [-1, 1]) {
      box(g, 0x587372, x + s * 0.57, 1.34, 0.154, 1.12, 2.58, 0.053)
      box(g, edge, x + s * 0.11, 1.23, 0.216, 0.04, 0.47, 0.055)
    }
    box(g, edge, x, 2.91, 0.42, 3.07, 0.17, 0.93)
  }
  const door = face(root, 1056.08, 379.06, east)
  box(door, shadow, 0, 2.17, 0.03, 5.19, 4.31, 0.09)
  box(door, 0x81918c, 0, 2.07, 0.08, 4.91, 4.15, 0.07)
  for (let i = 1; i <= 16; i++) box(door, 0xa1afa7, 0, i * 0.24, 0.126, 4.9, 0.042, 0.051)
  box(door, edge, 0, 4.36, 0.55, 6.54, 0.24, 1.3)
  box(door, edge, 0, 5.58, -3, 9.62, 0.32, 6.36)
  label(door, 'CENTRAL UTILITIES ONE', 0, 4.99, 0.061, 5.2, 0.58, 0)
  for (const side of [-1, 1]) {
    cyl(door, 0xe8ac2b, 3.02 * side, 0.51, 0.68, 0.115, 1.02)
    cyl(door, shadow, 3.02 * side, 0.81, 0.68, 0.12, 0.093)
  }
}

function southYard(root) {
  mass(root, yard, 0, 2.87, 0xb6b4a7)
  box(root, edge, 1040.49, 2.92, 431.4, 12.15, 0.23, 24.42)
  const end = face(root, 1040.49, 443.5, 0)
  screen(end, 0, 1.46, 8.43, 2.67, 13)
  for (const s of [-1, 1]) box(end, edge, s * 4.59, 1.52, 0.117, 0.57, 3.04, 0.35)
  for (let i = 0; i < 6; i++) {
    box(root, steel, 1035.18 + i * 2.11, 3.54, 425.86, 0.123, 1.19, 12.91)
    box(root, 0x9a9a8f, 1046.48, 1.46, 421.33 + i * 4.05, 0.084, 2.9, 0.063)
  }
  for (let i = 0; i <= 8; i++) box(root, 0x8a9995, 1040.46, 4.21, 419.54 + i * 1.55, 10.81, 0.16, 0.25)
}

export function centralUtilities(root, plant) {
  coolingDeck(root)
  hallFront(root)
  southYard(root)
  for (const [x, z, h] of [
    [1028.3, 426, 10.8],
    [1030, 438, 9.3],
    [1040, 448, 8.5],
    [1036, 361, 11],
    [1023.4, 360, 12],
    [1051, 361.8, 10.2],
  ])
    plant(1, x, z, h)
  for (let i = 0; i < 13; i++) plant(2, 1032.8, 421 + i * 1.8, 1.4 + 0.22 * Math.sin(i))
}
