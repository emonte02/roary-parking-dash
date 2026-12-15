import { dmWalk } from './sites/CW1-CW1/plan.js'
import { dmArcade } from './sites/CW1-CW1/model.js'
import { libraryWalk } from './sites/CW2-CW2/plan.js'
import { libraryArcade } from './sites/CW2-CW2/model.js'
import { grahamWalk } from './sites/CW4-CW4/plan.js'
import { grahamArcade } from './sites/CW4-CW4/model.js'
import { goldWalk } from './sites/CW7-CW7/plan.js'
import { goldArcade } from './sites/CW7-CW7/model.js'
import { ryderWalk } from './sites/CW8-CW8/plan.js'
import { curvingWalk } from './sites/CW8-CW8/model.js'
import * as T from 'three'
import { batch, box, group, cyl, mesh, label, white, navy } from './art.js'
import { glazing } from './materials.js'
import {
  walks,
  bridges,
  greenBridge,
  parkviewBridge,
  greenDecks,
  greenWidth,
  medicineBridge,
  medicineDeck,
  deckHeight,
  healthBridge,
  bridgeDeck,
  galleryDeck,
  galleryOverlap,
  obscuresPlayer,
} from './passages.js'
import { studioCanopy } from './sites/CW3-CW3/model.js'
import { studioWalk } from './sites/CW3-CW3/plan.js'
import { clearForProp } from './route.js'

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

export function arcade(p, w, stone, height = 3.3, depth = 1.8, open = false) {
  const count = Math.max(1, Math.round(w / 5.6)),
    bay = w / count
  if (!open) box(p, glazing, 0, (height + 1.5) / 2, 0.1, w, height + 1.5, 0.21)
  for (let i = 0; i <= count; i++) {
    const x = i * bay - w / 2
    box(p, stone, x, height / 2, depth, 0.65, height, 0.82)
    box(p, trim, x, height - 0.04, depth, 0.84, 0.25, 0.94)
    if (i < count) mesh(p, arch, stone, x + bay / 2, height, depth - 0.42, bay + 0.02, 1.4, 0.84)
  }
  box(p, stone, 0, height + 1.86, depth / 2, w + 0.6, 0.46, depth + 1)
}
// Reuse the arcade profile without glazing the openings between buildings.
const builders = new Map([
  [dmWalk, dmArcade],
  [libraryWalk, libraryArcade],
  [grahamWalk, grahamArcade],
  [goldWalk, goldArcade],
])
function originalWalk(root, path, j) {
  const directions = path.slice(1).map(([x, z], i) => Math.atan2(z - path[i][1], x - path[i][0]))
  // Miter the rows of piers on the bisector for both square and angled
  // turns. The incoming leg builds the common post once at each corner.
  const bend = (i) => (i > 0 && i < directions.length ? Math.tan((directions[i] - directions[i - 1]) / 2) : 0)
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [X, Z] = path[i]
    const length = Math.hypot(X - x, Z - z)
    const span = group(root, (x + X) / 2, 0, (z + Z) / 2)
    span.rotation.y = -directions[i - 1]
    const arched = j === 0 || j === 5
    const height = arched ? 4.4 : 3.9
    const start = bend(i - 1),
      end = bend(i)
    // The incoming slab owns the square elbow. Shallow bends need
    // enough overlap at the outside edge to cover the corner post.
    function slab(color, y, h, width, extra) {
      const a = j === 0 && start ? width / 2 : -Math.max(Math.abs(start) * width, extra) / 2
      const b = Math.max(Math.abs(end) * width, extra) / 2
      box(span, color, (a + b) / 2, y, 0, length + b - a, h, width)
    }
    slab(0xdbcbb5, 0.033, 0.07, 4.12, 0.45)
    slab(trim, height, 0.38, 4.36, 0.55)
    slab(0xafa89c, height + 0.22, 0.12, 3.97, 0.26)
    for (const side of [-1, 1]) {
      const v = side * 1.69
      // The DM turn is also a diagonal shortcut across the inside
      // corner. Carry the arch across a splayed bay between two posts.
      const splayStart = j === 0 && i === 2 && side === -1
      const splayEnd = j === 0 && i === 1 && side === -1
      const setback = 1.56
      const left = -length / 2 + v * start + (splayStart ? setback : 0)
      const right = length / 2 - v * end - (splayEnd ? setback : 0)
      const posts = [left]
      function bays(to) {
        const from = posts.at(-1)
        const count = Math.max(1, Math.round((to - from) / (arched ? 4.85 : 6.25)))
        for (let n = 1; n <= count; n++) posts.push(from + ((to - from) * n) / count)
      }
      // The seam at the middle of CW1 has a pair of opposing piers.
      if (j === 0 && i === 2) bays(0)
      bays(right)
      if (splayStart) {
        const diagonal = group(span, left - setback / 2, 0, v - setback / 2)
        diagonal.rotation.y = -Math.PI / 4
        mesh(diagonal, arch, trim, 0, 2.91, -0.26, Math.SQRT2 * setback + 0.02, 1.23, 0.52)
        box(diagonal, trim, 0, height, 0, Math.SQRT2 * setback + 0.12, 0.38, 1.82)
      }
      for (const [k, u] of posts.entries()) {
        const a = span.rotation.y
        if (
          !(start && !splayStart && k === 0) &&
          clearForProp(
            span.position.x + Math.cos(a) * u + Math.sin(a) * v,
            span.position.z - Math.sin(a) * u + Math.cos(a) * v,
            0.54,
          )
        ) {
          box(span, trim, u, height / 2, v, 0.52, height, 0.52)
          box(span, sand, u, 0.41, v, 0.59, 0.82, 0.59)
        }
        if (arched && k < posts.length - 1) {
          const step = posts[k + 1] - u
          mesh(span, arch, trim, u + step / 2, 2.91, v - 0.26, step + 0.02, 1.23, 0.52)
        }
      }
    }
  }
}

