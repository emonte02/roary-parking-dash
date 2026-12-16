import * as T from 'three'
import { box, cyl, group, mesh } from '../../art.js'
import { site } from '../../csc-site.js'
import { glazing } from '../../materials.js'
import { walls, fields, shopEntries, loading, west, middle, east, link, annex, court, doors } from './plan.js'
import {
  stucco,
  ivory,
  shadow,
  sill,
  coping,
  frame,
  joint,
  mass,
  wall,
  band,
  inset,
  crown,
  archway,
} from '../../csc-fabric.js'

const plaster = 0xf9eed7
const membrane = 0xe5ebea
const soffit = 4.34

function courses(b, w, h) {
  band(b, w, 0.56, 1.1, 0xd9c7b8)
  for (let j = 1; 1.12 * j < h - 1.6; j++) band(b, w, 1.12 * j, 0.039, 0x768888)
}
function parapet(b, w, h) {
  band(b, w, h - 1.6, 0.064, shadow, 0.115)
  band(b, w, h - 1.34, 0.48, sill, 0.19)
  crown(b, w, h + 0.02, Math.round(w / 3.19))
}
function shopFace(b, w, h) {
  courses(b, w, h)
  parapet(b, w, h)
}
function louver(p, x, w) {
  box(p, frame, x, 2.18, 0.09, w, 1.5, 0.23)
  for (let i = 0; i < 8; i++) box(p, 0xb5af96, x, 1.54 + i * 0.18, 0.24, w, 0.065, 0.14).rotation.x = 0.36
  box(p, sill, x, 1.41, 0.18, w + 0.1, 0.075, 0.32)
}

function hoodedDoor(p, x, accessible) {
  const b = group(p, x, 0, 0)
  if (accessible) b.scale.set(0.76, 0.845, 1)
  box(b, frame, 0, 1.34, 0.08, 1.44, 2.68, 0.19)
  box(b, coping, 0, 1.33, 0.18, 1.24, 2.52, 0.05)
  box(b, 0xa99873, 0.48, 1.09, 0.23, 0.07, 0.24, 0.06)
  const rise = accessible ? 0.76 : 1.16
  const depth = accessible ? 2.31 : 1.22
  const lip = accessible ? 0.24 : 0
  box(b, shadow, 0, 2.64, depth / 2, 2.46, 0.11, depth)
  const hood = new T.Shape()
  hood.moveTo(-1.39, -lip)
  if (lip) hood.lineTo(-1.39, 0)
  hood.lineTo(0, rise)
  hood.lineTo(1.39, 0)
  if (lip) hood.lineTo(1.39, -lip)
  hood.closePath()
  mesh(b, new T.ExtrudeGeometry(hood, { depth, bevelEnabled: false }), coping, 0, 2.69 + lip, 0)
  for (const side of [-1, 1]) {
    box(
      b,
      0x839b8f,
      side * 0.695,
      2.69 + lip + rise / 2,
      depth,
      Math.hypot(1.39, rise) + 0.03,
      0.065,
      0.095,
    ).rotation.z = -side * Math.atan2(rise, 1.39)
    box(b, frame, side * 1.36, 2.7 + lip / 2, depth / 2, 0.085, 0.11 + lip, depth + 0.05)
  }
  if (accessible) {
    box(b, frame, 0.91, 1.4, 0.093, 0.17, 0.19, 0.09)
    box(b, sill, 0.91, 1.41, 0.148, 0.12, 0.04, 0.03)
    box(b, ivory, 2.05, 2.98, 0.19, 0.44, 0.29, 0.34)
  }
  box(b, 0xd2c7b1, 0, 0.059, 0.49, 1.85, 0.118, 1.02)
}

