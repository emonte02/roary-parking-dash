import * as T from 'three'
import { box, group, cyl, mesh, white, navy } from './art.js'
import { glazing } from './materials.js'

// All coordinates are in meters. A frontage has its origin on the wall,
// with +Z facing the street. Use instanced elements for the repeating bays.
const trim = 0xe9e8df,
  reveal = 0x293842,
  sand = 0xdfceb5,
  cement = 0xb5b4aa
const archProfile = new T.Shape()
archProfile.moveTo(-0.5, 0)
archProfile.bezierCurveTo(-0.48, 1.32, 0.48, 1.32, 0.5, 0)
archProfile.lineTo(0.5, 1.18)
archProfile.lineTo(-0.5, 1.18)
archProfile.closePath()
const arch = new T.ExtrudeGeometry(archProfile, { depth: 1, bevelEnabled: false, curveSegments: 12 })

function arcade(p, w, stone, height = 3.3, depth = 1.8) {
  const count = Math.max(1, Math.round(w / 5.6)),
    bay = w / count
  box(p, glazing, 0, (height + 1.5) / 2, 0.1, w, height + 1.5, 0.21)
  for (let i = 0; i <= count; i++) {
    const x = i * bay - w / 2
    box(p, stone, x, height / 2, depth, 0.65, height, 0.82)
    box(p, trim, x, height - 0.04, depth, 0.84, 0.25, 0.94)
    if (i < count) mesh(p, arch, stone, x + bay / 2, height, depth - 0.42, bay + 0.02, 1.4, 0.84)
  }
  box(p, stone, 0, height + 1.86, depth / 2, w + 0.6, 0.46, depth + 1)
}
function curtain(p, w, h, bottom = 0, x = 0, z = 0.1) {
  const count = Math.max(1, Math.round(h / 3.7)),
    dy = h / count
  for (let i = 0; i < count; i++) {
    box(p, glazing, x, bottom + (i + 0.5) * dy, z, w, dy, 0.22)
    box(p, 0x415262, x, bottom + i * dy + 0.13, z + 0.11, w, 0.26, 0.12)
  }
}
function fins(p, w, h, pitch, thickness, depth, finish, bottom = 0, tilt = 0) {
  const n = Math.max(1, Math.round(w / pitch))
  for (let i = 0; i <= n; i++)
    box(
      p,
      finish,
      (w - thickness) * (i / n - 0.5),
      bottom + h / 2,
      depth / 2,
      thickness,
      h,
      depth,
    ).rotation.y = tilt
}
// At street level the thickness of the reveals matters. Build the masonry
// between windows, leaving the glass set back behind the lintel and sill.
function punched(p, w, floors, stone, pitch, width, height, start = 0, paired = false) {
  const count = Math.max(1, Math.round(w / pitch)),
    dx = w / count
  const hole = Math.min(dx * 0.8, width)
  const bottom = start * 3.72
  for (let f = start; f < floors; f++) {
    const y = 2.52 + 3.72 * f
    box(p, glazing, 0, y, 0.075, w - 0.22, height + 0.12, 0.16)
    const head = y - height / 2
    const sill = f === start ? bottom : y - 3.72 + height / 2
    box(p, stone, 0, (head + sill) / 2, 0.215, w, head - sill, 0.43)
    box(p, 0xb4aea1, 0, head, 0.225, w, 0.085, 0.52)
    if (f === floors - 1) box(p, stone, 0, y + height / 4 + 1.4, 0.215, w, 2.8 - height / 2, 0.43)
  }
  const h = (floors - start) * 3.72 + 1.6
  for (let j = 0; j <= count; j++) {
    const edge = j === 0 || j === count
    const x = j * dx - w / 2
    const bw = dx - hole
    box(
      p,
      stone,
      x + (j === 0 ? bw / 4 : j === count ? -bw / 4 : 0),
      bottom + h / 2,
      0.207,
      edge ? bw / 2 : bw,
      h,
      0.43,
    )
    if (paired && j < count) box(p, stone, x + dx / 2, bottom + h / 2, 0.2, 0.34, h, 0.4)
  }
}