export function passages(root, scene) {
  for (const [j, path] of walks.entries()) {
    if (path === ryderWalk) {
      curvingWalk(root)
      continue
    }
    if (path === studioWalk) {
      studioCanopy(root)
      continue
    }
    const build = builders.get(path)
    if (build) build(root, path, originalWalk)
    else originalWalk(root, path, j)
  }
  const spans = bridges.map(([[x, z], [X, Z]], index) => {
    const length = Math.hypot(X - x, Z - z)
    const link = group(scene, (x + X) / 2, deckHeight(bridges[index]), (z + Z) / 2)
    link.rotation.y = Math.atan2(z - Z, X - x)
    if (bridges[index] === parkviewBridge) {
      parkviewLounge(link, length)
      batch(link)
      return link
    }
    if (bridges[index] === greenBridge) {
      greenSchoolLinks(link, length)
      batch(link)
      return link
    }
    if (bridges[index] === healthBridge) {
      healthSpan(link, length)
      batch(link)
      return link
    }
    if (bridges[index] === medicineBridge) {
      medicalSpan(root, link, length)
      batch(link)
      return link
    }
    box(link, glazing, 0, 1.83, 0, length, 3.48, 3.45)
    for (const y of [0, 3.67]) box(link, trim, 0, y, 0, length + 0.2, 0.41, 3.99)
    const n = Math.ceil(length / 3.12)
    for (let i = 0; i <= n; i++) {
      const x = length * (i / n - 0.5)
      box(link, trim, x, 1.83, 0, 0.14, 3.57, 3.67)
      if (i < n)
        box(
          link,
          0xb5c2c3,
          x + length / (2 * n),
          1.84,
          0,
          0.16,
          Math.hypot(length / n, 3.45),
          3.56,
        ).rotation.z = (i % 2 ? 1 : -1) * Math.atan2(length / n, 3.45)
    }
    batch(link)
    return link
  })
  return (camera, player) => {
    for (let i = 0; i < spans.length; i++) spans[i].visible = !obscuresPlayer(bridges[i], camera, player)
  }
}

