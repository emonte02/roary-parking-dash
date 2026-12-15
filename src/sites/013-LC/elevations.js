import { Group, LOD } from 'three'
import { batch, box, label } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { arcade, bay, pierWidth } from './plan.js'

const ivory = 0xf3f4f2,
  limestone = 0xc9c7bb,
  reveal = 0xa39f93,
  web = 0x263748,
  sash = 0x223039,
  metal = 0x9ba6a8,
  half = Math.PI / 2

// +Z is outwards on each elevation. Stop at the face of the closed
// doors, leaving the approach pavement and the arcade itself continuous.
function door(p, trim, x, z, yaw, pair = false) {
  const opening = face(p, x, z, yaw)
  const detail = face(trim, x, z, yaw)
  const w = pair ? 1.86 : 0.96
  box(opening, glazing, 0, 1.34, 0.04, w, 2.68, 0.12)
  for (const side of [-1, 1]) {
    box(detail, sash, (side * w) / 2, 1.34, 0.13, 0.078, 2.68, 0.105)
    if (pair || side === 1) {
      const center = pair ? (side * w) / 4 : 0
      box(detail, metal, center, 1.01, 0.18, 0.68, 0.052, 0.072)
    }
  }
  if (pair) box(detail, sash, 0, 1.13, 0.13, 0.09, 2.26, 0.1)
  for (const y of [0.1, 2.24, 2.65]) box(detail, sash, 0, y, 0.13, w, 0.087, 0.096)
}

function lantern(p, trim) {
  // Four lights around each corner of the stair, a dark vent at the
  // head and a continuous masonry sill below the bottom flight.
  for (const [x, z, yaw, width] of [
    [858.35, 537.18, Math.PI, 3.48],
    [860.65, 539.36, half, 3.3],
  ]) {
    const g = face(p, x, z, yaw)
    const h = face(trim, x, z, yaw)
    box(g, glazing, 0, 6.12, 0.032, width, 9.92, 0.11)
    box(g, sash, 0, 11.44, 0.044, width, 0.76, 0.09)
    box(g, limestone, 0, 0.56, 0.046, width + 0.12, 1.12, 0.12)
    box(h, ivory, 0, 1.15, 0.09, width + 0.24, 0.086, 0.25)
    for (let i = -2; i <= 2; i++) box(h, sash, (i * width) / 4, 6.49, 0.13, 0.062, 10.66, 0.094)
    for (const y of [1.24, 3.2, 4.38, 7.08, 8.35, 9.58, 11.03]) box(h, sash, 0, y, 0.14, width, 0.1, 0.102)
    for (let i = 0; i < 5; i++) box(h, 0x46515a, 0, 11.14 + i * 0.14, 0.14, width, 0.057, 0.1)
    box(h, metal, 0, 12.14, 0.115, 0.105, 0.16, 0.19)
  }
  for (const [text, y] of [
    ['LABOR', 10.38],
    ['CENTER', 10],
  ])
    label(p, text, 852.92, y, 539.16, 1.73, 0.35, Math.PI, null, '#253542')
  door(p, trim, 858, 541.56, 0, true)
}

function balcony(p, trim) {
  // The precast openings stop at the heavy pier beside the stair.
  // Above them the top walk has much thinner, dark posts.
  for (const y of [3.96, 7.89]) {
    const rail = face(trim, 0, 541.33)
    for (let i = 1; i < arcade.length; i++) {
      const x = (arcade[i] + arcade[i - 1]) / 2
      const w = bay - (y < 5 ? pierWidth : 0.08)
      for (let j = 0; j <= 10; j++)
        box(rail, j % 5 ? metal : web, x + w * (j / 10 - 0.5), y + 0.59, 0, 0.041, 0.91, 0.05)
      box(rail, web, x, y + 1.06, 0, w, 0.077, 0.087)
      box(rail, metal, x, y + 0.28, 0, w, 0.046, 0.061)
      box(p, glazing, x, y + 1.45, 544.235, 3.63, 2.43, 0.12)
    }
    for (let j = 0; j <= 6; j++) box(trim, metal, arcade[0], y + 0.6, 541.44 + j * 0.47, 0.05, 0.91, 0.05)
    box(trim, web, arcade[0], y + 1.06, 542.86, 0.08, 0.08, 2.88)
  }
  for (const x of arcade.slice(1)) box(trim, 0xfff2cb, x - bay / 2, 3.43, 542.91, 0.32, 0.046, 0.32)
  for (const x of [841.5, 848.2, 850.95]) door(p, trim, x, 545.68, Math.PI, x === 848.2)
  for (const x of [838.64, 844.26, 853.76, 857.88]) box(p, glazing, x, 1.94, 545.65, 2.47, 1.52, 0.1)
  box(p, glazing, 834.01, 1.94, 544.37, 3.06, 1.52, 0.1)
}