function ribbons(p, w, floors, stone, opening, projection, start = 0) {
  for (let f = start; f < floors; f++) {
    const y = 2.52 + 3.72 * f
    box(p, glazing, 0, y, 0.1, w, opening, 0.22)
    box(p, stone, 0, y + 1.86, 0.15, w, 3.74 - opening, projection)
    box(p, 0x797972, 0, y + opening / 2, 0.16, w, 0.12, projection + 0.03)
    box(p, trim, 0, y - opening / 2, 0.28, w, 0.13, projection * 0.78)
  }
}

const housing = {
  UH: [3.84, 1.54, 1.69],
  EH: [3.57, 1.69, 1.68],
  LH: [3.83, 1.51, 1.92],
  PH: [3.48, 1.55, 1.8],
  PVH: [4.12, 2.63, 2.28],
  UA: [4.5, 2.12, 1.75],
}
function dorm(p, code, w, floors, stone) {
  const h = floors * 3.72 + 1.6
  const [pitch, win, tall] = housing[code]
  const lobby = w > 17 && code !== 'UA'
  punched(p, w, floors, stone, pitch, win, tall, lobby ? 1 : 0)
  if (lobby && (code === 'PH' || code === 'UH')) arcade(p, w, code === 'PH' ? 0xc78b6d : sand, 2.87, 1.12)
  else if (lobby) {
    curtain(p, w, 3.83)
    fins(p, w, 3.95, 5, 0.61, 1.28, stone)
    box(p, code === 'UH' ? 0xc37d67 : sand, 0, 4.1, 0.31, w, 0.87, 1.42)
  }
  if (code === 'LH' && w > 8) {
    const x = (w * 0.5 - 1.46) * Math.sign(Math.cos(p.rotation.y + 0.1))
    box(p, 0xb46546, x, h / 2, 0.35, 2.93, h + 1.1, 1.14)
  }
  if (code === 'EH' || code === 'UH' || code === 'PVH') {
    for (const side of [-1, 1])
      box(p, code === 'PVH' ? sand : trim, side * (w / 2 - 0.59), h / 2, 0.28, 1.18, h, 0.72)
  }
  if (code === 'UA') box(p, trim, 0, h - 0.3, 0.3, w + 0.34, 0.42, 1.52)
}