function streetEnds(p) {
  const { bay: end, w } = wall(p, site.shops[1], site.shops[0])
  shopFace(end, w, west)
  for (const x of [-16.8, -11.9, -6.8]) inset(end, x, 2.35, 1.35, 1.93)
  for (const x of [6.18, 7.51, 12.65, 14.02]) louver(end, x, 0.64)
  for (const x of [10.13, 17.22]) {
    box(end, frame, x, 1.48, 0.109, 1.97, 2.87, 0.24)
    for (const side of [-1, 1]) {
      box(end, 0x747e73, x + side * 0.46, 1.45, 0.233, 0.89, 2.71, 0.044)
      box(end, 0xbebba7, x + side * 0.1, 1.09, 0.28, 0.045, 0.34, 0.074)
    }
    box(end, 0x9a9587, x, 2.99, 0.34, 2.42, 0.18, 0.93)
    box(end, frame, x, 2.93, 0.803, 2.44, 0.076, 0.058)
  }
  const south = wall(p, site.shops[0], site.shops.at(-1))
  shopFace(south.bay, south.w, west)
  const face = group(p, 0, 0, site.shops[0][1])
  hoodedDoor(face, shopEntries[0], false)
  hoodedDoor(face, shopEntries[1], true)
  louver(south.bay, -20.5, 1.95)
  louver(south.bay, -16.9, 0.61)
  // One window between the awning and the arcade, three facing into the court.
  for (const x of [-14.98, -10.73, -7.55, -4.48]) inset(face, x, 1.7, 1.06, 1.51)
}

// End the horizontal courses at each jamb. The wider pair has sidelights.
// Opaque glass and a solid backing keep both thresholds exterior-only.
function courtFront(p) {
  const left = site.shops[14][0]
  const right = loading[3].left
  parapet(group(p, (left + right) / 2, 0, court), right - left, middle)
  let end = right
  for (const { x, width, depth } of doors) {
    const start = x + width / 2
    courses(group(p, (start + end) / 2, 0, court), end - start, middle)
    end = x - width / 2
    const b = group(p, x, 0, court - depth)
    box(b, plaster, 0, (soffit + 2.84) / 2, depth / 2, width, soffit - 2.84, depth)
    box(b, shadow, 0, 2.8, depth / 2, width, 0.08, depth)
    box(b, frame, 0, 1.39, 0.035, width, 2.78, 0.08)
    box(b, glazing, 0, 2.5, 0.092, width - 0.16, 0.4, 0.04)
    for (const side of [-1, 1]) {
      box(b, coping, side * 0.49, 1.17, 0.09, 0.94, 2.18, 0.05)
      box(b, glazing, side * 0.49, 1.51, 0.121, 0.77, 1.27, 0.033)
      box(b, sill, side * 0.13, 1.13, 0.17, 0.043, 0.51, 0.08)
      if (width > 3) box(b, glazing, side * 1.29, 1.17, 0.09, 0.5, 2.05, 0.04)
    }
    box(b, 0xcac1af, 0, 0.056, depth / 2, width, 0.112, depth + 0.18)
  }
  courses(group(p, (left + end) / 2, 0, court), end - left, middle)
}

export function shops(p, arcade) {
  // The low middle field meets two taller shops. Its deck stops at the
  // court walk. The north loading apron is open below all three decks.
  mass(p, walls, plaster, 0, soffit)
  for (const [height, outline] of fields) {
    mass(p, outline, plaster, soffit, height - 0.12)
    mass(p, outline, membrane, height - 0.12, height)
  }
  streetEnds(p)
  courtFront(p)
  const rim = site.shops
  const face = (a, b, h) => {
    const { bay, w } = wall(p, a, b)
    shopFace(bay, w, h)
  }
  const split = [rim[7][0], rim[9][1]]
  face(rim[15], rim[14], west)
  face(split, rim[9], east)
  face(rim[9], [rim[8][0], loading[3].wall], east)
  face(rim[2], rim[1], west)

  serviceFront(p)
  roofDetails(p)
  courtWalks(p, arcade)
  westEquipment(p)
}