// The walls are recessed behind four pairs of white trusses. Expose
// the steel along both sides and continue the soffit into the two wings.
function parkviewLounge(link, length) {
  const shell = 0xeeeae1
  // The west end has a hidden bearing inside the deep window return.
  const step = (length - 1.4) / 8
  box(link, 0xb5a592, 0, -0.315, 0, length, 0.57, 8.34)
  box(link, shell, 0, 6.32, 0, length, 0.56, 8.4)
  box(link, glazing, 0, 3, 0, length, 6.16, 7.4)
  for (const side of [-1, 1]) {
    for (const h of [0, 6.01]) box(link, shell, 0, h, side * 4, length, 0.32, 0.4)
    for (const y of [1.12, 4.79]) box(link, 0x96a5a5, 0, y, side * 3.72, length, 0.06, 0.045)
    for (let i = 0; i <= 16; i++) {
      const x = 0.7 + step * (i / 2 - 4)
      box(link, 0xb8c4c5, x, 3, side * 3.72, 0.073, 5.95, 0.055)
      if (i % 4 === 0) box(link, shell, x, 3, side * 3.96, 0.24, 5.88, 0.37)
      if (i < 16 && i % 2 === 0)
        box(link, 0xe3e2dc, x + step / 2, 3, side * 3.945, 0.23, Math.hypot(5.91, step), 0.28).rotation.z =
          (i % 4 ? -1 : 1) * Math.atan2(step, 5.91)
    }
  }
}

// The exposed stretch is shorter than the full bearing at the chamfer.
// Align the four piers with the window pairs, leaving the east approach
// open between them. The piers stay in the collision model at grade.
function medicalSpan(root, link, length) {
  const [x, north] = medicineBridge[0]
  const middle = north + length / 2
  const concrete = 0xd6d6d0
  box(link, concrete, 0, 1.98, 0, length + 0.52, 4.4, 4)
  box(link, 0xa2a29c, 0, 4.2, 0, length, 0.05, 3.9)
  for (const z of [405.84, 410.3, 414.76, 419.22]) {
    box(root, concrete, x + 1.65, medicineDeck / 2, z, 0.49, medicineDeck, 0.43)
    box(link, concrete, z - middle, -0.39, 0, 0.43, 0.54, 3.91)
  }
  for (const side of [-1, 1]) {
    // Each pane has an inset frame, a projecting sill and a horizontal
    // transom. A single last light meets the north stair tower.
    for (const z of [405.18, 406.99, 409.15, 411.45, 413.61, 415.91, 418.07]) {
      const u = z - middle
      box(link, 0xb6b8b6, u, 2, 2.018 * side, 1.77, 1.86, 0.064)
      box(link, glazing, u, 2, 2.055 * side, 1.57, 1.74, 0.032)
      box(link, 0x617779, u, 1.71, 2.083 * side, 1.61, 0.074, 0.057)
      box(link, trim, u, 1.07, 2.052 * side, 1.82, 0.083, 0.21)
    }
    for (const y of [4.36, 4.62, 4.87, 5.12, 5.34]) box(link, trim, 0, y, side * 1.92, length, 0.048, 0.061)
    for (let j = 0; j <= 11; j++)
      box(link, trim, length * (j / 11 - 0.5), 4.78, side * 1.92, 0.08, 1.18, 0.085)
  }
}