const services = new Set([
  'W10',
  'W10A',
  'W10C',
  'W01C',
  'W01',
  'W03',
  'DC',
  'WSTC',
  'SAAC',
  'SC',
  'FIUS',
  'BBS',
  'AS',
  'CCLC',
  'Annex',
])
function service(p, code, w, stone, i) {
  const sports = ['FIUS', 'BBS', 'SC', 'SAAC'].includes(code)
  const dark = sports ? navy : code === 'W10' ? 0x355c81 : code === 'AS' ? 0xaf3432 : 0x888b86
  box(p, dark, 0, 5.19, 0.21, w + 0.34, 0.35, 0.98)
  box(p, 0xaba79d, 0, 0.31, 0.12, w, 0.62, 0.25)
  if (w < 6 || code === 'Annex') return
  if (code === 'SAAC' || code === 'W10' || code === 'W03' || code === 'W01C') {
    if (w > 10) {
      const awning = code === 'W03' ? 0x436f63 : 0x385c81
      const length = code === 'W03' ? w : Math.min(7.8, w * 0.7)
      if (code === 'W01C') {
        box(p, stone, w * 0.32, 3.51, 0.31, 4.6, 7.02, 1.42)
        box(p, reveal, w * 0.32, 5.46, 1.08, 1.66, 1.72, 0.21)
      }
      box(p, glazing, 0, 1.58, 0.11, 2.64, 3.17, 0.24)
      box(p, awning, 0, 3.53, 1.12, length, 0.3, 2.58).rotation.x = 0.18
      if (w > 18) for (const side of [-1, 1]) box(p, glazing, side * w * 0.34, 2.38, 0.12, 2.36, 1.44, 0.31)
      if (code === 'W03') for (let x = 2; x < w; x += 7) box(p, cement, x - w / 2, 1.7, 2.1, 0.11, 3.4, 0.11)
    }
  } else if (code === 'W01' || sports) {
    if (i > 3) return
    const bays = Math.floor(w / 6.7)
    for (let j = 0; j < bays; j++) {
      const x = w * ((j + 0.5) / bays - 0.5)
      box(p, reveal, x, 1.84, 0.09, 3.38, 3.68, 0.24)
      if (sports) {
        box(p, glazing, x, 2.52, 0.24, 3.22, 2.04, 0.14)
        box(p, navy, x, 0.78, 0.3, 3.31, 1.55, 0.19)
        box(p, white, x, 1.46, 0.52, 3.48, 0.12, 0.83)
      } else for (let k = 0; k < 8; k++) box(p, 0xc0c2be, x, 0.24 + 0.45 * k, 0.24, 3.21, 0.416, 0.13)
    }
  } else if (code === 'AS') {
    for (const side of [-1, 1])
      box(p, side > 0 ? navy : 0xdfb62b, w * 0.32 * side, 7.03, 0.12, w * 0.18, 3.76, 0.24)
    box(p, glazing, 0, 1.95, 0.11, w * 0.64, 3.87, 0.24)
  } else if (code === 'DC') {
    punched(p, w, 1, stone, 4.3, 1.48, 3.52)
    fins(p, w, 4.67, 4.3, 0.21, 0.89, 0xab9474)
  } else {
    punched(p, w, 1, stone, 4.4, 1.89, 1.63)
    box(p, trim, 0, 3.64, 0.42, w, 0.14, 1.17)
    if (code === 'CCLC' || code === 'W10C') {
      box(p, code === 'CCLC' ? 0xbe5655 : 0x889ca6, 0, 3.54, 0.95, w, 0.23, 1.97).rotation.x = 0.13
      fins(p, w, 3.42, 5, 0.15, 1.66, trim)
    }
  }
}

function labs(p, code, w, floors, h, stone) {
  if (code === 'AHC1') {
    punched(p, w, floors, stone, 6.3, 4.52, 2.22, 0, true)
    for (let i = 0; i < floors; i++) box(p, cement, 0, 4.13 + i * 3.72, 0.46, w, 0.12, 0.12)
  } else if (code === 'AHC2') {
    ribbons(p, w, floors, stone, 1.85, 1.12)
    const blade = Math.min(6.7, w * 0.38)
    box(p, trim, w / 2 - blade * 0.5, h / 2, 0.57, blade, h + 1.4, 1.85)
    curtain(p, Math.min(3.2, w * 0.35), h - 0.6, 0, w / 2 - blade - 1.1, 0.86)
  } else if (code === 'AHC3') {
    ribbons(p, w, floors, stone, 1.8, 1.24)
    if (w > 13) fins(p, w, h, 16, 1.31, 1.26, stone)
  } else if (code === 'AHC4') {
    curtain(p, w, h - 1)
    if (p.position.x < 1325) {
      // Perforated sun screen on the west third.
      fins(p, w, h - 4, 1.12, 0.61, 0.91, trim, 4)
      for (let y = 4; y < h; y += 1.12) box(p, trim, 0, y, 0.66, w, 0.59, 0.56)
    } else {
      fins(p, w, h, 17, 0.53, 0.87, trim)
      for (const y of [4.07, h - 0.46]) box(p, white, 0, y, 0.57, w + 0.17, 1.32, 1.4)
    }
  } else if (code === 'AHC5') {
    ribbons(p, w, floors, stone, 2.19, 1.24)
    fins(p, w, h, Math.abs(Math.sin(p.rotation.y)) > 0.6 ? 2.2 : 8, 0.24, 1.25, trim, 0, 0.17)
    if (w > 22) curtain(p, w * 0.19, h, 0, w * 0.19, 1.32)
  } else if (code === 'CASE') {
    curtain(p, w, h - 1.3)
    for (let i = 1; i <= floors; i++) {
      const y = i * 3.72
      box(p, stone, 0, y, 0.69, w, 0.88, 1.96)
      box(p, 0x666765, 0, y - 0.47, 0.64, w, 0.14, 1.99)
      for (let k = 0; k < 3; k++) box(p, 0x6b7374, 0, y + 0.69 + 0.33 * k, 1.62, w, 0.078, 0.09)
    }
    fins(p, w, h, 7.83, 0.51, 1.71, cement)
    if (w > 16) {
      const louver = group(p, -w * 0.345, 0, 1.7)
      fins(louver, w * 0.3, h, 0.45, 0.16, 0.6, 0x343b3d, 0, 0.34)
    }
  } else if (code === 'INV1') {
    curtain(p, w, h - 4.25, 4.25)
    fins(p, w, h - 4.1, 1.85, 0.156, 0.9, trim, 4.1, 0.42)
    box(p, trim, 0, 4.27, 0.52, w, 0.45, 1.41)
    if (w > 10) {
      curtain(p, w * 0.69, 4.12)
      fins(p, w, 4.12, 8, 0.57, 1.12, white)
    }
  } else if (code === 'ACC') {
    curtain(p, w, h - 0.6)
    fins(p, w, h, 2.5, 0.28, 1.62, white)
    box(p, white, 0, h - 0.11, 0.39, w + 0.46, 0.64, 2.88)
  } else if (code === 'OE') {
    ribbons(p, w, floors, stone, 1.67, 2.77)
    fins(p, w, h, 6.28, 0.62, 1.68, stone)
    for (let f = 0; f < floors; f++)
      for (let j = 0; j < 4; j++) box(p, 0x656561, 0, 1.93 + 3.72 * f + j * 0.23, 0.92, w, 0.08, 0.21)
  } else if (code === 'CP') {
    punched(p, w, floors, stone, 4.68, 2.54, 1.78)
    if (w > 16) curtain(p, 5.3, h - 4.2, 4.2, 0, 0.57)
  }
}

