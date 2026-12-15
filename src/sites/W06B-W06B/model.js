import {
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
} from 'three'
import { box, labelPanel, mesh } from '../../art.js'
import { backs, corner, east, field, rail, rear, returns, seats, west } from './plan.js'

const navy = 0x202d47
const pad = 0x26354d
const [[left], , [right]] = rail
const padTop = 1.07,
  soffit = 2.54
const netHeight = soffit - padTop,
  netCenter = padTop + netHeight / 2
const mid = (west + east) / 2
const span = east - west

// Thin protective net above the pads. Mipmaps average the individual
// cords to a light tint at distance, including in the portrait camera.
let net
function screen(root) {
  if (!net) {
    const data = new Uint8Array(4 * 4 * 4)
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const cord = (x + y) % 4 === 0 || (x - y) % 4 === 0
        data.set([255, 255, 255, cord ? 74 : 0], (y * 4 + x) * 4)
      }
    }
    const map = new DataTexture(data, 4, 4)
    map.wrapS = map.wrapT = RepeatWrapping
    map.repeat.set(320, 23)
    map.generateMipmaps = true
    map.magFilter = LinearFilter
    map.minFilter = LinearMipmapLinearFilter
    map.needsUpdate = true
    net = new MeshLambertMaterial({
      color: 0x182335,
      map,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    })
  }
  const panel = mesh(root, labelPanel, net, mid, netCenter, field, right - left, netHeight)
  // The low padding stops feet. Keep the chase camera out of the net above it.
  panel.userData.barriers = [[mid, field, right - left, 0, padTop, soffit]]
}

export function fourthDugout(root, plant) {
  function solid([[x, z], , [u, v]], color, low, high) {
    box(root, color, (x + u) / 2, (low + high) / 2, (z + v) / 2, u - x, high - low, v - z)
  }

  box(root, 0xbeb6ad, mid, 0.01, (field + rear) / 2, span, 0.12, rear - field)
  for (const end of returns) solid(end, navy, 0.07, 2.8)
  for (const wall of backs) solid(wall, 0x333f4f, 0.07, 2.8)
  for (const bench of seats) {
    solid(bench, 0xa49884, 0.46, 0.56)
    const [[x], , [u, v]] = bench
    box(root, 0x161f2c, (x + u) / 2, 0.265, v - 0.12, u - x - 0.18, 0.39, 0.24)
  }

  // The metal front lip overhangs a recessed navy beam. The darker,
  // slightly raised canopy behind it shades the walk to the clubhouse.
  box(root, 0xdce3e5, mid, 2.89, 411.19, span, 0.18, 2.18)
  box(root, 0x506780, mid, 2.96, 413.24, span, 0.32, 1.92)
  box(root, navy, mid, soffit + 0.13, 410.28, span, 0.26, 0.21)
  solid(corner, pad, 0, padTop)
  solid(rail, pad, 0.07, padTop - 0.11)
  box(root, 0x344767, mid, padTop - 0.055, field, right - left, 0.11, 0.235)
  for (let i = 0; i <= 3; i++) {
    const end = i === 0 || i === 3
    const x = left + 0.07 + ((right - left - 0.14) * i) / 3
    box(root, navy, x, netCenter, field, end ? 0.14 : 0.08, netHeight, 0.12)
  }
  screen(root)
}