// AHC4 meets the open second-storey gallery of AHC3.
// Level ends seat on the two slabs. Interpolate the measured game grades
// over the middle of the span and keep all supports above the paths.
function healthSpan(link, length) {
  const end = length - galleryOverlap
  const fall = galleryDeck - bridgeDeck
  const stations = [
    [-0.12, 0],
    [5, 0],
    [end - 2.7, fall],
    [end, fall],
  ]
  const center = length / 2
  function member(a, b, y, z, h, d, color) {
    const rise = b[1] - a[1],
      run = b[0] - a[0]
    const beam = box(
      link,
      color,
      (a[0] + b[0]) / 2 - center,
      y + (a[1] + b[1]) / 2,
      z,
      Math.hypot(run, rise) + 0.016,
      h,
      d,
    )
    beam.rotation.z = Math.atan2(rise, run)
  }
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i]
    member(a, b, 0, 0, 0.41, 3.94, trim)
    for (const side of [-1, 1]) {
      member(a, b, 0.74, side * 1.78, 1.04, 0.1, 0x79a7ac)
      member(a, b, 1.3, side * 1.78, 0.084, 0.16, reveal)
      const count = Math.ceil((b[0] - a[0]) / 1.68)
      for (let j = 0; j < count; j++) {
        const t = j / count
        box(
          link,
          cement,
          a[0] + (b[0] - a[0]) * t - center,
          0.74 + a[1] + (b[1] - a[1]) * t,
          side * 1.84,
          0.071,
          1.16,
          0.092,
        )
      }
    }
  }
  // The narrow pale roof continues across the garden, resting on paired
  // columns. Keep an open mouth at the low end so no railing crosses it.
  const roofA = [0, 0],
    roofB = [end, -0.36]
  member(roofA, roofB, 3.61, 0, 0.24, 3.98, trim)
  for (const side of [-1, 1]) member(roofA, roofB, 3.45, side * 1.81, 0.13, 0.14, cement)
  for (let j = 0; j <= 5; j++) {
    const position = 2 + (j * (end - 3)) / 5
    const y = fall * Math.min(1, Math.max(0, (position - 5) / (end - 7.7)))
    const top = 3.52 - (0.36 * position) / end
    for (const side of [-1, 1])
      box(link, trim, position - center, (top + y) / 2, side * 1.78, 0.19, top - y, 0.19)
  }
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
  if (w < 6) return
  if (code === 'Annex') {
    if (i < 2 && w > 12) {
      box(p, 0x77838a, 0, 1.64, 0.1, 3.58, 3.28, 0.23)
      box(p, trim, 0, 3.48, 0.46, 4.12, 0.26, 1.04)
      for (let j = 0; j < 6; j++) box(p, 0x969ea0, 0, 0.29 + j * 0.53, 0.23, 3.44, 0.45, 0.08)
    }
    return
  }
  if (code === 'SAAC' && Math.cos(p.rotation.y) > 0.8) {
    curtain(p, 5.34, 3.33)
    box(p, navy, 0, 3.95, 0.36, 8.72, 0.88, 0.76)
    label(p, 'STUDENT ATHLETE ACADEMIC CENTER', 0, 3.95, 0.76, 8.5, 0.71, 0, null)
    for (const x of [-w / 2 + 1.52, w / 2 - 1.52]) box(p, 0x35414a, x, 2.75, 0.17, 3.06, 5.5, 0.52)
    return
  }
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
  if (code === 'INV1') {
    curtain(p, w, h - 4.25, 4.25)
    fins(p, w, h - 4.1, 1.85, 0.156, 0.9, trim, 4.1, 0.42)
    box(p, trim, 0, 4.27, 0.52, w, 0.45, 1.41)
    if (w > 10) {
      curtain(p, w * 0.69, 4.12)
      fins(p, w, 4.12, 8, 0.57, 1.12, white)
    }
  } else if (code === 'OE') {
    ribbons(p, w, floors, stone, 1.67, 2.77)
    fins(p, w, h, 6.28, 0.62, 1.68, stone)
    for (let f = 0; f < floors; f++)
      for (let j = 0; j < 4; j++) box(p, 0x656561, 0, 1.93 + 3.72 * f + j * 0.23, 0.92, w, 0.08, 0.21)
  } else if (code === 'CP') {
    punched(p, w, floors, stone, 4.68, 2.54, 1.78)
    if (w > 45 && Math.cos(p.rotation.y) > 0.9) {
      // Red door reveals and the curved glazed bay above the entrance.
      box(p, sand, 0, 2.49, 0.55, 14.9, 4.98, 1.25)
      for (const x of [-4.3, 0, 4.3]) {
        box(p, 0x9c3028, x, 1.86, 1.24, 3.88, 3.72, 0.31)
        box(p, glazing, x, 1.72, 1.43, 3.19, 3.44, 0.19)
        box(p, 0xaf2922, x, 1.72, 1.57, 0.18, 3.44, 0.2)
      }
      label(p, 'CHEMISTRY & PHYSICS', 0, 4.42, 1.23, 9.24, 0.81, 0, null, '#283342')
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.21
        const facet = group(p, 5.8 * Math.sin(a), 0, 5.8 * Math.cos(a) - 3.6)
        facet.rotation.y = a
        curtain(facet, 1.26, h - 5.7, 5)
        for (let f = 0; f <= 4; f++) box(facet, trim, 0, 5.07 + f * 3.72, 0.21, 1.38, 0.51, 0.44)
      }
    }
  }
}