export function frontage(p, code, w, floors, stone, i) {
  const h = floors * 3.72 + 1.6
  if (services.has(code)) return service(p, code, w, stone, i)
  if (housing[code]) return dorm(p, code, w, floors, stone)
  if (code.startsWith('AHC') || ['CASE', 'ACC', 'INV1', 'OE', 'CP'].includes(code))
    return labs(p, code, w, floors, h, stone)
  if (code === 'SASC' && Math.sin(p.rotation.y) > 0.43) {
    fins(p, w, h, 4.13, 0.39, 1.2, stone, 0, 0.34)
    box(p, cement, 0, 0.57, 0.15, w, 1.14, 0.39)
  } else if (code === 'WC') {
    curtain(p, w, h - 0.46)
    fins(p, w, h, 1.57, 0.1, 0.38, 0xc5d0cf)
    for (let j = 1; j <= 2; j++) box(p, trim, 0, 1.66 * j, 0.26, w, 0.09, 0.13)
  } else if (code === 'SIPA') {
    punched(p, w, floors, stone, 3.16, 1.5, 1.5, 1)
    curtain(p, w, 3.84)
    if (w > 17) fins(p, w, 4.25, 7, 0.69, 1.23, trim)
  } else if (code === 'LC') {
    ribbons(p, w, floors, stone, 2.05, 0.88, 1)
    curtain(p, w, 3.97)
    for (let f = 1; f < floors; f++)
      for (let j = 0; j < 5; j++) box(p, 0x999b98, 0, 1.82 + f * 3.72 + j * 0.31, 0.47, w, 0.14, 0.36)
    box(p, 0x315876, 0, 4.1, 0.69, w, 0.31, 2.18)
  } else if (code === 'RDB' || code === 'WPAC') {
    if (code === 'RDB') punched(p, w, floors, stone, 5.95, 3.79, 1.98, 1, true)
    if (w > 9) arcade(p, w, stone)
    else box(p, trim, 0, 4.83, 0.28, w, 0.39, 0.97)
    box(p, white, 0, h - 0.56, 0.42, w + 0.22, 0.37, 1.27)
  } else if (code === 'ZEB') {
    punched(p, w, floors, stone, 4.3, 2.24, 2.14, 1)
    box(p, sand, 0, 2.23, 0.13, w, 4.46, 0.63)
    box(p, trim, 0, 4.5, 0.3, w, 0.25, 0.76)
    if (w > 10) fins(p, w, 4.44, 5, 0.76, 1.14, trim)
  } else if (code === 'SHC') {
    const blue = p.position.z > 618
    box(p, blue ? 0x265982 : 0xb9775b, 0, 2.37, 0.14, w, 4.74, 0.38)
    curtain(p, w, 2.6, 4.67)
    fins(p, w, 8.5, 4.38, 0.75, 1.04, blue ? 0x205687 : stone)
    box(p, trim, 0, 7.43, 0.7, w + 0.32, 0.23, 1.73)
  } else if (code === 'BT') {
    for (const y of [1.52, 3.09, 4.61, 6.16, 7.68]) box(p, 0xb7a68f, 0, y, 0.04, w, 0.052, 0.11)
    const bays = Math.floor(w / 4.3)
    for (let j = 0; j < bays; j++) {
      const x = w * ((j + 0.5) / bays - 0.5)
      box(p, 0xb5a992, x, 3.12, 0.11, 2.25, 4.46, 0.26)
      box(p, 0x898f8b, x, 3.12, 0.21, 2.04, 4.23, 0.11)
      if (j % 4 === 0) {
        box(p, 0xd9a998, x, 3.68, 0.22, 0.33, 7.36, 0.63)
        cyl(p, reveal, x, 7.58, 0.14, 0.66, 0.22).rotation.x = Math.PI / 2
      }
    }
  } else if (code === 'VH') {
    for (let y = 1.14; y < h; y += 1.14) box(p, 0x92958f, 0, y, 0.04, w, 0.043, 0.12)
    if (w > 11) {
      const n = Math.floor(w / 8)
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        box(p, 0x555957, x, h * 0.5, 0.11, 3.12, h * 0.91, 0.22)
        for (let i = 0; i < 14; i++) box(p, 0x918e84, x, 0.93 + i * 0.8, 0.36, 3.16, 0.18, 0.5)
      }
    }
  } else if (code === 'CBC') {
    punched(p, w, floors, stone, 4.61, 1.38, 3.44)
    if (w > 15) {
      box(p, 0xb43728, w * 0.39, h / 2, 0.67, w * 0.22, h + 0.35, 1.58)
      box(p, 0xca923d, w * 0.39, 1.22, 1.53, w * 0.22, 2.44, 0.26)
    }
  } else if (code === 'RB') {
    punched(p, w, floors, stone, 4.72, 2.29, 2.22, 1)
    if (w > 9) arcade(p, w, stone, 2.73, 1.22)
    if (w > 20) curtain(p, w * 0.23, h - 0.22, 0, -w * 0.18, 1.47)
    if (w < 12) for (let f = 0; f < 4; f++) box(p, 0x616871, 0, 0.64 + f * 0.99, 0.18, w, 0.96, 0.53)
  } else if (code === 'DM') {
    ribbons(p, w, floors, trim, 1.39, 2.33, 1)
    box(p, stone, 0, 2.23, 0.14, w, 4.46, 0.43)
    box(p, trim, 0, 4.56, 0.4, w, 0.68, 1.94)
    if (w >= 8) for (let x = 1.7; x < w; x += 6.18) cyl(p, trim, x - w / 2, 2.28, 1.06, 0.43, 4.56)
  } else if (code === 'PC') {
    curtain(p, w, h - 2)
    fins(p, w, h, 3.26, 1.31, 1.63, stone)
    for (const y of [4.34, h - 2.12, h - 0.36]) box(p, stone, 0, y, 0.82, w + 0.28, 1.09, 1.76)
    if (w > 12) box(p, 0x5c5852, 0, h - 1.24, 0.67, w, 0.72, 0.24)
  } else if (code === 'MARC') {
    punched(p, w, floors, stone, 4.12, 1.96, 1.96, 1)
    curtain(p, w, 4.1)
    box(p, 0x163b58, 0, 4.32, 0.43, w, 1.22, 0.53)
    box(p, 0x163b58, 0, 8.29, 0.43, w, 0.82, 0.53)
  } else if (code === 'MANGO') {
    ribbons(p, w, floors, stone, 1.92, 0.92)
    fins(p, w, h, 7.83, 1.22, 0.72, stone)
    if (w > 21) {
      curtain(p, w * 0.29, h - 0.44, 0, 0, 0.84)
      for (let y = 4; y < h; y += 1.4) box(p, 0x49616c, 0, y, 1.12, w * 0.29, 0.16, 0.52)
    }
  } else if (code === 'GL') {
    if (w > 10 && Math.cos(p.rotation.y) < -0.7) arcade(p, w, stone, 4.9)
    punched(p, w, floors, stone, 4.8, 1.58, 2.74, 2)
    box(p, sand, 0, 7.25, 0.23, w, 0.85, 0.81)
  } else if (code === 'GC') {
    curtain(p, w, 4.6)
    box(p, 0x215392, 0, 4.72, 0.44, w, 0.32, 1.43)
    ribbons(p, w, floors, stone, 1.55, 1.16, 1)
    fins(p, w, h, 6.8, 1.26, 1.56, stone)
  } else if (code === 'WRC') {
    curtain(p, w, h - 2.43)
    fins(p, w, h - 1.86, 4, 0.23, 0.56, trim)
    box(p, 0xaa453a, 0, h - 2.21, 0.26, w, 0.53, 0.6)
  } else if (code === 'OBCC' || code === 'CFES') {
    box(p, cement, 0, 0.51, 0.12, w, 1.03, 0.31)
    if (w > 14) {
      box(p, navy, 0, 1.4, 0.17, 3.2, 2.8, 0.35)
      box(p, cement, 0, 3, 0.59, 3.61, 0.15, 1.66)
    }
  } else if (code === 'TDBC') {
    if (w > 7) fins(p, w, h, 3.62, 0.46, 0.92, trim)
    if (i === 0) curtain(p, w * 0.62, 5.7)
  } else if (code === 'PCA') {
    if (w > 15) {
      curtain(p, w, h - 1.3)
      fins(p, w, h, 1.12, 0.23, 0.83, 0x606766, 0, 0.31)
      for (const y of [4.04, 8.1, h - 0.8]) box(p, trim, 0, y, 0.42, w, 0.57, 1.17)
    }
  } else if (code === 'TWR') {
    ribbons(p, w, 1, stone, 2.25, 1.18)
  } else if (code === 'NOAA') {
    box(p, glazing, 0, 2.56, 0.12, w * 0.72, 1.86, 0.25)
    fins(p, w, h, 6.5, 0.34, 0.62, stone)
    box(p, cement, 0, h - 0.5, 0.21, w, 0.36, 0.62)
  } else if (code === '22A') {
    box(p, 0x789092, 0, h * 0.67, 0.14, w, 0.87, 0.38)
    box(p, 0xd4cab7, 0, h * 0.36, 0.14, w, 0.22, 0.38)
    if (w > 12) box(p, cement, 0, 2, 0.09, 3, 4, 0.22)
  } else if (code === 'RH') {
    if (i < 2) punched(p, w, floors, stone, 5.28, 1.62, 1.93)
    box(p, trim, 0, h - 0.25, 0.2, w + 0.18, 0.43, 0.8)
  } else if (code === 'ASTRO') {
    box(p, stone, 0, h - 0.35, 0.24, w, 0.56, 0.88)
  } else {
    curtain(p, w, h - 0.84)
    fins(p, w, h, code === 'GC' ? 6.8 : 4.72, code === 'SASC' ? 0.38 : 1.15, 1.13, stone)
    for (let j = 1; j <= floors; j++) box(p, stone, 0, 3.72 * j, 0.21, w, 0.62, 0.89)
  }
}
