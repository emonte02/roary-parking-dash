import { diamondGrounds } from './diamond-grounds.js'
import { equipment } from './field-fabric.js'
import {
  CanvasTexture,
  MeshLambertMaterial,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
} from 'three'
import { box, group, label, mesh, navy, white } from './art.js'
import { runningPath } from './field-site.js'
import { ribbon } from './north-site.js'

const half = Math.PI / 2
const black = 0x273546
const steel = 0xa6b0b8
const flat = new PlaneGeometry()
function stripe(p, ink, x, z, w, d, y = 0.066) {
  return mesh(p, flat, ink, x, y, z, w, d, 1).rotateX(-half)
}

// Keep the posts and continuous panels in the walking index. Narrow
// face strips, luminaires and paint are merged independently of them.
function screen(root, detail, x, z, length, angle, height, ink = navy) {
  const g = group(detail, x, 0, z)
  g.rotation.y = angle
  box(root, ink, x, height / 2, z, length, height, 0.073).rotation.y = angle
  const count = Math.ceil(length / 3.64)
  for (let i = 0; i <= count; i++)
    box(g, black, length * (i / count - 0.5), (height + 0.13) / 2, 0, 0.079, height + 0.13, 0.105)
  box(g, black, 0, height + 0.072, 0, length, 0.054, 0.071)
  return g
}
function light(root, sheet, x, z, angle, high = false) {
  const h = high ? 22.4 : 8.6
  const pole = high ? 0.31 : 0.145
  box(root, high ? steel : black, x, h / 2, z, pole, h, pole)
  sheet.lamps(x, h, z, angle, high)
}

function tennis(root, plant) {
  const pro = equipment()
  for (const x of [270.4, 288.7, 307.04, 325.36, 343.63, 361.94]) pro.court(x, 458.55, true)
  for (const s of [-1, 1]) {
    const z = 458.55 + s * 18.4
    for (const x of [288.1, 344.34]) pro.screen(x, z, 53.73, s > 0 ? Math.PI : 0, true)
    for (const x of [279.5, 297.86, 316.19, 334.5, 352.82])
      light(root, pro, x, 458.55 + s * 9.47, s > 0 ? Math.PI : 0)
    const x = 316.22 + s * 55.1
    for (const sign of [-1, 1]) pro.screen(x, 458.55 + sign * 12.21, 12.35, -s * half, true, true)
    // The openings beside the little covered bleachers remain accessible.
    const seating = group(root, x + s * 1.72, 0, 458.55)
    seating.rotation.y = -s * half
    for (const sign of [-1, 1]) box(seating, steel, sign * 4.65, 1.84, -1.38, 0.145, 3.68, 0.145)
    for (let i = 0; i < 3; i++) {
      box(seating, steel, 0, 0.28 + i * 0.33, 0.75 - i * 0.83, 8.35, 0.34, 0.73)
      box(seating, 0xdfe2e2, 0, 0.5 + i * 0.33, 0.75 - i * 0.83, 8.39, 0.12, 0.38)
    }
    box(seating, white, 0, 3.57, 0, 9.68, 0.14, 3.4).rotation.x = -0.105
    box(seating, white, 0, 3.68, 1.65, 9.71, 0.26, 0.11)
  }
  pro.install(root)
  const bank = equipment()
  for (const z of [372.45, 413.57]) {
    for (const x of [391.45, 409.74, 428.02]) bank.court(x, z, false)
    for (const s of [-1, 1]) {
      bank.screen(409.64, z + s * 18.47, 54.6, 0, false)
      for (const x of [382.34, 436.94]) bank.screen(x, z + s * 9.92, 17.08, half, false, true)
      for (const x of [400.66, 418.86]) light(root, bank, x, z + s * 8.55, s > 0 ? Math.PI : 0)
    }
    for (let i = 0; i < 3; i++) box(root, steel, 378.13 - i * 0.72, 0.22 + 0.23 * i, z, 0.7, 0.32, 6.75)
  }
  bank.install(root)
  for (const x of [406.44, 410.97])
    for (const z of [442.61, 447.72, 452.94, 458.19, 463.45])
      plant(0, x + 0.22 * Math.cos(z), z + 0.32 * Math.sin(x), 8.42 + 1.53 * Math.sin(z + x))
  for (const [x, z] of [
    [390, 474.8],
    [397.75, 475.93],
  ])
    plant(1, x, z, 9.5)
}

