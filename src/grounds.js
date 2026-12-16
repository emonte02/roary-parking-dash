import { fieldReserves } from './field-site.js'
import { arenaReserves } from './arena-site.js'
import { southReserves } from './south-site.js'
import { westReserves } from './west-site.js'
import { artsReserves } from './arts-site.js'
import { businessReserves } from './business-site.js'
import { islandReserve } from './sites/014A-MMCIC/plan.js'
import { northReserves } from './north-site.js'
import { garden as tenGarden } from './sites/010-BT/plan.js'
import { studioReserves } from './studio-site.js'
import { utilityReserve } from './sites/004A-CU1/plan.js'
import { scienceGardens } from './science-plans.js'
import { box, cyl, group, label, navy } from './art.js'
import { walks as coveredWalks, bridges } from './passages.js'
import { inComplex } from './csc-site.js'
import { extent, labels } from './streets.js'
import { clearForProp } from './route.js'
import { paths as walks, water } from './court-site.js'
import footprints from '../data/buildings.json' with { type: 'json' }

// Rasterize exclusions once at startup. A single lookup checks all courtyards,
// paths, lake edges and buildings. Driveways use the finer driving mask too.
export function plantingMask() {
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
    ...artsReserves,
    ...westReserves,
    ...southReserves,
    ...arenaReserves,
    ...fieldReserves,
    utilityReserve,
    tenGarden,
    ...northReserves,
    ...studioReserves,
    islandReserve,
    ...businessReserves,
    [672, 936, 188, 137],
    [829, 367, 59, 47],
    [1245, 665, 108, 36],
    [1235, 496, 38, 36],
    [1077, 636, 39, 24],
    [1141, 555, 61, 16],
    [1128, 560, 100, 55],
    [1205, 612, 35, 60],
    [1363, 646, 53, 49],
    [1090, 499, 165, 22],
    [1157, 601, 53, 44],
    [642, 486, 22, 49],
    [444, 593, 114, 80],
    [425, 705, 138, 119],
    [266, 325, 110, 102],
    [1246, 537, 97, 59],
  ])
    ctx.fillRect(x, z, w, h)
  const mask = ctx.getImageData(0, 0, c.width, c.height).data
  return (x, z, r = 0.68) => clearForProp(x, z, r) && !mask[(Math.floor(z) * c.width + Math.floor(x)) * 4 + 3]
}

const pole = 0x37434b,
  cap = 0x878c88
export function lamp(g, x, z) {
  cyl(g, pole, x, 2.27, z, 0.078, 4.54)
  cyl(g, pole, x, 0.35, z, 0.14, 0.7)
  cyl(g, 0xf6edd3, x, 4.56, z, 0.24, 0.34)
  cyl(g, cap, x, 4.8, z, 0.56, 0.14)
  cyl(g, cap, x, 4.91, z, 0.34, 0.12)
}
export function bench(g) {
  for (const x of [-0.91, 0.91]) box(g, pole, x, 0.26, 0, 0.12, 0.52, 0.71)
  for (let j = -2; j <= 2; j++) box(g, 0x915f40, 0, 0.55, 0.138 * j, 2.47, 0.1, 0.124)
  for (const y of [0.81, 1.04]) box(g, 0x975c3e, 0, y, -0.31, 2.47, 0.18, 0.088)
  for (const x of [-0.91, 0.91]) box(g, pole, x, 0.82, -0.394, 0.1, 0.66, 0.09)
}
function monument(g, code, title) {
  box(g, 0xb7afa0, 0, 0.14, 0, 3.36, 0.28, 0.74)
  box(g, navy, 0, 1.09, 0, 3.12, 1.73, 0.45)
  box(g, 0xdfb655, 0, 2.12, 0, 3.19, 0.44, 0.49)
  label(g, 'FIU', 0, 2.12, 0.262, 1.25, 0.44, 0, null, '#142d50', 'Georgia')
  label(g, title, 0, 1.37, 0.241, 2.99, 0.4, 0, null)
  label(g, code, 0, 0.73, 0.24, 1.61, 0.45, 0, null, '#f4d493')
}

function plantedVerge(root, plant, grass) {
  const titles = new Map(labels.map(([code, title]) => [code, title]))
  // Graham Center already has modeled signs at the entrances. Keep the
  // generic monument from relocating onto its north approach as paths change.
  const signed = new Set(['GC'])
  const occupied = new Set()
  const key = (x, z) => Math.floor(x / 10) * 1000 + Math.floor(z / 10)
  for (const [name, rings] of footprints) {
    const code = /^UA[A-EKL]$/.test(name) ? 'UA' : name
    if (
      [
        'CSC',
        'CSCS',
        '22A',
        '22B',
        'DC',
        'INV1',
        'CU2',
        'SCP',
        'Annex',
        'BS',
        'SH',
        'W02',
        'W03',
        'W01',
        'W01A',
        'W01B',
        'W01C',
        'W01D',
        'W9',
        '15C',
        'W7',
        'W10',
        'W10A',
        'W10C',
        'W07A',
        'W07E',
        'W10R',
        'E01',
        'M05',
        'CCLC',
        'GH1',
        'SPE',
        'UA',
        '34A',
        'LV CIR',
        'LH',
        'PVH',
        'TAM',
        'SC',
        'BBS',
        'W06',
        'W06D',
        '15A',
        'FIUS',
        'FSB',
        'WSTC',
        'PH',
        'UH',
        'EH',
        'PBST',
        'NOAA',
        'WRC',
        'OBCC',
        'SAAC',
        'CFES',
      ].includes(code)
    )
      continue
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

export function grounds(root, plant, grass) {
  plantedVerge(root, plant, grass)
  for (const [x, z] of [
    [1042, 657],
    [1032, 677],
    [1098, 669],
    [1359, 679],
    [1320, 689],
    [801, 443],
  ])
    plant(1, x, z, 11.65)
}
