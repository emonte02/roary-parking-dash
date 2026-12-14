// Original masonry, screens and trim. No panoramic imagery is used as a texture.
import * as T from 'three'
import { box, group, label, mesh, white } from './art.js'
import { glazing } from './materials.js'
import { techStation } from './gateway.js'

const stone = 0xe7d4b0,
  chalk = 0xefece5,
  coral = 0xc17b69
const screens = new Map()
function screen(kind) {
  if (screens.has(kind)) return screens.get(kind)
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#e5d4b6'
  ctx.fillRect(0, 0, 512, 512)
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j < 4; j++) {
      ctx.save()
      ctx.translate(j * 128 + 64, row * 128 + 64)
      ctx.strokeStyle = '#c9b998'
      ctx.strokeRect(-64, -64, 128, 128)
      ctx.fillStyle = '#292c2f'
      ctx.fillRect(-31, -31, 62, 62)
      ctx.fillStyle = '#101820'
      ctx.fillRect(-31, -31, 62, 6)
      if ((row + j) % 2 === 0) {
        ctx.strokeStyle = '#605d55'
        ctx.lineWidth = 3
        for (const y of [14, 21]) {
          ctx.beginPath()
          ctx.moveTo(-31, y)
          ctx.lineTo(31, y)
          ctx.stroke()
        }
      } else {
        ctx.strokeStyle = '#ddcfb3'
        ctx.lineWidth = 5
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2)
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.quadraticCurveTo(-32, -12, 0, -31)
          ctx.quadraticCurveTo(32, -12, 0, 0)
          ctx.lineTo(31, 31)
          ctx.stroke()
        }
      }
      ctx.restore()
    }
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.repeat.x = kind
  map.anisotropy = 4
  const mat = new T.MeshLambertMaterial({ map })
  screens.set(kind, mat)
  return mat
}
const archShapes = new Map()
function arch(parent, x, y, z, w, rise, finish) {
  // A shallow segment over a rectangular opening, with real soffit depth.
  const key = [w, rise].join('/')
  if (!archShapes.has(key)) {
    const s = new T.Shape()
    s.moveTo(-w / 2, 0)
    s.quadraticCurveTo(0, rise * 2, w / 2, 0)
    s.lineTo(w / 2, rise + 0.4)
    s.lineTo(-w / 2, rise + 0.4)
    s.closePath()
    archShapes.set(key, new T.ExtrudeGeometry(s, { depth: 0.39, bevelEnabled: false, curveSegments: 14 }))
  }
  mesh(parent, archShapes.get(key), finish, x, y, z)
}

export function streetGrilles(front, g, center, length) {
  if (g.number > 4 || length < 2) return
  const count = Math.ceil(length / 5.55),
    w = length / count,
    finish = g.number <= 2 ? stone : 0xdbc7ad
  box(front, finish, center, 0.46, 0.11, length, 0.92, 0.3)
  box(front, 0x232c34, center, 2.18, 0.12, length, 2.47, 0.19)
  box(front, finish, center, 3.68, 0.13, length, 0.62, 0.58)
  for (let i = 0; i < count; i++) {
    const x = center - length / 2 + w * (i + 0.5)
    for (let j = 1; j < 14; j++) box(front, 0x838783, x + (j / 14 - 0.5) * w, 2.04, 0.25, 0.056, 2.75, 0.06)
    box(front, 0x8d8d85, x, 2.13, 0.3, w, 0.065, 0.06)
    if (g.number <= 2) arch(front, x, 2.88, 0.18, w, 0.64, finish)
    for (const s of [-1, 1]) box(front, finish, x + s * (w / 2 - 0.17), 1.97, 0.24, 0.34, 3.94, 0.5)
  }
}

function arcade(p, length, H) {
  const n = Math.round(length / 11.3),
    w = length / n
  box(p, stone, 0, H / 2, 0.25, length, H, 0.65)
  mesh(p, new T.PlaneGeometry(length, H - 3.0), screen(n), 0, (H - 3.0) / 2, 0.59)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * w - length / 2
    box(p, 0x2b2d2e, x, H - 1.54, 0.61, w - 0.68, 2.89, 0.09)
    arch(p, x, H - 2.9, 0.68, w - 0.68, 2.36, stone)
    box(p, stone, x, H - 2.94, 0.81, w, 0.24, 0.61)
  }
  box(p, 0xf5ebd6, 0, H, 0.56, length + 0.48, 0.43, 1.52)
  box(p, 0xd7c2a6, 0, 0.27, 0.61, length, 0.46, 0.67)
  for (const s of [-1, 1]) box(p, stone, s * (length / 2 - 0.42), H / 2, 0.48, 0.85, H, 1.35)
}

