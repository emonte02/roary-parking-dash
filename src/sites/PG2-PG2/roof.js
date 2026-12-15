import { CanvasTexture, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { box, mesh } from '../../art.js'
import { top } from './plan.js'

// Original south-facing pavement graphics. Fit the four lines between the
// game's existing rows so the thinner, separately culled stripes still read.
function pavement(p) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  c.scale(canvas.width / 76, canvas.height / 68)
  c.translate(38, 34)
  c.rotate(Math.PI)
  c.fillStyle = '#bdb9b1'
  c.fillRect(-38, -34, 76, 68)
  c.fillStyle = '#a6a19a'
  for (let i = -5; i <= 5; i++) c.fillRect(i * 6.82, -34, 0.053, 68)
  c.fillStyle = '#ccc8c0'
  c.fillRect(-0.88, -34, 1.26, 68)
  for (const side of [-1, 1]) {
    const fall = c.createLinearGradient(-30, 0, 30, 0)
    fall.addColorStop(0, side < 0 ? '#817d77' : '#bbb6af')
    fall.addColorStop(0.5, '#b0aba4')
    fall.addColorStop(1, side < 0 ? '#bbb6af' : '#817d77')
    c.fillStyle = fall
    c.fillRect(side < 0 ? -23.7 : -30.6, side < 0 ? -18.3 : 0, 54.3, 18.3)
    c.fillStyle = '#e2c16b'
    c.fillRect(side * 36, -28, 0.17, 56)
  }
  // Exposed concrete panels carry fine construction joints.
  for (let j = -4; j <= 4; j++) {
    c.fillStyle = '#99968f'
    c.fillRect(-38, j * 7.6, 76, 0.07)
    c.fillStyle = '#d4d0c9'
    c.fillRect(-38, j * 7.6 + 0.07, 76, 0.055)
  }
  c.scale(1 / 16, 1 / 16)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '900 96px Arial'
  c.fillStyle = '#cf593d'
  for (const [line, x, z, width] of [
    ['I WATCH THE', -1, -24, 55],
    ['CLOUDS DRIFT', 3, -9, 51],
    ['OVER MIAMI', -3, 7, 50],
    ['FROM HERE', -1, 24, 40],
  ]) {
    c.save()
    c.translate(x * 16, z * 16)
    c.scale((width * 16) / c.measureText(line).width, 1)
    c.fillText(line, 0, 4)
    c.restore()
  }
  for (let i = 0; i < 360; i++) {
    const x = ((i * 997) % 1216) - 608
    c.fillStyle = i % 2 ? '#fdf6e709' : '#423b3608'
    c.fillRect(x, -544, 1 + (i % 8), 1088)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  mesh(p, new PlaneGeometry(76, 68), new MeshLambertMaterial({ map }), 0, top + 0.014, 0).rotation.x =
    -Math.PI / 2
}

export function roofDeck(p) {
  const concrete = 0xbdb9b1
  box(p, concrete, 0, top - 0.22, 0, 88.82, 0.44, 61)
  for (const s of [-1, 1]) box(p, concrete, 0, top - 0.22, s * 33.455, 76.96, 0.44, 5.91)
  pavement(p)
  // Opposite returns around the two sloping runs, with a row of light
  // standards on each outer beam. These are scenery above the playable layer.
  for (const z of [-18.3, 0, 18.3]) {
    box(p, 0x88827b, 0, top + 0.36, z, 61.7, 0.72, 0.36)
    box(p, 0xe8e2d9, 0, top + 0.74, z, 61.8, 0.12, 0.43)
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 6.82
      box(p, 0xb1a99e, x, top + 0.61, z, 0.6, 1.22, 0.67)
      if (z && i % 3 === 0) {
        box(p, 0x505459, x, top + 4.4, z, 0.13, 8.8, 0.13)
        box(p, 0x444749, x, top + 8.77, z, 0.14, 0.12, 1.38)
        for (const s of [-1, 1]) box(p, 0x535359, x, top + 8.84, z + s * 0.68, 0.54, 0.22, 0.44)
      }
    }
  }
  for (const s of [-1, 1]) {
    box(p, 0x8a847a, s * 23.75, top + 0.54, s * 9.15, 0.45, 1.08, 18.3)
    box(p, 0xe4ddd4, s * 23.75, top + 1.11, s * 9.15, 0.49, 0.11, 18.3)
  }
}
