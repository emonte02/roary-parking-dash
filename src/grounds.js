import { scienceGardens } from './science-plans.js'
import * as T from 'three'
import { box, cyl, group, label, mesh, navy } from './art.js'
import { walks as coveredWalks, bridges } from './passages.js'
import { inComplex } from './csc-site.js'
import { extent, labels } from './streets.js'
import { clearForProp } from './route.js'
import water from '../data/water.json' with { type: 'json' }
import walks from '../data/walks.json' with { type: 'json' }
import footprints from '../data/buildings.json' with { type: 'json' }

// Rasterize exclusions once at startup. A single lookup checks all courtyards,
// paths, lake edges and buildings. Driveways use the finer driving mask too.
function plantingMask() {
  const c = document.createElement('canvas')
  c.width = Math.ceil(extent[0])
  c.height = Math.ceil(extent[1])
  const ctx = c.getContext('2d')
  ctx.lineWidth = 1.36
  for (const rings of [...water, ...walks, ...footprints.map(([, rings]) => rings)]) {
    ctx.beginPath()
    for (const ring of rings) {
      ctx.moveTo(...ring[0])
      for (const xy of ring) ctx.lineTo(...xy)
      ctx.closePath()
    }
    ctx.fill('evenodd')
    ctx.stroke()
  }
  ctx.lineWidth = 7
  for (const path of [...coveredWalks, ...bridges]) {
    ctx.beginPath()
    ctx.moveTo(...path[0])
    for (const end of path.slice(1)) ctx.lineTo(...end)
    ctx.stroke()
  }
  // Reserve modeled plazas, sports fields and the library mall even where
  // they fall outside the map's pedestrian polygons.
  for (const [x, z, w, h] of [
    ...scienceGardens,
    [672, 936, 188, 137],
    [982, 276, 67, 35],
    [829, 367, 59, 47],
    [1245, 665, 108, 36],
    [1235, 496, 38, 36],
    [1077, 636, 39, 24],
    [1141, 555, 61, 16],
    [1363, 646, 53, 49],
    [1090, 499, 165, 22],
    [1157, 601, 53, 44],
    [642, 486, 22, 49],
    [444, 593, 114, 80],
    [425, 705, 138, 119],
    [266, 325, 110, 102],
    [1246, 537, 97, 59],
    [1212, 815, 64, 72],
  ])
    ctx.fillRect(x, z, w, h)
  const mask = ctx.getImageData(0, 0, c.width, c.height).data
  return (x, z, r = 0.68) => clearForProp(x, z, r) && !mask[(Math.floor(z) * c.width + Math.floor(x)) * 4 + 3]
}

const pole = 0x37434b,
  cap = 0x878c88
function lamp(g, x, z) {
  cyl(g, pole, x, 2.27, z, 0.078, 4.54)
  cyl(g, pole, x, 0.35, z, 0.14, 0.7)
  cyl(g, 0xf6edd3, x, 4.56, z, 0.24, 0.34)
  cyl(g, cap, x, 4.8, z, 0.56, 0.14)
  cyl(g, cap, x, 4.91, z, 0.34, 0.12)
}
function bench(g) {
  for (const x of [-0.91, 0.91]) box(g, pole, x, 0.26, 0, 0.12, 0.52, 0.71)
  for (let j = -2; j <= 2; j++) box(g, 0x915f40, 0, 0.55, 0.138 * j, 2.47, 0.1, 0.124)
  for (const y of [0.81, 1.04]) box(g, 0x975c3e, 0, y, -0.31, 2.47, 0.18, 0.088)
  for (const x of [-0.91, 0.91]) box(g, pole, x, 0.82, -0.394, 0.1, 0.66, 0.09)
}
const umbrella = new T.ConeGeometry(2.21, 0.86, 8)
function cafe(root, x, z) {
  if (!clearForProp(x, z, 2.46)) return
  const g = group(root, x, 0, z)
  cyl(g, pole, 0, 1.51, 0, 0.068, 3)
  cyl(g, 0x506564, 0, 0.86, 0, 0.98, 0.14)
  mesh(g, umbrella, 0xeca932, 0, 3.19, 0)
  cyl(g, pole, 0, 3.66, 0, 0.082, 0.18)
  for (let i = 0; i < 4; i++) {
    const r = group(g)
    r.rotation.y = (i * Math.PI) / 2
    box(r, 0x2d5554, 0, 0.48, 1.29, 1.16, 0.12, 0.41)
    for (const side of [-1, 1]) box(r, pole, side * 0.42, 0.24, 1.29, 0.062, 0.5, 0.22)
  }
}

function monument(g, code, title) {
  box(g, 0xb7afa0, 0, 0.14, 0, 3.36, 0.28, 0.74)
  box(g, navy, 0, 1.09, 0, 3.12, 1.73, 0.45)
  box(g, 0xdfb655, 0, 2.12, 0, 3.19, 0.44, 0.49)
  label(g, 'FIU', 0, 2.12, 0.262, 1.25, 0.44, 0, null, '#142d50', 'Georgia')
  label(g, title, 0, 1.37, 0.241, 2.99, 0.4, 0, null)
  label(g, code, 0, 0.73, 0.24, 1.61, 0.45, 0, null, '#f4d493')
}