function panther(p, length, H) {
  // The red and white vertical zones continue through the row of slit openings.
  const n = Math.round(length / 3.96),
    w = length / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * w - length / 2
    const stripe = Math.min(...[-0.37, 0, 0.37].map((t) => Math.abs(x / length - t))) < 0.071
    const finish = stripe ? coral : chalk
    const z = stripe ? 0.37 : 0.16
    box(p, finish, x - w / 2 + 0.56, H / 2, z, 1.12, H, 0.63)
    for (let j = 0; j < 4; j++) {
      box(p, finish, x, 1.08 + j * 3.46, z, w + 0.01, 2.16, 0.63)
      box(p, 0x24292d, x + 0.56, 2.76 + j * 3.46, z - 0.17, w - 1.12, 1.45, 0.14)
    }
    if (stripe) box(p, 0xf1e8d9, x, H + 0.46, 0.32, w, 0.64, 1.54)
  }
  box(p, chalk, 0, H, 0.16, length + 0.35, 0.32, 1.29)
  box(p, 0xedd5b8, 0, 0.53, 0.45, length, 1.1, 0.48)
}

function market(p, length, H, shops) {
  box(p, 0xdcd4bf, 0, H / 2, 0.21, length, H, 0.52)
  const n = Math.floor(length / 3.64)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * 3.64
    const blue = shops || Math.abs(x) > 0.34 * length
    if (blue) box(p, 0x344763, x, 3.85, 0.5, 3.63, 7.7, 0.35)
    for (let j = 0; j < 5; j++) {
      const office = j < 2 && blue
      const opening = office ? 3.46 : j >= 3 && i % 9 < 5 ? 3.66 : 1.65
      box(p, office ? glazing : 0x272e34, x, 2.13 + j * 3.45, 0.66, opening, office ? 1.62 : 1.31, 0.09)
      if (office && j === 0) box(p, white, x, 3.04, 0.99, 3.68, 0.14, 1.29)
    }
    box(p, 0xbdb8ab, x + 1.82, H * 0.71, 0.51, 0.032, H * 0.57, 0.08)
  }
  for (let j = 1; j < 5; j++) box(p, 0xb4aea0, 0, 0.51 + j * 3.45, 0.51, length, 0.065, 0.085)
  box(p, white, 0, H, 0.47, length, 0.36, 1.21)
  if (shops) {
    box(p, glazing, 0, -1.91, 0.22, length - 1, 3.71, 0.67)
    box(p, white, 0, 0.36, 1.27, length, 1.13, 3.31)
    for (let i = -8; i <= 8; i++) box(p, stone, i * 6.5, -1.9, 2.09, 0.78, 3.8, 0.76)
    label(p, 'PG5   ·   MARKET STATION', 0, 0.44, 2.94, 16, 0.86, 0, null, '#1b334a')
  }
}

export function garageFacade(roof, g, H, rise) {
  const { w, h, number } = g
  if (number === 6) techStation(group(roof, 0, -rise, 0), w, h, H + rise)
  for (const s of [-1, 1]) {
    for (const end of [true, false]) {
      const length = end ? w : h
      if (number === 6 && end) continue
      const p = group(roof, end ? 0 : (s * w) / 2, 0, end ? (s * h) / 2 : 0)
      p.rotation.y = end ? (s < 0 ? Math.PI : 0) : (s * Math.PI) / 2
      if (number <= 2) arcade(p, length, H)
      else if (number <= 4) panther(p, length, H)
      else if (number === 5) market(p, length, H, end)
      else {
        for (let i = 1; i < 12; i++) box(p, chalk, (i / 12 - 0.5) * length, H / 2, 0.18, 0.72, H, 0.78)
      }
      if (number === 3 || number === 4) {
        for (const sign of [-1, 1]) {
          const x = sign * (length / 2 - 3.12)
          box(p, coral, x, H / 2, 0.49, 6.21, H + 1.36, 1.47)
          box(p, glazing, x, H / 2, 1.25, 3.19, H, 0.19)
          for (let i = 0; i < 5; i++) box(p, chalk, x, i * 3.46, 1.4, 3.4, 0.22, 0.22)
          box(p, chalk, x, H + 0.79, 0.72, 6.9, 0.32, 2.17)
        }
      }
      if (!end) label(p, g.name, s * length * 0.26, H - 2.56, 1.19, 7.58, 2.57, 0, '#0b2648', '#ffd25d')
      else if (number <= 4)
        label(
          p,
          g.name + '   •   ' + g.label.toUpperCase(),
          0,
          0.58,
          1.15,
          15.5,
          1.1,
          0,
          '#112644',
          '#fff7de',
        )
    }
  }
}
