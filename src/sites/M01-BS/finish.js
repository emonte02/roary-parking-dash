import { CanvasTexture, MeshLambertMaterial, SRGBColorSpace } from 'three'

// One small opaque sheet for the fine relief that would otherwise need
// hundreds of narrow strips. The shop plate is original game wayfinding.
export const sash = [4, 4, 72, 116],
  leaf = [82, 4, 60, 132],
  grille = [148, 4, 68, 78],
  plate = [4, 192, 224, 56]
export const lap = (low, high) => [225, 4 + (3.52 - high) * 62, 20, (high - low) * 62]
export const skirt = (length) => [4, 142, length * 12, 42]

let material
export function finish() {
  if (material) return material
  material = new MeshLambertMaterial({ vertexColors: true })
  if (typeof document === 'undefined') return material
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  function fill(color, ...area) {
    ctx.fillStyle = color
    ctx.fillRect(...area)
  }
  fill('#ffffff', 0, 0, 256, 256)
  for (let i = 0; i < 18; i++) {
    fill('#cbccc8', 221, 8 + i * 10, 30, 1.2)
    fill('#ecece7', 221, 9 + i * 10, 30, 1.6)
  }
  // Shade the last courses just under the low return.
  const fall = ctx.createLinearGradient(0, 4, 0, 24)
  fall.addColorStop(0, '#29343488')
  fall.addColorStop(1, '#29343400')
  fill(fall, 221, 3, 30, 21)
  for (let i = 4; i < 210; i += 2.6) fill('#c5c9c2', i, 140, 1.1, 46)
  fill('#384548', ...grille)
  for (let i = 7; i < 82; i += 4) fill('#929c98', 148, i, 68, 1.8)

  fill('#f0eee2', ...sash)
  fill('#25353a', 8, 8, 64, 108)
  const sky = ctx.createLinearGradient(0, 11, 0, 114)
  sky.addColorStop(0, '#395368')
  sky.addColorStop(0.45, '#75929f')
  sky.addColorStop(0.7, '#34494d')
  sky.addColorStop(1, '#27383a')
  fill(sky, 10, 11, 60, 102)
  fill('#192f36', 9, 62, 62, 6)
  fill('#d1d7d5', 9, 61, 62, 3)

  fill('#21323a', ...leaf)
  fill('#345974', 84, 6, 56, 128)
  fill('#b2baba', 85, 123, 54, 10)
  fill('#142c42', 89, 64, 4, 14)
  fill('#d0d3c9', 88, 66, 4, 9)
  fill('#e2e2d9', 90, 69, 10, 2)

  fill('#102c50', ...plate)
  fill('#efb947', 4, 244, 224, 4)
  ctx.strokeStyle = '#ffc842'
  ctx.lineWidth = 3
  for (const x of [26, 63]) {
    ctx.beginPath()
    ctx.arc(x, 225, 12, 0, 2 * Math.PI)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.moveTo(26, 225)
  for (const [x, y] of [
    [38, 209],
    [45, 225],
    [26, 225],
    [38, 209],
    [56, 209],
    [45, 225],
    [56, 209],
    [63, 225],
    [53, 202],
    [62, 202],
  ])
    ctx.lineTo(x, y)
  ctx.stroke()
  fill('#ffc842', 30, 204, 12, 3)
  ctx.fillStyle = '#fffbed'
  ctx.font = '900 34px Arial'
  ctx.textBaseline = 'middle'
  ctx.fillText('BIKE SHOP', 82, 221, 138)
  const map = new CanvasTexture(canvas)
  map.anisotropy = 4
  map.colorSpace = SRGBColorSpace
  material.map = map
  return material
}
