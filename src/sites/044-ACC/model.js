import { arrival } from './arrival.js'
import * as T from 'three'
import { box, cyl, group, label, mesh } from '../../art.js'
import { face, mass, windowGrid } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { ACC, link, stair } from './plan.js'

const ivory = 0xf6f5ed,
  pearl = 0xe6e4dc,
  frame = 0xb9c5c6,
  seal = 0x617579
const warm = 0xb1a99c,
  dark = 0x514f4b,
  blue = 0x143479
const half = Math.PI / 2

// Four runs of the pierced blue screen. Scatter openings at a stable
// density and leave real views of the stair through the perforations.
let wrap
function screen() {
  if (wrap) return wrap
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')
  const ink = ctx.createLinearGradient(0, 0, 0, 512)
  ink.addColorStop(0, '#1045c9')
  ink.addColorStop(1, '#082087')
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, 512, 512)
  ctx.fillStyle = '#122987'
  for (let i = 0; i < 4; i++) ctx.fillRect(i * 128, 0, 2, 512)
  let state = 44
  const jitter = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  ctx.globalCompositeOperation = 'destination-out'
  for (let row = 0; row < 33; row++)
    for (let col = 0; col < 24; col++) {
      if (jitter() < 0.32) continue
      ctx.beginPath()
      ctx.arc(
        ((col + 0.2 + jitter() * 0.6) * 512) / 24,
        ((row + 0.1 + jitter() * 0.8) * 512) / 33,
        2 + jitter() * 3.8,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.repeat.x = 4
  map.anisotropy = 4
  wrap = new T.MeshLambertMaterial({ map, alphaTest: 0.45, side: T.DoubleSide })
  return wrap
}

function drum(root) {
  const p = group(root, stair.x, 0, stair.z)
  const r = stair.radius
  mesh(p, new T.CylinderGeometry(r, r, 8.05, 48, 1, true, -1.85, Math.PI * 2 - 0.24), screen(), 0, 4.08, 0)
  cyl(p, ivory, 0, 3.82, 0, 2.34, 7.6)
  // The outside edge and treads show through the perforations. Leave
  // out the invisible rear, core and underside faces in this tight view.
  const steps = []
  for (let i = 0; i < 36; i++) {
    const point = (j, r, h) => [r * Math.sin((j * Math.PI) / 18), h, r * Math.cos((j * Math.PI) / 18)]
    const y = 0.38 + i * 0.204
    const a = point(i, 2.29, y),
      b = point(i, 3.82, y),
      c = point(i + 1, 3.82, y),
      d = point(i + 1, 2.29, y)
    const e = point(i, 3.82, y - 0.24),
      f = point(i + 1, 3.82, y - 0.24)
    steps.push(...a, ...b, ...c, ...a, ...c, ...d, ...e, ...f, ...c, ...e, ...c, ...b)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(steps, 3))
  geo.computeVertexNormals()
  mesh(p, geo, pearl, 0, 0, 0)
  box(p, pearl, -4.72, 4.1, 2.45, 3.56, 0.25, 2.4)
}

// The glass line is set behind the canopy. Mullion spacing continues
// past the sliding doorway on the floor above.
function entry(root) {
  const front = face(root, 1430.5, 82.55, half)
  windowGrid(front, 0, 6.67, 0.75, 28.12, 4.55, 16, 3, frame, 0.083)
  windowGrid(front, 0, 2, 0.025, 27.84, 3.83, 16, 2, seal, 0.095)
  const lobby = face(root, 1430.62, 85, half)
  for (const s of [-1, 1]) {
    box(lobby, glazing, s * 1.15, 1.43, 0.03, 2.27, 2.75, 0.11)
    box(lobby, ivory, s * 2.33, 1.48, 0.12, 0.13, 2.96, 0.13)
    box(lobby, frame, s * 1.16, 1.42, 0.11, 0.08, 2.77, 0.1)
    box(lobby, frame, s * 0.17, 1.29, 0.21, 0.04, 0.72, 0.08)
  }
  box(lobby, ivory, 0, 2.92, 0.15, 4.8, 0.16, 0.24)
  box(lobby, ivory, 0, 1.4, 0.12, 0.09, 2.8, 0.13)
  box(lobby, dark, 0, 0.113, 0.78, 4.73, 0.03, 1.23)
  label(lobby, 'AMBULATORY CARE & SURGERY CENTER', 0, 3.48, 0.21, 6.74, 0.34, 0, null, '#ecf1f4')
  for (const z of [68.75, 77.9, 81.16, 88.85, 96.24]) {
    box(root, warm, 1434.06, 2, z, 0.51, 3.97, 0.53)
    box(root, ivory, 1434.06, 3.78, z, 0.61, 0.23, 0.62)
    box(root, seal, 1434.06, 0.12, z, 0.58, 0.24, 0.6)
  }
  for (const z of [80.4, 82.72, 87.28, 89.6]) {
    cyl(root, frame, 1434.85, 0.68, z, 0.104, 1.3)
    cyl(root, seal, 1434.85, 1.22, z, 0.11, 0.09)
  }
  // Tall fluted sign blade at the south end, clear of the passage.
  box(root, ivory, 1434.49, 5.85, 92.5, 1.1, 11.7, 4.1)
  box(root, pearl, 1432.9, 10.55, 92.5, 2.2, 2.26, 4.1)
  const sign = face(root, 1435.045, 92.5, half)
  for (let i = -7; i <= 7; i++) box(sign, pearl, i * 0.26, 5.75, 0.013, 0.032, 11.45, 0.045)
  for (const y of [2.45, 5.22, 8.12, 11.5]) box(sign, warm, 0, y, 0.046, 4.08, 0.039, 0.058)
  label(sign, 'FIU Health', 0, 10.69, 0.09, 3.65, 0.8, 0, null, '#102f69')
  label(sign, 'AMBULATORY CARE', 0, 9.97, 0.09, 3.52, 0.33, 0, null, '#815d14')
  label(sign, 'SURGERY CENTER', 0, 8.82, 0.09, 3.49, 0.42, 0, null, '#1472a1')
  box(root, blue, 1435.13, 2.22, 92.47, 0.07, 0.48, 0.65)
}

function band(root, x, z, yaw, w, n, north = false) {
  const wall = face(root, x, z, yaw)
  windowGrid(wall, 0, 6.67, 0.33, w, 4.55, n, 3, frame, 0.088)
  box(wall, seal, 0, 8.98, 0.49, w, 0.09, 0.3)
  const pitch = w / (n / 2)
  for (let j = 0; j < n / 2; j++) {
    const u = pitch * (j + 0.5) - w * 0.5
    box(wall, j % 2 ? warm : 0x98948b, u, 1.96, 0.02, pitch - 0.06, 3.91, 0.17)
    if (north || j % 3 !== 2) {
      box(wall, glazing, u, 2.38, 0.15, pitch * 0.47, 2.51, 0.11)
      box(wall, ivory, u, 3.69, 0.22, pitch * 0.49, 0.105, 0.24)
    }
    box(wall, pearl, u - pitch / 2, 2, 0.23, 0.27, 3.9, 0.48)
    if (north) box(wall, ivory, u, 6.67, 0.61, 0.095, 4.81, 0.43)
  }
}

function bridge(root) {
  const { x, z } = link
  windowGrid(face(root, x, 97.8), 0, 6.67, 0, 2.84, 4.85, 2, 2, frame, 0.08)
  // A continuous lintel, deck and thin open rails over the rear path.
  const run = z - 97.7 + 0.57,
    center = 97.7 + run / 2
  box(root, pearl, x, 4.06, center, 3.53, 0.32, run)
  box(root, ivory, x, 9.65, center, 3.54, 1.12, run)
  for (const s of [-1, 1]) {
    const edge = x + s * 1.48
    box(root, seal, edge, 5.35, center, 0.088, 0.092, run)
    box(root, frame, edge, 4.38, center, 0.075, 0.077, run)
    for (let i = 0; i < 33; i++) box(root, frame, edge, 4.85, 97.83 + i * 0.23, 0.044, 0.99, 0.044)
    for (const at of [98.1, 103.55]) box(root, ivory, edge, 4.58, at, 0.23, 9.16, 0.23)
  }
}

export function clinic(root, plant) {
  mass(root, ACC[0], 0, 9.35, warm)
  mass(root, ACC[1], 0, 9.35, pearl)
  for (const [y, h] of [
    [4.1, 0.4],
    [9.65, 1.12],
  ]) {
    box(root, ivory, 1403.675, y, 82.55, 60.85, h, 30.5)
    box(root, pearl, 1403.65, y - h / 2 - 0.027, 82.55, 60.6, 0.054, 30.28)
  }
  // The 2015 county model separates the low canopy and the raised
  // west service head from the main field of the roof.
  box(root, pearl, 1402, 10.355, 82.57, 56.6, 0.31, 29.58)
  for (let j = 0; j < 7; j++) box(root, ivory, 1380 + j * 7.35, 10.52, 82.57, 0.056, 0.08, 29.48)
  for (const [x, z, w, d, h] of [
    [1379.75, 94.24, 3.7, 6.72, 3.4],
    [1384.3, 94.5, 4.6, 3, 1.05],
    [1412, 93.1, 6.1, 2.7, 0.93],
  ]) {
    box(root, frame, x, 10.5 + h / 2, z, w, h, d)
    box(root, pearl, x, 10.55 + h, z, w + 0.19, 0.14, d + 0.19)
  }
  band(root, 1402.5, 68.5, Math.PI, 56, 32, true)
  band(root, 1402.5, 96.55, 0, 56, 32)
  band(root, 1374.5, 82.55, -half, 28, 16)
  const service = face(root, 1373.31, 87.1, -half)
  box(service, seal, 0, 1.54, 0, 5.1, 3.08, 0.14)
  for (let i = 0; i < 10; i++) box(service, frame, 0, 0.2 + i * 0.28, 0.09, 4.9, 0.24, 0.08)
  entry(root)
  drum(root)
  bridge(root)
  arrival(root, plant)
}
