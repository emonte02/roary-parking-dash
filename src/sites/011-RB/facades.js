import * as T from 'three'
import { box, label, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { center, stairAxis } from './plan.js'
import { landing } from './approaches.js'

const buff = 0xe0cfb4,
  limestone = 0xeee7d9,
  reveal = 0x727d76
const frame = 0x29444a,
  rail = 0x899997
const quarter = Math.PI / 2
const stoneTrim = 0xbdb39d
const second = 6.62,
  third = 10.69

// The opening sits behind the four sides of the buff surround. Keep the
// offset vertical sash and high transom visible in the shadow of the head.
function windowBay(g, x, y, w = 1.54) {
  box(g, reveal, x, y, 0.06, w + 0.19, 1.83, 0.15)
  box(g, glazing, x, y, 0.136, w, 1.62, 0.065)
  mesh(g, labelPanel, frame, x - w * 0.24, y, 0.19, 0.064, 1.62)
  mesh(g, labelPanel, frame, x, y - 0.411, 0.191, w, 0.066)
  for (const s of [-1, 1]) {
    box(g, buff, x + s * (w / 2 + 0.24), y, 0.105, 0.34, 1.79, 0.23)
    box(g, buff, x, y + s * 0.997, 0.105, w + 0.82, 0.218, 0.23)
  }
}

function row(g, n, span, y) {
  const pitch = span / n
  box(g, frame, 0, y + 1.13, 0.07, span, 0.052, 0.19)
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * pitch
    windowBay(g, x, y)
    if (i === 0) continue
    mesh(g, labelPanel, buff, x - pitch / 2, y - 1.36, 0.023, 0.46, 0.53)
    mesh(g, labelPanel, 0x567687, x - pitch / 2, y - 1.36, 0.052, 0.15, 0.15)
  }
}

function doors(g, x, y, w = 1.95, trim = frame) {
  const h = y + 1.21
  box(g, trim, x, h, 0.087, w + 0.22, 2.42, 0.22)
  box(g, glazing, x, h - 0.04, 0.213, w, 2.25, 0.083)
  box(g, frame, x, h - 0.032, 0.263, 0.075, 2.29, 0.06)
  box(g, rail, x, y + 0.13, 0.267, w, 0.12, 0.05)
  for (const side of [-1, 1]) box(g, rail, x + side * 0.145, y + 1.06, 0.326, 0.044, 0.52, 0.067)
}

// Original low-relief composition for the two shaded recesses. One
// continuous sweep of copper facets under a green field per arcade.
function inlay(g) {
  const points = [],
    colors = []
  const palette = [0x432c25, 0x955633, 0x91442d, 0x315056, 0x1f403f]
  function seam(i, j) {
    const arc = Math.cos(i * 0.41 - 0.4) * 0.68
    const y = [0.98, 1.65 + arc * 0.68, 2.24 + arc, 3.04 + arc, 3.61 + arc * 0.66, 4.34][j]
    return [(i - 8) * 1.14 + (i === 0 || i === 16 ? 0 : 0.26 * Math.sin(j * 2 + i)), y, 0.12 + 0.015 * j]
  }
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 5; j++) {
      const a = seam(i, j),
        b = seam(i + 1, j),
        c = seam(i + 1, j + 1),
        d = seam(i, j + 1)
      points.push(...a, ...b, ...c, ...a, ...c, ...d)
      for (const k of [0, 1]) {
        const color = new T.Color(palette[j]).multiplyScalar(0.86 + 0.24 * Math.sin(i * 3 + j + k * 2))
        for (let m = 0; m < 3; m++) colors.push(color.r, color.g, color.b)
      }
    }
  const art = new T.BufferGeometry()
  art.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  art.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  art.computeVertexNormals()
  mesh(g, art, new T.MeshLambertMaterial({ vertexColors: true }), 0, 0, 0)
}

// Square reveals above the six segmental arches. Bronze letters appear
// twice, immediately alongside the two returns of the curtain wall.
function front(g, side) {
  const wing = face(g, center + side * 22.9, 0, Math.PI)
  for (const y of [second, third]) row(wing, 9, 27.8, y)
  box(wing, 0xcfc5ae, 0, 13.47, 0.09, 27.86, 0.99, 0.19)
  box(wing, limestone, 0, 13.99, 0.11, 27.98, 0.13, 0.31)
  label(wing, 'RYDER BUSINESS BUILDING', side * 10, 4.63, 0.155, 7.21, 0.48, 0, null, '#604234')
  const inner = face(g, center + side * 18.2, 2.78, Math.PI)
  box(inner, 0x827e72, 0, 2.5, 0.033, 18.46, 3.82, 0.086)
  box(inner, 0x51483f, 0, 0.79, 0.082, 18.42, 0.32, 0.1)
  inlay(inner)
  if (side > 0) doors(face(inner, -0.3, 0.1), 0, landing)
  for (let i = -2; i <= 2; i++) box(inner, 0xffeec7, i * 3.06, 4.426, 1.58, 0.64, 0.08, 0.18)
}