function serviceFront(p) {
  // Set the shutters back from the fascia to leave the fleet apron open.
  for (const { left, right, edge, wall: z, height: h, bays: n } of loading) {
    const w = right - left,
      x = (left + right) / 2
    const ribHeight = h - soffit
    box(p, coping, x, h - ribHeight / 2, edge, w, ribHeight, 0.15)
    box(p, frame, x, soffit + 0.02, edge, w, 0.12, 0.25)
    box(p, 0xafa995, x, soffit, (z + edge) / 2, w, 0.06, z - edge)
    box(p, 0x93a29b, x, h - 0.03, edge, w, 0.095, 0.25)
    // Return the metal around the exposed ends of each roof step.
    if (left === loading[0].left || left === loading[3].left)
      box(p, coping, left, h - ribHeight / 2, (z + edge) / 2, 0.08, ribHeight, z - edge)
    if (right === loading[3].right)
      box(p, coping, right, h - ribHeight / 2, (z + edge) / 2, 0.08, ribHeight, z - edge)
    for (let j = 0.22; j < w; j += 0.52)
      box(p, 0x77918a, left + j, h - ribHeight / 2, edge - 0.085, 0.043, ribHeight - 0.18, 0.105)
    for (let j = 0; j < n; j++) {
      const u = x + w * ((j + 0.5) / n - 0.5)
      box(p, frame, u, 2.08, z - 0.1, 4.76, 4.18, 0.23)
      box(p, shadow, u, 0.12, z - 0.32, 4.52, 0.17, 0.1)
      box(p, 0x9faea5, u, 2, z - 0.24, 4.42, 3.98, 0.17)
      for (let k = 0; k < 10; k++) box(p, 0x6c7973, u, 0.39 * k + 0.35, z - 0.35, 4.46, 0.041, 0.04)
    }
  }
}

function roofDetails(p) {
  // Low walls separate the roof fields. Split the transverse curb at
  // each change of level so it never bridges open air.
  for (const [x, z, w, d, h] of [
    [-15.4, -31, 0.25, 42, west],
    [-8.35, -35, 10.3, 0.24, west],
    [19.98, -35, 46.3, 0.24, middle],
    [59.3, -35, 32.3, 0.24, east],
    [43.15, -34, 0.24, 27.4, east],
    [-3.2, -37, 0.24, 33.8, west],
    [-26.6, -19.6, 19, 0.22, west],
  ])
    box(p, 0xc0b8a5, x, h + 0.175, z, w, 0.37, d)
  // Larger housings cluster toward the east. Keep their bases on the
  // appropriate deck and the short vent stacks clear of the curbs.
  const roof = (x) => (x < loading[1].left ? west : x < loading[3].left ? middle : east)
  for (const [x, z] of [
    [-12, -33.5],
    [49.5, -34],
    [59, -34],
    [71, -37.5],
    [71, -31.5],
  ]) {
    const y = roof(x)
    box(p, joint, x, y + 0.1, z, 1.78, 0.22, 2.5)
    box(p, 0xb6b6a9, x, y + 0.56, z, 1.66, 0.74, 2.38)
    cyl(p, shadow, x, y + 0.95, z, 0.53, 0.09)
  }
  function vent(x, z) {
    const y = roof(x)
    cyl(p, joint, x, y + 0.31, z, 0.31, 0.72)
    cyl(p, frame, x, y + 0.7, z, 0.48, 0.13)
  }
  for (const x of [-23.5, -14.5, -6.5]) {
    vent(x, -40)
    vent(x, -26.5)
  }
  for (const [x, z] of [
    [-41.5, -26.5],
    [-42, -17],
    [25, -45.5],
    [29.5, -46],
    [53.5, -29.5],
    [62, -29.5],
    [71, -40.5],
  ])
    vent(x, z)
}