// Draw the fine paint once per turf pattern. Hundreds of hash marks
// and yard numerals then cost one two-triangle surface on a phone.
const surfaces = new Map()
function turf(root, kind, x, z, w, d) {
  if (!surfaces.has(kind)) {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 1280
    const ctx = canvas.getContext('2d')
    ctx.scale(canvas.width / w, canvas.height / d)
    ctx.translate(w / 2, d / 2)
    const natural = kind === 'grass' || kind === 'west'
    ctx.fillStyle = natural ? '#61864c' : '#387258'
    ctx.fillRect(-w / 2, -d / 2, w, d)
    for (let i = 0; i < 14; i += 2) {
      ctx.fillStyle = natural ? '#ffffff0b' : '#ffffff0f'
      ctx.fillRect(-w / 2 + (i * w) / 14, -d / 2, w / 14, d)
    }
    // Fixed, low-contrast turf grain so the grass stays still on reload.
    for (let j = 0; j < 28000; j++) {
      ctx.fillStyle = j % 2 ? '#20391612' : '#eff3d511'
      ctx.fillRect((((j * 0.61803399) % 1) - 0.5) * w, (((j * 0.309131) % 1) - 0.5) * d, 0.21, 0.19)
    }
    function line(x, z, a, b) {
      ctx.beginPath()
      ctx.moveTo(x, z)
      ctx.lineTo(a, b)
      ctx.stroke()
    }
    if (kind === 'east' || kind === 'west') {
      const yard = 0.9144
      ctx.strokeStyle = natural ? '#e4ead44f' : '#edf3ea'
      ctx.lineWidth = 0.14
      ctx.strokeRect(-24.38, -60 * yard, 48.76, 120 * yard)
      ctx.fillStyle = ctx.strokeStyle
      ctx.font = 'bold 2.6px Arial'
      ctx.textAlign = 'center'
      for (let i = -50; i <= 50; i++) {
        const z = i * yard
        if (i % 5 === 0) line(-24.38, z, 24.38, z)
        else for (const a of [-24.38, -5.96, 5.37, 23.79]) line(a, z, a + 0.59, z)
        if (i % 10 === 0 && Math.abs(i) < 50)
          for (const sign of [-1, 1]) {
            ctx.save()
            ctx.translate(sign * 16.5, z)
            ctx.rotate(-sign * half)
            ctx.fillText(String(50 - Math.abs(i)), 0, 0.92)
            ctx.restore()
          }
      }
    }
    if (kind !== 'west') {
      const l = kind === 'grass' ? 49.2 : kind === 'east' ? 54.9 : 54.96
      const b = kind === 'east' ? 27.78 : kind === 'grass' ? 32.65 : 34.2
      ctx.lineWidth = 0.144
      ctx.strokeStyle = kind === 'east' ? '#ead664' : kind === 'grass' ? '#f5f4d7ae' : '#f6f7ec'
      ctx.strokeRect(-b, -l, b * 2, 2 * l)
      line(-b, 0, b, 0)
      ctx.beginPath()
      ctx.arc(0, 0, 9.15, 0, 2 * Math.PI)
      ctx.stroke()
      for (const s of [-1, 1]) {
        ctx.strokeRect(-20.16, s * l, 40.32, -16.5 * s)
        ctx.strokeRect(-9.16, s * l, 18.32, -5.5 * s)
        ctx.beginPath()
        ctx.arc(
          0,
          (l - 11) * s,
          9.15,
          Math.PI + 0.645 + (s < 0 ? Math.PI : 0),
          2 * Math.PI - 0.645 + (s < 0 ? Math.PI : 0),
        )
        ctx.stroke()
      }
      if (kind === 'rec') {
        ctx.strokeStyle = '#e7ce70a8'
        for (const z of [-29.6, 29.6]) {
          ctx.strokeRect(-35.6, z - 22.18, 71.2, 44.36)
          line(0, z - 22.18, 0, z + 22.18)
          for (const s of [-1, 1]) ctx.strokeRect(35.6 * s, z - 12.5, -10.6 * s, 25)
        }
      }
    }
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    surfaces.set(kind, new MeshLambertMaterial({ map }))
  }
  const plane = stripe(root, surfaces.get(kind), x, z, w, d, 0.012)
  plane.receiveShadow = true
  plane.userData.ground = true
}

