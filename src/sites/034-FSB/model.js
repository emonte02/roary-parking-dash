import { Group, LOD } from 'three'
import { box, combine, cyl, group, label, labelPanel, mesh } from '../../art.js'
import { mass } from '../../core-art.js'
import { FSB } from './plan.js'
import { fixtures, light } from './fixtures.js'
import { grounds } from './grounds.js'

const wall = 0xf0f1ed,
  steel = 0xd5dcda,
  fascia = 0x15537d,
  roof = 0x425e7e

// The narrow raised seams run across the short direction of each
// blue cover. Use thin faces for the highlights instead of solid bars.
function seams(trim, x, z, y, width, length, turn = false) {
  const bay = group(trim, x, y, z)
  if (turn) bay.rotation.y = Math.PI / 2
  for (let i = 0.19; i < width; i += 0.36) {
    const rib = mesh(bay, labelPanel, 0x7892a9, i - width / 2, 0.014, 0, 0.037, length)
    rib.rotation.x = -Math.PI / 2
  }
}

function pavilion(root, front, trim) {
  // Split-height north awning and a lower roof across the narrow link.
  for (const [north, south, h, frames, lamp] of [
    [666.35, 669.15, 5.46, [667.15], 668.39],
    [669.15, 674.15, 4.51, [670.35, 673.55], 672],
    [680.55, 685.4, 4.36, [681.25, 684.9], 683],
  ]) {
    const z = (north + south) / 2
    box(root, fascia, 680.85, h - 0.115, z, 10.75, 0.23, south - north)
    box(root, roof, 680.85, h + 0.01, z, 10.57, 0.04, south - north - 0.12)
    const metal = north < 680 ? front : trim
    seams(metal, 680.85, z, h + 0.03, 10.57, south - north - 0.14)
    box(metal, 0x234465, 680.85, h - 0.235, z, 10.66, 0.035, south - north - 0.04)
    // Short runners carry the leading edge beyond the first line of steel.
    for (const x of [676.1, 680.85, 685.6])
      box(metal, steel, x, h - 0.308, z, 0.14, 0.135, south - north - 0.23)
    const height = h - 0.23
    light(metal, 680.85, lamp, height - 0.14)
    for (const station of frames) {
      box(root, steel, 680.85, height - 0.17, station, 10.52, 0.34, 0.16)
      box(metal, 0xc5ccca, 680.85, height - 0.34, station, 10.55, 0.055, 0.24)
      for (const x of [676.1, 685.6]) {
        box(root, steel, x, height / 2, station, 0.23, height, 0.23)
        box(metal, 0x788287, x, 0.14, station, 0.285, 0.27, 0.285)
        box(metal, 0xe8ebe6, x, height - 0.415, station, 0.25, 0.19, 0.32)
      }
    }
  }
  box(front, 0x2c465e, 680.85, 4.92, 669.04, 10.46, 0.84, 0.12)
  box(root, steel, 680.85, 2.56, 667.15, 0.32, 5.12, 0.32)

  // Four transverse frames are visible above the windscreen from the turf.
  box(root, fascia, 673.15, 3.89, 694, 8.3, 0.22, 17.5)
  box(root, roof, 673.2, 4.01, 694, 8.16, 0.04, 17.35)
  seams(trim, 673.2, 694, 4.03, 17.35, 8.16, true)
  box(root, fascia, 680.99, 3.89, 702.46, 7.98, 0.22, 0.58)
  for (const z of [694.22, 699.1]) light(trim, 671.85, z, 3.78)
  for (const x of [669.55, 673.85]) box(trim, steel, x, 3.69, 694, 0.135, 0.16, 17.37)
  for (const z of [686.35, 691.55, 696.75, 701.95]) {
    box(trim, 0xabb6b7, 673.08, 3.46, z, 8.14, 0.05, 0.245)
    box(trim, 0xe8ebe6, 669.12, 3.67, z, 0.085, 0.37, 0.23)
    box(root, steel, 673.13, 3.63, z, 8.18, 0.3, 0.14)
    for (const x of [669.55, 673.85]) box(root, steel, x, 1.86, z, 0.26, 3.72, 0.26)
  }
}

export function fieldSupport(root, plant, wings, mainFaces) {
  const p = group(root),
    trim = new Group(),
    front = new Group()
  for (const [i, ring] of FSB.entries()) {
    const height = [4.22, 4.05, 4.66][i]
    mass(p, ring, 0, height, wall)
    const [[x, z], , [u, v]] = ring
    const detail = i === 0 ? front : trim
    box(p, 0xe0e5e5, (x + u) / 2, height + 0.015, (z + v) / 2, u - x - 0.28, 0.04, v - z - 0.28)
    // Coping, a shadow line and the drain return facing the planting.
    for (const side of [x, u]) box(p, 0xd7dedf, side, height + 0.046, (z + v) / 2, 0.22, 0.145, v - z)
    for (const end of [z, v]) box(p, 0xd7dedf, (x + u) / 2, height + 0.046, end, u - x - 0.22, 0.145, 0.22)
    box(detail, 0xb7b9af, u + 0.019, height - 0.32, (z + v) / 2, 0.049, 0.064, v - z)
    box(detail, 0xc4c7c1, u + 0.068, height / 2, v - 0.68, 0.155, height, 0.146)
    box(detail, 0x9da4a7, u + 0.093, height - 0.38, v - 0.68, 0.21, 0.34, 0.29)
    box(detail, 0xb3afa2, u + 0.017, 0.136, (z + v) / 2, 0.048, 0.27, v - z)
    box(detail, 0x5d6970, u + 0.068, 3.17, z + 1.27, 0.15, 0.27, 0.27)
    box(detail, 0xedece1, u + 0.151, 3.145, z + 1.27, 0.035, 0.183, 0.214)
  }
  // The exhaust caps sit on the two longer white roofs.
  for (const [x, y, z] of [
    [681.84, 4.22, 675.66],
    [680.08, 4.66, 696.47],
    [679.64, 4.66, 698.31],
  ]) {
    const detail = z < 680 ? front : trim
    box(p, 0x9aa5a9, x, y + 0.078, z, 0.87, 0.12, 0.87)
    box(p, 0xc6ccce, x, y + 0.39, z, 0.48, 0.58, 0.48)
    cyl(detail, 0xf4f5ec, x, y + 0.694, z, 0.398, 0.119)
  }
  pavilion(p, front, trim)
  fixtures(p, trim, front)
  // One small wayfinding plaque on the sidewalk side of the link.
  label(p, '34   ·   FSB', 684.468, 1.72, 679.28, 1.26, 0.39, Math.PI / 2)
  box(front, 0xd6a548, 684.455, 1.493, 679.28, 0.06, 0.055, 1.26)
  grounds(p, plant)
  // Keep door backs, furniture, frames and shade at all distances.
  // Split the trim at the link for culling from the north landing.
  for (const [parts, z] of [
    [front, 673],
    [trim, 692],
  ]) {
    combine(parts)
    const details = new LOD()
    details.position.set(679, 3, z)
    parts.position.copy(details.position).negate()
    details.addLevel(parts, 0)
    details.addLevel(new Group(), 79, 0.07)
    p.add(details)
  }
}