function courtWalks(p, arcade) {
  // Breezeways around both sides of the planted court and the east return.
  const arcades = []
  const gardenSouth = -3.53,
    gardenNorth = -16.71
  const stations = [-0.3, gardenSouth, -6.76, -9.99, -13.22, gardenNorth, -19.68]
  for (const x of [32.7, 45.05]) {
    const left = x - 1.865,
      right = x + 1.865
    // The low return replaces the last five east piers. Keep the two
    // exposed piers at full spacing under the cross-walk roof.
    const abutsReturn = right > annex[0][0]
    const edge = abutsReturn ? annex[0][0] : right
    box(p, ivory, (left + edge) / 2, link - 0.26, court / 2, edge - left, 0.52, -court)
    if (abutsReturn) {
      const z = annex[1][1]
      box(p, ivory, (edge + right) / 2, link - 0.26, z / 2, right - edge, 0.52, -z)
    }
    for (const side of [-1, 1]) {
      const endsAtWall = abutsReturn && side > 0
      const z = endsAtWall ? annex[1][1] : court
      box(p, sill, x + side * 1.805, link - 0.12, z / 2, 0.16, 0.12, -z)
      const u = x + side * 1.57
      const row = endsAtWall ? [stations[0], gardenSouth, z] : stations
      arcades.push(row.map((v) => [u, v]))
    }
  }
  box(p, ivory, 38.875, link - 0.26, -2.265, 8.62, 0.52, 4.53)
  box(p, ivory, 38.875, link - 0.26, (court - 16.43) / 2, 8.62, 0.52, -16.43 - court)
  box(p, ivory, 13.8175, link - 0.26, (court - 16.43) / 2, 34.035, 0.52, -16.43 - court)
  box(p, sill, 13.82, link - 0.12, -16.46, 34.03, 0.13, 0.12)
  // Meet the side rows at their own corner piers. Keep the main corridor
  // behind the arches clear from the fountain to the enclosed return.
  const [outerWest, innerWest, innerEast] = arcades
  function crossRun(left, right, z, count) {
    return Array.from({ length: count + 1 }, (_, i) => [
      i === count ? right : left + (i * (right - left)) / count,
      z,
    ])
  }
  // The gallery starts with a short return at the shop wall.
  arcades.push([[-3, gardenNorth], ...crossRun(-0.25, outerWest[0][0], gardenNorth, 10)])
  for (const z of [gardenNorth, gardenSouth, stations[0]])
    arcades.push(crossRun(innerWest[0][0], innerEast[0][0], z, 3))
  archway(p, arcades, true, arcade)
  // Colonnaded approach and recessed garden fence at the east end.
  for (let j = 0; j <= 5; j++) box(p, stucco, 58.12 + j * 3.51, 1.41, -15.66, 0.48, 2.82, 0.5)
  for (let j = 0; j <= 85; j++) box(p, frame, 58.12 + j * 0.205, 1.37, -15.66, 0.038, 2.69, 0.041)
  for (const y of [0.22, 2.55]) box(p, frame, 66.86, y, -15.66, 17.47, 0.079, 0.09)
  box(p, ivory, 66.86, 2.91, -15.66, 17.95, 0.22, 0.54)
  for (const z of [-6.87, -10.6, -15.6])
    for (let j = 0; j < 5; j++) box(p, joint, 58.46 + j * 2.24, 0.037, z, 0.035, 0.023, 1.08)
  mass(p, annex, ivory, 0, link - 0.1)
  mass(p, annex, membrane, link - 0.1, link)
  for (let j = 0; j < 4; j++) box(p, joint, 57.65, 1 + j, -12.915, 0.07, 0.032, 14.43)
}

function westEquipment(p) {
  for (const x of [-54.61, -53.57, -52.53]) cyl(p, 0xe0a73b, x, 0.61, -17.21, 0.087, 1.22)
  box(p, 0xc9af57, -53.6, 0.76, -21.21, 1.45, 1.46, 2.33)
  for (let k = 0; k < 4; k++) box(p, frame, -54.36, 1.02 - k * 0.123, -21.4, 0.053, 0.04, 1.1)
}