function soccerGoal(root, detail, x, z, angle) {
  const frame = group(detail, x, 0, z)
  frame.rotation.y = angle
  for (const s of [-1, 1]) {
    const k = s * 3.66
    box(root, white, x + k * Math.cos(angle), 1.22, z - k * Math.sin(angle), 0.122, 2.44, 0.122)
    box(frame, steel, k, 1.22, 1.08, 0.066, 3.26, 0.08).rotation.x = -0.727
    box(frame, steel, k, 0.04, 1.1, 0.071, 0.08, 2.24)
  }
  box(frame, white, 0, 2.44, 0, 7.45, 0.123, 0.122)
  box(frame, steel, 0, 0.041, 2.18, 7.32, 0.08, 0.081)
}
function boundary(root, detail, panels, x, z, u, v, h = 2.9) {
  panels.push([x, z, u, v, h])
  const angle = Math.atan2(x - u, v - z)
  const len = Math.hypot(u - x, v - z)
  const count = Math.ceil(len / 5.52)
  // Thin posts and a top rail keep sightlines across the fields open.
  for (let i = 0; i <= count; i++) {
    const t = i / count
    box(root, black, x + (u - x) * t, h / 2, z + (v - z) * t, 0.081, h, 0.081)
  }
  for (const y of [h, 0.075])
    box(detail, black, (x + u) / 2, y, (z + v) / 2, 0.058, 0.069, len).rotation.y = -angle
  box(root, black, (x + u) / 2, 0.94, (z + v) / 2, 0.035, 0.06, len).rotation.y = -angle
}
function northFields(root, plant, panels) {
  const lights = equipment()
  const yard = group(root)
  box(root, 0xc8bfae, 495.03, 0.031, 252.44, 43.81, 0.045, 24.87)
  for (const x of [480.43, 495.03, 509.63]) {
    lights.basketball(x, 252.44)
    for (const s of [-1, 1]) {
      box(root, navy, x, 1.56, 252.44 + s * 11.63, 0.19, 3.12, 0.19)
      box(root, navy, x, 2.75, 252.44 + s * 10.84, 0.14, 0.15, 1.68)
    }
  }
  turf(root, 'grass', 533.28, 180.51, 72.46, 108.9)
  turf(root, 'rec', 615.48, 205.9, 75.4, 118.11)
  for (const [x, z, a] of [
    [533.2, 131.31, Math.PI],
    [533.2, 229.71, 0],
    [615.48, 150.94, Math.PI],
    [615.48, 260.86, 0],
    [574.72, 163.2, -half],
    [574.72, 192.63, -half],
    [652.09, 174.52, half],
    [652.09, 234.57, half],
  ])
    soccerGoal(root, yard, x, z, a)
  for (const x of [497, 570])
    for (const z of [138, 180, 222]) light(root, lights, x, z, x === 497 ? half : -half, true)
  for (const x of [577.69, 653.4])
    for (const z of [158, 255]) light(root, lights, x, z, x < 610 ? half : -half, true)
  boundary(root, yard, panels, 492.41, 238.49, 556.38, 238.49)
  boundary(root, yard, panels, 560.42, 238.49, 572.25, 238.49)
  for (const [a, b] of [
    [146.3, 248.72],
    [252.35, 265.54],
  ])
    boundary(root, yard, panels, 576.67, a, 576.67, b)
  for (const z of [146.3, 265.54]) boundary(root, yard, panels, 576.67, z, 654.4, z)
  boundary(root, yard, panels, 654.4, 146.3, 654.4, 265.54)
  // Slim shelter on the west touchline of the shared path.
  for (const z of [211.35, 222.74]) box(root, steel, 572.35, 1.46, z, 0.14, 2.92, 0.14)
  box(yard, navy, 571.39, 2.83, 217.1, 2.95, 0.16, 12.96).rotation.z = -0.1
  box(root, 0x195d9a, 571.52, 0.41, 217.1, 0.62, 0.14, 10.21)

  lights.install(root)
  for (let i = 0; i < 11; i++) {
    plant(0, 574.8 + i * 7.41, 270.7 + 0.69 * Math.cos(i * 2.45), 10 + 0.93 * Math.sin(i))
    plant(1, 570.48 + i * 7.81, 139.4 + 1.95 * Math.sin(i * 1.66), 10.7 + 1.91 * Math.cos(i))
  }
  for (let j = 0; j < 7; j++) plant(0, 659.12 + Math.sin(j * 3), 155.3 + 16.48 * j, 10.65)
  for (let j = 0; j < 10; j++) plant(2, 523.28, 239.44 + j * 2.89, 2.3)
}

