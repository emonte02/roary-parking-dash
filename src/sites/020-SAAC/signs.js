import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three'
import { box, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { monument, recess } from './plan.js'

function artwork(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.textAlign = 'center'
  draw(ctx)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return new MeshBasicMaterial({ map, alphaTest: 0.4 })
}

export function marker(root) {
  const sign = face(root, ...monument, Math.PI)
  box(sign, 0xb18e4a, 0, 0.99, 0, 2.5, 1.62, 0.29)
  box(sign, 0x283451, 0, 0.78, 0, 2.34, 1.56, 0.36)
  const print = artwork(384, 288, (ctx) => {
    ctx.fillStyle = '#c6a054'
    ctx.fillRect(0, 0, 384, 288)
    ctx.fillStyle = '#0b1d3b'
    ctx.font = '900 35px Georgia'
    ctx.fillText('FIU', 192, 33)
    const blue = ctx.createLinearGradient(0, 40, 0, 288)
    blue.addColorStop(0, '#123168')
    blue.addColorStop(1, '#323744')
    ctx.fillStyle = blue
    ctx.fillRect(0, 40, 384, 248)
    ctx.fillStyle = '#fcfaf0'
    ctx.font = 'bold 36px Georgia'
    ctx.fillText('Student–Athlete', 192, 121, 350)
    ctx.fillText('Academic Center', 192, 169, 350)
  })
  for (const s of [-1, 1])
    mesh(sign, labelPanel, print, 0, 0.91, s * 0.185, 2.34, 1.77).rotation.y = s < 0 ? Math.PI : 0
}

// A single transparent print across the glass, behind the meeting stiles.
// The two small gold paw prints stand in for the door decals.
export function glassLettering(end) {
  const ink = artwork(256, 384, (ctx) => {
    ctx.fillStyle = '#fffdef'
    ctx.font = 'bold 22px Arial'
    ctx.fillText('STUDENT-ATHLETE', 128, 31, 212)
    ctx.fillText('ACADEMIC CENTER', 128, 58, 212)
    for (const x of [64, 192]) {
      ctx.fillStyle = '#bf9b56'
      for (const [dx, dy, r] of [
        [0, 183, 27],
        [-35, 159, 10],
        [-14, 140, 11],
        [14, 140, 11],
        [35, 159, 10],
      ]) {
        ctx.beginPath()
        ctx.arc(x + dx, dy, r, 0, 2 * Math.PI)
        ctx.fill()
      }
      ctx.fillStyle = '#fffdef'
      ctx.font = '900 38px Georgia'
      ctx.fillText('FIU', x, 248, 87)
    }
  })
  mesh(end, labelPanel, ink, 0, 1.34, 0.037 - recess, 1.74, 2.6)
}