export function glassEntry(g, side) {
  const w = 10.75
  box(g, glazing, 0, 6.97, 0.04, w, 12.7, 0.1)
  box(g, 0x243c42, 0, 13.21, 0.12, 10.82, 0.65, 0.3)
  for (let i = 0; i <= 8; i++) {
    const x = w * (i / 8 - 0.5)
    if (x * side < -5) continue
    box(g, frame, x, 6.76, 0.139, i % 2 ? 0.059 : 0.096, 12.35, 0.12)
  }
  for (let i = 2; i < 8; i++) box(g, frame, 0, landing + i * 1.53, 0.14, w, 0.079, 0.13)
  for (const y of [4.53, 8.62]) box(g, 0x204451, 0, y, 0.13, w, 0.19, 0.093)
  // On each face local +X points left when seen from the mall.
  doors(g, -side * 3.97, landing, 1.83, 0xbd9955)
}

function end(g, side) {
  const x = center + side * center
  const f = face(g, x, 0, side * quarter)
  for (const y of [second, third]) {
    for (const z of [3.54, 6.52, 9.48]) windowBay(f, -side * z, y, 1.19)
    if (side < 0) for (const z of [16.2, 19.45, 22.4]) windowBay(f, z, y, 1.23)
  }
  const span = side < 0 ? 25.3 : 16.25
  box(f, limestone, (-side * span) / 2, 13.94, 0.1, span, 0.19, 0.32)
  if (side > 0) {
    doors(f, -6.9, 0.03, 2.42)
    for (let i = 0; i < 9; i++) box(f, reveal, -3.29, 1.05 + i * 0.168, 0.091, 2.15, 0.089, 0.18)
    box(f, stoneTrim, -6.9, 2.72, 0.61, 3.52, 0.21, 1.22)
  }
  // Thin blue-gray bands continue around each curved end stair.
  const tip = face(g, x + side * 4.8, stairAxis, side * quarter)
  for (const s of [-1, 1]) {
    const returnFace = face(g, x + side * 2.4, stairAxis + 1.44 * s, s > 0 ? 0 : Math.PI)
    for (const y of [2.4, 6.45, 10.53]) {
      box(returnFace, glazing, 0, y, 0.03, 4.75, 1.3, 0.091)
      box(returnFace, frame, 0, y - 0.68, 0.1, 4.84, 0.1, 0.164)
      for (const u of [-1.2, 0, 1.2]) box(returnFace, rail, u, y, 0.12, 0.085, 1.37, 0.12)
    }
  }
  for (let j = 0; j < 8; j++) {
    const a = ((j - 3.5) * Math.PI) / 8
    const panel = face(tip, 1.456 * Math.sin(a), 1.456 * Math.cos(a), a)
    for (const y of [2.4, 6.45, 10.53]) {
      box(panel, glazing, 0, y, 0, 0.58, 1.29, 0.095)
      box(panel, frame, 0, y - 0.69, 0.027, 0.62, 0.12, 0.147)
      box(panel, rail, -0.285, y, 0.054, 0.058, 1.36, 0.094)
    }
  }
}

function south(g) {
  const west = face(g, 17, 25.3)
  for (const y of [second, third]) row(west, 11, 34, y)
  row(face(g, 54.45, 22.25), 9, 29.5, second)
  row(face(g, 54.45, 19.25), 9, 29.5, third)
  for (const [x, z, w, y] of [
    [17, 25.3, 34, 13.9],
    [54.45, 22.25, 29.5, 9.16],
    [54.45, 19.25, 29.5, 13.9],
    [71.4, 16.25, 4.4, 13.9],
  ]) {
    box(g, limestone, x, y, z, w, 0.33, 0.38)
    box(g, stoneTrim, x, y - 0.42, z, w, 0.076, 0.27)
  }
  doors(face(g, 3.12, 16), 0, 0.04)
  doors(face(g, 5, 22.17, -quarter), 0, 0.04, 1.81)
  for (const x of [12.35, 15.42, 18, 25.85, 28.95, 32.06]) windowBay(west, x - 17, 2, 1.16)
  for (const s of [-1, 1]) {
    const niche = face(g, 21.6 + s * 1.25, 24.05, (-s * Math.PI) / 4)
    doors(niche, 0, 0.035, 1.74)
  }
  const exit = face(g, 36.85, 20.1)
  box(exit, glazing, 0, 6.85, 0.043, 5.69, 13.57, 0.1)
  for (const x of [-2.76, -0.92, 0.92, 2.76]) box(exit, frame, x, 6.86, 0.119, 0.088, 13.59, 0.094)
  for (let j = 0; j <= 6; j++) box(exit, frame, 0, 1.94 * j + 0.36, 0.129, 5.73, 0.082, 0.132)
  for (const x of [-0.94, 0.94]) doors(exit, x, 0.036, 1.76)
  // The hall pushes past the two upper floor setbacks.
  for (const [x, z, w, a] of [
    [52, 30.05, 6.2, 0],
    [45, 26.15, 11.04, -Math.PI / 4],
    [59.05, 26.15, 11.1, Math.PI / 4],
  ]) {
    const panel = face(g, x, z, a)
    box(panel, limestone, 0, 4.54, 0, w + 0.1, 0.29, 0.31)
    box(panel, stoneTrim, 0, 0.42, 0.04, w, 0.81, 0.12)
    box(panel, reveal, 0, 3.7, 0.03, w, 0.087, 0.098)
    for (let i = -1; i <= 1; i++) box(panel, buff, i * w * 0.32, 2.14, 0.042, 0.2, 4.27, 0.16)
  }
}

export function facades(g) {
  for (const side of [-1, 1]) {
    front(g, side)
    end(g, side)
  }
  south(g)
}