// East originally overlooked an open lawn. Preserve the narrow dark
// returns on the blade walls and the change from punched openings to a
// continuous high ribbon, even in the tight space beside the West Wing.
function east(p, trim) {
  for (const z of [547.25, 553, 558.76, 564.51]) {
    box(p, web, 860.17, 3.78, z, 0.93, 7.56, 0.4)
    box(p, ivory, 860.68, 3.78, z, 0.16, 7.56, 0.44)
    box(trim, sash, 859.82, 9.83, z, 0.21, 1.81, 0.095)
  }
  for (const z of [550.13, 555.88, 561.63, 566.61]) {
    const width = z > 565 ? 3.42 : 5.4
    box(p, glazing, 859.747, 5.99, z, 0.091, 1.64, width)
    box(trim, reveal, 859.85, 5.14, z, 0.32, 0.11, width)
  }
  for (const z of [550.13, 556.54, 561.13]) {
    box(p, limestone, 859.78, 1.73, z, 0.144, 3.46, 3.15)
    box(p, glazing, 859.89, 1.82, z, 0.13, 1.56, 2.41)
    box(trim, sash, 859.99, 1.82, z, 0.08, 1.6, 0.068)
  }
  box(p, ivory, 860.18, 7.61, 555.95, 1.18, 0.39, 17.86)
  box(p, glazing, 859.74, 9.79, 556.35, 0.12, 1.74, 22.62)
  box(p, ivory, 860.17, 10.85, 556.35, 1.09, 0.35, 23.05)
  for (const z of [554.27, 563.25]) door(p, trim, 859.72, z, half)
}

function south(p, trim) {
  const front = face(p, 0, 568.64)
  for (const y of [5.91, 9.88]) {
    box(front, glazing, 849.57, y, 0.02, 18.72, 1.81, 0.1)
    box(front, ivory, 849.57, y + 0.99, 0.13, 18.82, 0.19, 0.38)
    for (let j = 0; j < 6; j++)
      box(trim, 0x818989, 849.57, y - 0.62 + j * 0.266, 568.88, 18.61, 0.079, 0.19).rotation.x = 0.32
    for (let i = 0; i < 5; i++) box(trim, metal, 840.37 + i * 4.61, y, 568.96, 0.066, 1.84, 0.091)
  }
  // The low stone base turns the corner under the projecting return.
  box(p, limestone, 835.33, 6.01, 570.5, 8.74, 3.94, 0.14)
  box(trim, reveal, 835.33, 7.97, 570.59, 8.74, 0.09, 0.17)
  for (const x of [831.04, 833.87, 836.71, 839.54]) box(trim, ivory, x, 6.02, 570.62, 0.087, 3.9, 0.15)
  box(p, ivory, 834.6, 3.93, 571.18, 8.04, 0.29, 0.28)
  for (const x of [831.82, 835.42, 839.02]) {
    box(p, glazing, x, 9.86, 570.53, 1.34, 1.94, 0.16)
    box(trim, ivory, x, 8.82, 570.68, 1.57, 0.14, 0.37)
  }
  // Step the glass back a full metre at the two central openings.
  for (const [x, w, z] of [
    [843.49, 3.82, 569.52],
    [848.35, 5.4, 568.56],
    [855.09, 7.88, 569.52],
  ]) {
    box(p, glazing, x, 1.69, z + 0.012, w, 3.36, 0.068)
    box(trim, sash, x, 2.68, z + 0.084, w, 0.078, 0.11)
  }
  box(p, ivory, 849.91, 3.65, 569.79, 19.69, 0.49, 2.56)
  box(p, web, 849.91, 3.46, 571.08, 19.76, 0.155, 0.14)
  for (const x of [845.32, 851.24, 857.11]) box(p, ivory, x, 1.72, 569.75, 0.34, 3.44, 0.59)
  door(p, trim, 835.4, 571.24, 0)
  door(p, trim, 840.9, 569.52, 0, true)
  for (const x of [846.45, 850.3]) door(p, trim, x, 568.56, 0)
  label(p, 'LABOR CENTER', 848.35, 3.72, 571.1, 3.61, 0.32, 0, null, '#22354b')
  label(p, 'LC', 847.99, 1.77, 568.68, 0.66, 0.48, 0, '#17334b', '#f6cc64')
}

function west(p, trim) {
  box(p, ivory, 831.69, 7.98, 547.8, 1.28, 8.1, 6.72)
  for (const y of [5.81, 9.74]) {
    box(p, glazing, 832.22, y, 557.76, 0.16, 1.75, 13.13)
    box(p, reveal, 831.92, y + 0.95, 557.76, 0.87, 0.2, 13.5)
    for (let j = 0; j < 5; j++) box(trim, 0x879090, 831.8, y - 0.57 + j * 0.284, 557.76, 0.186, 0.085, 13.12)
    box(p, glazing, 831, y, 549.07, 0.14, 1.66, 1.98)
  }
  for (const z of [553.88, 561.4]) box(p, glazing, 831.89, 1.94, z, 0.12, 1.59, 3.73)
  box(p, ivory, 831.84, 3.51, 557.65, 0.97, 0.39, 13.22)
  door(p, trim, 831.94, 557.75, -half, true)
}

export function elevations(p) {
  const trim = new Group()
  lantern(p, trim)
  balcony(p, trim)
  east(p, trim)
  south(p, trim)
  west(p, trim)
  // Distant cameras retain the arches, glazing, reveals and slab edges.
  // Small metalwork shares instanced draws and drops out beyond the block.
  batch(trim)
  const detail = new LOD()
  detail.position.set(845, 6, 554)
  trim.position.copy(detail.position).negate()
  detail.addLevel(trim, 0)
  detail.addLevel(new Group(), 94)
  p.add(detail)
}