function plantedVerge(root, plant) {
  const grass = plantingMask()
  const titles = new Map(labels.map(([code, title]) => [code, title]))
  const signed = new Set()
  const occupied = new Set()
  const key = (x, z) => Math.floor(x / 10) * 1000 + Math.floor(z / 10)
  for (const [code, rings] of footprints) {
    if (['CSC', 'CSCS', '22B', 'Annex', 'LV CIR', 'SC', 'BBS', 'FIUS'].includes(code)) continue
    const ring = rings[0]
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [a, b] = ring[(i + 1) % ring.length]
      const len = Math.hypot(x - a, z - b)
      if (len < 11) continue
      const u = (a - x) / len,
        v = (b - z) / len
      const outward = Math.atan2(-v, u)
      const at = (d, r) => [x + u * d - v * r, z + v * d + u * r]
      const seed = Math.round(3 * x + 2 * z)
      for (let d = 2; d < len - 1; d += 2.4) {
        const [X, Z] = at(d, 2.33 + 0.39 * Math.sin(d))
        if (Math.abs(len / 2 - d) < 5.3 || !grass(X, Z, 1.21)) continue
        plant(seed % 9 === 0 ? 3 : 2, X, Z, 1.08 + 0.28 * Math.cos(seed + d))
      }
      for (let d = 4; d < len - 1; d += 10.8) {
        const [X, Z] = at(d, 6.27 + 1.2 * Math.sin(seed + d))
        const index = key(X, Z)
        if (occupied.has(index) || !grass(X, Z, 2.8)) continue
        occupied.add(index)
        if (
          !signed.has(code) &&
          titles.has(code) &&
          len > 15 &&
          grass(X + 1.56 * u, Z + 1.56 * v) &&
          grass(X - 1.56 * u, Z - 1.56 * v)
        ) {
          const g = group(root, X, 0, Z)
          g.rotation.y = outward
          monument(g, code, titles.get(code))
          signed.add(code)
        } else if ((seed + Math.floor(d)) % 5 === 1) lamp(root, X, Z)
        else {
          const palm = seed % 4 === 0 || code.startsWith('AHC') || code === 'SASC' || code === 'LC'
          const height = (palm ? 9.9 : 8.25) + 1.69 * Math.sin(index)
          plant(palm ? 0 : 1, X, Z, height)
          for (let j = -1; j <= 1; j++) plant(2, X + u * j, Z + v * j, 1.19)
        }
      }
    }
  }
  // Follow the edges of walkways through the campus core, with broader
  // canopies along the paths and lower landscape beds close to buildings.
  for (const [ring] of walks) {
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [a, b] = ring[(i + 1) % ring.length]
      if (x < 280 || x > 1590 || z < 202 || z > 982) continue
      const L = Math.hypot(x - a, z - b)
      if (L < 13) continue
      const u = (a - x) / L,
        v = (b - z) / L
      for (let d = 6; d < L - 2; d += 16.2)
        for (const sign of [-1, 1]) {
          const X = x + u * d - v * sign * 2.91,
            Z = z + v * d + u * sign * 2.91
          const cell = key(X, Z)
          if (inComplex(X, Z) || occupied.has(cell) || !grass(X, Z, 2.4)) continue
          occupied.add(cell)
          if (cell % 7 === 0) {
            const seat = group(root, X, 0, Z)
            seat.rotation.y = Math.atan2(-v, u) + (sign === 1 ? Math.PI : 0)
            bench(seat)
          } else if (cell % 4 === 0) lamp(root, X, Z)
          else plant(cell % 3 === 0 ? 0 : 1, X, Z, 8.66 + Math.sin(cell) * 1.74)
        }
    }
  }
}

export function grounds(root, plant) {
  plantedVerge(root, plant)
  // South terrace and umbrellas at the Graham Center.
  if (clearForProp(1333, 682, 7)) box(root, 0xd9cbbb, 1333, 0.004, 682, 29, 0.043, 10)
  for (const [x, z] of [
    [1042, 657],
    [1032, 677],
    [1098, 669],
    [1156, 586],
    [1359, 679],
    [1320, 689],
    [863, 581],
    [756, 577],
    [801, 443],
  ])
    plant(1, x, z, 11.65)
  for (const [x, z] of [
    [1324, 681],
    [1331, 683],
    [1338, 683],
    [1345, 683],
    [1276, 449],
    [1283, 449],
    [917, 482],
    [924, 482],
  ])
    cafe(root, x, z)
  for (const [x, z, dx, dz, n] of [
    [732, 496, 0, 9.1, 9],
    [1168, 422, 9, 0, 7],
    [1121, 360, 0, 8, 8],
    [928, 425, 8, 0, 6],
    [807, 592, 0, 9, 7],
    [1462, 615, -3.3, 6, 7],
    [1191, 574, 0, 8, 4],
  ])
    for (let i = 0; i < n; i++) {
      const X = x + i * dx,
        Z = z + i * dz
      plant(0, X, Z, 10.87 + 1.14 * Math.sin(i * 1.7))
      for (let j = -2; j <= 2; j++) plant(2, X + (j * dx) / 9, Z + (j * dz) / 9, 1.17)
    }
  for (const [x, z] of [
    [1182, 624],
    [1175, 624],
    [1192, 624],
    [661, 502],
    [661, 523],
    [1323, 687],
    [1346, 685],
    [842, 577],
    [862, 576],
  ]) {
    if (!clearForProp(x, z, 1.66)) continue
    cyl(root, 0xc3b097, x, 0.29, z, 1.58, 0.58)
    cyl(root, 0x503c2f, x, 0.59, z, 1.42, 0.05)
    for (let i = 0; i < 7; i++) plant(i % 4 ? 2 : 3, x + Math.cos(i * 0.9), z + Math.sin(i * 0.9), 1.59)
  }
}
