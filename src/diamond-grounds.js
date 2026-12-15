import { CanvasTexture, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { box, mesh, navy, white } from './art.js'
import { equipment } from './field-fabric.js'

// Only the two paved walks through the SW 115th palm grove split the
// rows. Leave the gate, the two curb crossings and the monument visible.
function stadiumTrees(plant) {
  for (const [x, z] of [
    [401.9, 719],
    [406.3, 715.6],
    [409.2, 723.2],
    [402.6, 726.9],
    [407.4, 731.6],
    [402.4, 743.9],
    [406.49, 746.89],
    [403.6, 752.1],
    [407.7, 756.6],
    [402.8, 760.8],
    [409.1, 771.65],
    [404.8, 774.9],
    [407.3, 782.7],
    [403.8, 794.47],
    [409.36, 806.6],
    [404.89, 813.3],
    [407.71, 823.91],
    [406.49, 830.17],
    [401.87, 843.6],
    [417.12, 856.43],
    [428.21, 851.57],
    [489.3, 852.81],
  ])
    plant(0, x, z, 9.64 + 1.5 * Math.cos(x + z))
  for (const [x, z] of [
    [406.1, 800.2],
    [405.8, 807.91],
    [426.55, 850.06],
    [434.6, 851.27],
    [443.44, 852.14],
    [452.9, 854.87],
    [461.26, 854.79],
    [471, 857.93],
    [479.33, 853.82],
    [506.5, 855.9],
    [516.3, 854.23],
    [526.7, 854.04],
    [541, 852.97],
    [410.45, 875.57],
    [416.18, 881.62],
    [430.31, 882.71],
  ])
    plant(1, x, z, 8.64 + Math.sin(z))
}

function felsbergTrees(plant) {
  // Two pairs silhouetted against the school, then the eastern line
  // between the fence and the north bank of tennis courts.
  for (const [x, z] of [
    [284.24, 315.8],
    [289.5, 316.18],
    [298.79, 315.77],
    [305.16, 317.12],
    [322.82, 325.6],
    [325.65, 327.04],
    [336.84, 332.23],
    [341.24, 336.66],
    [366.1, 363.4],
    [367.64, 369.36],
    [368.83, 375.2],
    [369.76, 380.66],
    [369.7, 386.5],
    [370.49, 392.3],
    [370.6, 397.56],
    [370.81, 403.36],
  ])
    plant(0, x, z, 10.93 + 1.15 * Math.cos(z))
  for (const [x, z] of [
    [286.11, 305.5],
    [378.09, 338.5],
    [260.51, 336.25],
  ])
    plant(1, x, z, 8.91)
  for (let j = 0; j < 19; j++) plant(2, 252.8 + 1.38 * j, 341.4 - 1.46 * j, 1.92)
}

// One small painted surface for both basketball courts. Keep the
// curved paint and dashed blocks out of the geometry budget.
let paint
function hardcourt() {
  if (paint) return paint
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 576
  const ctx = canvas.getContext('2d')
  ctx.scale(16, 16)
  ctx.fillStyle = '#8d8879'
  ctx.fillRect(0, 0, 40, 36)
  for (const x of [10.86, 29.14]) {
    ctx.save()
    ctx.translate(x, 18)
    ctx.fillStyle = '#525761'
    ctx.fillRect(-7.6, -14.45, 15.2, 28.9)
    ctx.strokeStyle = '#fff8dc'
    ctx.lineWidth = 0.105
    ctx.strokeRect(-7.55, -14.4, 15.1, 28.8)
    ctx.fillStyle = '#fff8dc'
    ctx.fillRect(-7.6, -0.05, 15.2, 0.1)
    for (let end = 0; end < 2; end++) {
      ctx.rotate(Math.PI)
      ctx.strokeRect(-1.83, 8.63, 3.66, 5.75)
      for (let y = 9.86; y < 13.4; y += 0.87)
        for (const s of [-1, 1]) ctx.fillRect(s * 1.83, y, s * 0.28, 0.11)
      ctx.beginPath()
      ctx.arc(0, 12.91, 6.28, -Math.PI, 0)
      ctx.lineTo(6.28, 14.4)
      ctx.moveTo(-6.28, 12.91)
      ctx.lineTo(-6.28, 14.4)
      ctx.stroke()
      for (const y of [0, 8.63]) {
        ctx.beginPath()
        ctx.arc(0, y, 1.83, 0, Math.PI * 2)
        ctx.fillStyle = '#998362'
        ctx.fill()
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  const map = new CanvasTexture(canvas)
  map.anisotropy = 4
  map.colorSpace = SRGBColorSpace
  return (paint = new MeshLambertMaterial({ map }))
}

function lotTen(root, plant) {
  const sheet = equipment()
  const surface = mesh(root, new PlaneGeometry(39.38, 35.45), hardcourt(), 461.12, 0.062, 389.79)
  surface.rotation.x = -Math.PI / 2
  surface.receiveShadow = true
  for (const x of [452.12, 470.12])
    for (const sign of [-1, 1]) {
      const z = 389.79 + sign * 14.84
      box(root, navy, x, 1.56, z, 0.16, 3.12, 0.16)
      box(root, navy, x, 3.08, z - sign * 0.88, 0.12, 0.16, 1.88)
      sheet.hoop(x, z - sign * 1.77, sign, 3.05)
    }

  // Three north-south beach courts have their own short shelters
  // opposite the baskets. Leave the common promenade open behind them.
  box(root, 0xeadcc0, 461.17, 0.005, 355.29, 42.02, 0.071, 24.08)
  for (const x of [447.14, 461.17, 475.2]) {
    for (const side of [-1, 1]) {
      box(root, navy, x + side * 4.88, 1.29, 355.29, 0.132, 2.58, 0.132)
      box(root, 0x37517c, x + side * 4, 0.047, 355.29, 0.076, 0.01, 16.06)
      box(root, 0x37517c, x, 0.047, 355.29 + side * 8, 8, 0.01, 0.076)
      box(root, navy, x + 2.78 * side, 1.28, 369.68, 0.115, 2.56, 0.115)
      box(root, 0x3e5166, x, 2.74, 369.68 + side * 0.83, 6.32, 0.109, 1.78).rotation.x = side * 0.24
    }
    box(root, white, x, 2.43, 355.29, 9.76, 0.068, 0.05)
    sheet.net(x, 355.29)
  }
  sheet.install(root)
  for (const [x, z] of [
    [483.53, 347.74],
    [483.23, 355.63],
    [483.18, 362.72],
    [482.41, 369.52],
    [483.21, 376.22],
    [482.72, 383.42],
    [483.05, 390.41],
    [483, 397.9],
    [482.56, 404.75],
  ])
    plant(0, x, z, 9.8 + 0.71 * Math.cos(z))
  for (const [x, z] of [
    [461.74, 411.56],
    [472.14, 413.75],
    [480.81, 413.3],
    [444.47, 436.76],
    [455.47, 443.13],
    [471.28, 437.34],
    [486.74, 436.25],
    [462.97, 455.37],
    [481.15, 453.8],
    [451.72, 472.65],
    [475.56, 473.08],
  ])
    plant(1, x, z, 8.49)
}

export function diamondGrounds(root, plant) {
  stadiumTrees(plant)
  felsbergTrees(plant)
  lotTen(root, plant)
}