function practice(root, panels) {
  const lights = equipment()
  const courts = group(root)
  turf(root, 'west', 575.94, 645.37, 61.48, 119.83)
  turf(root, 'east', 637.76, 645.37, 59.21, 119.83)
  const shape = new Shape()
  for (const [i, [x, z]] of ribbon(3.04, runningPath).entries()) {
    if (i === 0) shape.moveTo(x, -z)
    else shape.lineTo(x, -z)
  }
  const track = new ShapeGeometry(shape)
  track.deleteAttribute('uv')
  track.computeBoundingBox()
  mesh(root, track, 0x875951, 0, 0.018, 0).rotateX(-half)
  for (const x of [545.1, 606.89, 667.86]) {
    for (const z of [588.8, 644.6, 702.1]) {
      if (x === 667.86 && z > 700) continue
      light(root, lights, x, z, x === 545.1 ? half : -half, true)
    }
  }
  for (const x of [575.94, 637.76])
    for (const s of [-1, 1]) {
      const z = 645.37 + s * 54.86
      const gold = 0xf4bf22
      box(root, gold, x, 1.46, z + s * 1.85, 0.16, 2.92, 0.16)
      box(courts, gold, x, 2.86, z + 0.93 * s, 0.15, 0.14, 1.97)
      box(courts, gold, x, 3.05, z, 5.71, 0.14, 0.12)
      for (const k of [-1, 1]) box(courts, gold, x + 2.82 * k, 6.1, z, 0.105, 6.2, 0.105)
    }
  boundary(root, courts, panels, 544.31, 584.56, 544.31, 705.78)
  for (const z of [584.56, 705.78]) boundary(root, courts, panels, 544.31, z, 668.34, z)
  for (const [start, end] of [
    [584.56, 665.98],
    [670.72, 675.87],
    [677.79, 680.47],
  ])
    boundary(root, courts, panels, 668.34, start, 668.34, end)
  const wall = screen(root, courts, 668.34, 695, 18.88, -half, 3.02)
  label(wall, 'P A N T H E R S', 0, 1.61, 0.08, 15.69, 1.95, 0, null)
  light(root, lights, 667.77, 679, -half, true)
  lights.install(root)
  box(root, 0x1c61a0, 667.06, 0.56, 673.2, 0.53, 0.084, 3.53)
  box(root, 0x245394, 667.34, 0.8, 673.2, 0.12, 0.38, 3.53)
  for (const z of [671.89, 674.43]) box(courts, steel, 667.06, 0.25, z, 0.36, 0.53, 0.085)
}

function gateTrees(plant) {
  // The woods break for the grandstand entrance and the palm promenade
  // terminates either side of the north goal.
  for (const x of [411.64, 421.79])
    for (const z of [579.29, 590.31, 601.56, 611.23, 622.27, 654.4, 667.2])
      plant(1, x + 1.81 * Math.sin(z), z + Math.cos(x + z), 10.15 + Math.sin(z))
  for (const x of [447.37, 454.87, 462.86, 470.87, 478.68, 486.15, 496.58, 504.28, 512.3])
    for (const z of [561.69, 569.74]) plant(0, x, z, 10.81 + 0.82 * Math.cos(z + x))
  for (const [x, z] of [
    [528, 559.9],
    [531, 569.7],
    [555.63, 573.93],
    [570.36, 573.99],
    [593.27, 574.2],
    [618.3, 574.2],
    [637.73, 573.73],
  ])
    plant(1, x, z, 9.85)
  // Unobstructed ticket and student plazas, with shade off the gate axes.
  for (const [x, z] of [
    [693.12, 938.02],
    [712.1, 935.32],
    [737.42, 927.79],
    [746.64, 924.72],
    [798.8, 924.54],
    [808.06, 927.84],
    [834.07, 933.62],
    [864, 954.81],
    [873.4, 958.2],
    [875, 1058.68],
    [874.33, 1064.08],
    [688.35, 1070.28],
    [711.33, 1086.8],
    [739.21, 1099.46],
    [792.84, 1099.36],
    [836.25, 1088.09],
  ])
    plant(1, x, z, 9.32 + Math.sin(z))
  for (let i = 0; i < 7; i++) plant(0, 874.15, 1000.71 + i * 5, 10.18 + 0.87 * Math.sin(i))
  for (const x of [660.77]) for (const z of [993.5, 1002.13]) plant(0, x, z, 9.81)
}

export function fieldGrounds(root, plant) {
  tennis(root, plant)
  const panels = []
  northFields(root, plant, panels)
  practice(root, panels)
  gateTrees(plant)
  diamondGrounds(root, plant)
  return panels
}