export function frontage(p, code, w, floors, stone, i) {
  const h = floors * 3.72 + 1.6
  if (services.has(code)) return service(p, code, w, stone, i)
  if (housing[code]) return dorm(p, code, w, floors, stone)
  if (['INV1', 'OE', 'CP'].includes(code)) return labs(p, code, w, floors, h, stone)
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
  } else if (code === 'SIPA2') {
    curtain(p, w, h - 0.74)
    for (let f = 1; f <= floors; f++) {
      const y = 3.72 * f
      box(p, trim, 0, y, 0.88, w, 0.49, 2.16)
      box(p, 0x7d888d, 0, y - 0.27, 1.92, w, 0.08, 0.1)
      if (f < floors) box(p, 0x80949a, 0, y + 1.23, 1.84, w, 0.08, 0.11)
    }
    fins(p, w, h, 6.55, 0.46, 1.83, trim)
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
    // The long upper walls sit above a glazed and shaded ground floor.
    curtain(p, w, 4.06)
    fins(p, w, 4.12, 6.4, 0.36, 1.29, cement)
    box(p, trim, 0, 4.16, 0.6, w, 0.38, 1.88)
    if (w < 25) {
      box(p, 0xb63e2b, 0, (h + 4.31) / 2, 0.33, w, h - 4.31, 0.76)
      box(p, 0xe59d40, 0, 4.83, 0.73, w, 1.11, 0.16)
      if (w > 11) curtain(p, w * 0.24, h - 4.85, 4.41, w * 0.19, 0.75)
    } else {
      const count = Math.round(w / 3.7)
      for (let j = 0; j < count; j++) {
        const x = ((j + 0.5) / count - 0.5) * w
        const tall = (j + i) % 5 < 2
        const y = tall ? 8.33 : 6.41 + 3.02 * (j % 2)
        box(p, glazing, x, y, 0.085, tall ? 0.67 : 1.17, tall ? 6.56 : 1.74, 0.22)
        box(p, 0xbdb4a4, x - w / count / 2, 8.51, 0.04, 0.04, 8.19, 0.09)
      }
    }
  } else if (code === 'RB') {
    punched(p, w, floors, stone, 4.72, 2.29, 2.22, 1)
    if (w > 9) arcade(p, w, stone, 2.73, 1.22)
    if (w > 20) for (const y of [4.3, 8.16, 12.12]) box(p, 0x6a8699, 0, y, 0.47, w, 0.26, 0.61)
    if (w < 12) for (let f = 0; f < 4; f++) box(p, 0x616871, 0, 0.64 + f * 0.99, 0.18, w, 0.96, 0.53)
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
  } else if (code === 'PCA-red' || code === 'PCA-yellow') {
    const red = code === 'PCA-red'
    const tiles = red ? [0xb73430, 0xcd4439, 0xe05a40, 0xdb6647] : [0xf4ab22, 0xfac536, 0xd57321, 0xf5b329]
    const count = Math.ceil(w / 0.61)
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) / count - 0.5) * w
      const k = (j * 11 + Math.floor(j / 3) + i) % tiles.length
      box(p, tiles[k], x, h / 2, 0.08, w / count - 0.025, h, 0.18)
      if (!red && j % 3 === 0) box(p, 0xd45c29, x, 2.1 + ((j * 7) % 9), 0.19, 0.51, 0.52, 0.07)
    }
    if (w > 9) {
      for (const y of [3.71, 8.33]) {
        const width = w * (red ? 0.84 : 0.52)
        box(p, 0x672c26, 0, y, 0.23, width + 0.2, 1.56, 0.3)
        box(p, glazing, 0, y, 0.4, width, 1.34, 0.13)
        box(p, trim, 0, y + 0.89, 0.35, w + 0.34, 0.22, 1.11)
      }
    }
  } else if (code === 'PCA') {
    if (w > 35) {
      curtain(p, w, h - 1.3)
      fins(p, w, h, 1.12, 0.23, 0.83, 0x606766, 0, 0.31)
      for (const y of [4.04, 8.1, h - 0.8]) box(p, trim, 0, y, 0.42, w, 0.57, 1.17)
    } else if (w > 12 && Math.sin(p.rotation.y) < -0.8) {
      box(p, 0xf0eee4, 0, h / 2, 0.12, w, h, 0.48)
      label(p, 'PAUL L. CEJAS', 0, 5.48, 0.39, w * 0.77, 1.09, 0, null, '#26334a')
      label(p, 'SCHOOL OF ARCHITECTURE', 0, 4.62, 0.39, w * 0.77, 0.64, 0, null, '#26334a')
    }
  } else if (code === 'TWR') {
    ribbons(p, w, 1, stone, 2.25, 1.18)
  } else if (code === 'NOAA' && w > 27 && Math.cos(p.rotation.y) < -0.85) {
    curtain(p, w - 5, 3.72)
    for (let x = -12; x <= 12; x += 4) cyl(p, trim, x, 2.35, 2.49, 0.38, 4.7)
    box(p, trim, 0, 4.64, 1.49, 26.62, 0.66, 3.76)
    box(p, navy, 0, 5.01, 3.31, 19, 1.24, 0.22)
    label(p, 'NATIONAL HURRICANE CENTER', 0, 5.01, 3.46, 17.86, 1.11, 0, null)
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
  } else {
    curtain(p, w, h - 0.84)
    fins(p, w, h, 4.72, code === 'SASC' ? 0.38 : 1.15, 1.13, stone)
    for (let j = 1; j <= floors; j++) box(p, stone, 0, 3.72 * j, 0.21, w, 0.62, 0.89)
  }
}

// The West Wing stair is visible through the four open links. Keep the
// beams flush with the chamfer and the walking surfaces level with each door.
function greenSchoolLinks(link, length) {
  const rail = 0xa7afb0
  for (const top of greenDecks) {
    const y = top - greenDecks[0]
    box(link, 0xd4c7b8, 0, y - 0.14, 0, length, 0.28, greenWidth)
    for (const side of [-1, 1]) {
      const z = side * (greenWidth / 2 - 0.055)
      box(link, 0xe8dfce, 0, y - 0.055, z, length, 0.24, 0.17)
      for (const h of [0.25, 0.49, 0.73, 1.04])
        box(link, rail, 0, y + h, z, length, h > 1 ? 0.073 : 0.025, 0.055)
      for (const x of [-0.75, 0, 0.75]) box(link, rail, x, y + 0.52, z, 0.056, 1.04, 0.056)
    }
  }
}
