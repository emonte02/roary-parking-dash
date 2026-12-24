import * as T from 'three'
import { box, mesh, label, navy, group, cyl } from '../../art.js'
import { face, mass, steps, concrete, windowGrid } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { bronze, pi, frontage, entry } from './detail.js'
import { shellStone } from './stone.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { paving } from '../../plazas.js'
import { hedge } from './arcade.js'

const ivory = 0xeeeae4,
  joint = 0xb6afa6,
  brick = 0x995f4f,
  butter = 0xefd292

function lettering(g, lines, y, z, w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = lines.length * 80
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.font = 'bold 64px Georgia'
  ctx.textAlign = 'center'
  lines.forEach((line, i) => ctx.fillText(line, 256, 61 + i * 80, 495))
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  mesh(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, alphaTest: 0.38 }), 0, y, z)
}

function panel(g, w, h = 5.4) {
  box(g, ivory, 0, h / 2, 0.04, w, h, 0.1)
  const n = Math.round(w / 1.8)
  for (let i = 1; i < n; i++) box(g, joint, w * (i / n - 0.5), h / 2, 0.093, 0.017, h, 0.009)
  for (let y = 1.35; y < h - 0.05; y += 1.35) box(g, joint, 0, y, 0.094, w, 0.018, 0.009)
  box(g, 0xd1d1ca, 0, h, 0.06, w, 0.095, 0.19)
}
function metalDoors(g, x, base = 0) {
  box(g, 0x979691, x, base + 1.24, 0.11, 2.24, 2.48, 0.085)
  for (const s of [-1, 1]) {
    box(g, 0xe2e0d9, x + s * 0.55, base + 1.18, 0.16, 1.09, 2.36, 0.05)
    box(g, bronze, x + s * 0.09, base + 1.05, 0.21, 0.035, 0.21, 0.08)
  }
  box(g, ivory, x, base + 2.52, 0.19, 2.43, 0.13, 0.42)
}
function lamp(g, x) {
  box(g, bronze, x, 2.86, 0.39, 0.055, 0.058, 0.68)
  box(g, bronze, x, 3.04, 0.65, 0.25, 0.32, 0.26)
  box(g, 0xf3eacf, x, 2.95, 0.65, 0.255, 0.11, 0.265)
}
function pane(g, x, y, w, h, z = 0.12) {
  box(g, bronze, x, y, z, w, h, 0.09)
  box(g, glazing, x, y, z + 0.05, w - 0.13, h - 0.13, 0.035)
  box(g, 0x494542, x, y - h / 2, z + 0.1, w + 0.1, 0.08, 0.23)
}

// The stone portal projects past the scored wall. Keep the jambs, returns
// and soffit in one mesh so the doorway stays recessed from oblique views.
function resourceCenter(root, plant, clip) {
  const g = face(root, 1242.6, 647.9, -pi / 2)
  const profile = new T.Shape()
  profile.moveTo(-4.9, 0)
  for (const [x, y] of [
    [-1.38, 0],
    [-1.38, 2.77],
    [1.38, 2.77],
    [1.38, 0],
    [4.9, 0],
    [4.9, 4.65],
    [-4.9, 4.65],
  ])
    profile.lineTo(x, y)
  profile.closePath()
  for (const s of [-1, 1]) {
    const x = s * 3.28
    const hole = new T.Path()
    hole.moveTo(x - 0.77, 1.25)
    hole.lineTo(x - 0.77, 2.77)
    hole.lineTo(x + 0.77, 2.77)
    hole.lineTo(x + 0.77, 1.25)
    hole.closePath()
    profile.holes.push(hole)
    pane(g, x, 2.01, 1.55, 1.53, 1.17)
    for (let i = -5; i <= 5; i++) box(g, 0x596066, x + i * 0.12, 2.01, 1.25, 0.019, 1.39, 0.018)
    box(g, bronze, x, 1.24, 1.4, 1.65, 0.07, 0.33)
    box(g, ivory, s * 3.13, 0.54, 0.73, 3.48, 1.08, 1.29)
    clip(root, 1239.98, 647.9 + s * 3.22, 1.43, 3.44, 0.76)
  }
  const stone = new T.ExtrudeGeometry(profile, { depth: 1.45, bevelEnabled: false })
  mesh(g, stone, shellStone(stone), 0, 0, -0.04)
  box(g, 0xd8d6ca, 0, 4.7, 0.72, 9.91, 0.11, 1.58)
  box(g, ivory, 0, 3.89, 1.54, 0.41, 0.4, 0.27)
  box(g, bronze, 0, 3.89, 1.68, 0.25, 0.23, 0.02)
  box(g, bronze, 0, 1.15, 0.14, 1.08, 2.3, 0.08)
  box(g, 0x20232a, 0, 1.14, 0.2, 0.89, 2.08, 0.052)
  box(g, 0xc5a56e, -0.415, 1.01, 0.25, 0.034, 0.34, 0.062)
  for (const [i, word] of ['DISABILITY', 'RESOURCE', 'CENTER'].entries())
    label(g, word, 0, 1.61 - i * 0.11, 0.23, i === 2 ? 0.46 : 0.67, 0.103, 0, null, 'white', 'Georgia')
  box(g, 0x898579, -1.01, 1.03, 0.15, 0.16, 0.19, 0.09)
  box(g, concrete, 0, 0.031, 2.69, 2.89, 0.065, 5.34)
  box(g, bronze, 0, 0.073, 2.06, 1.68, 0.017, 1.16)
  box(g, bronze, 1.24, 0.48, 2.08, 0.046, 0.96, 0.05)
  label(g, 'Resource Center', 1.24, 0.94, 2.13, 0.63, 0.17)
  box(root, 0x57524b, 1235.69, 0.047, 649, 0.12, 0.018, 26)
  for (const z of [639.85, 641.25, 642.44, 653.91, 655.56, 657.3, 659.34, 660.8])
    plant(0, 1239.7 + 0.4 * Math.sin(z * 3), z, 7 + 0.95 * Math.cos(z * 5))
}
function playYard(root, clip) {
  const g = group(root, 1243.21, 0, 636.22)
  box(g, 0x946e4b, 0, 0.05, 0, 7.7, 0.09, 5.44)
  for (const s of [-1, 1]) {
    for (const f of [face(g, 0, s * 2.7), face(g, s * 3.84, 0, pi / 2)]) {
      const w = f.rotation.y ? 5.4 : 7.7
      for (const y of [0.18, 1.09]) box(f, bronze, 0, y, 0, w, 0.047, 0.05)
      for (let j = 0; j <= Math.round(w * 5); j++) box(f, bronze, j / 5 - w / 2, 0.59, 0, 0.029, 1.03, 0.03)
    }
  }
  clip(g, -3.82, 0, 0.72, 5.7, 0.96)
  clip(g, 0, 2.61, 7.36, 0.76, 0.88)
  cyl(g, 0x286355, 1.41, 0.18, -0.73, 1.13, 0.32)
  for (const z of [0.23, 1.27]) {
    box(g, 0xe5c6a2, -1.36, 0.64, z, 1.54, 1.26, 0.11)
    for (const x of [-1.85, -1.36, -0.87]) box(g, 0x795949, x, 0.94, z, 0.23, 0.31, 0.13)
  }
  box(g, 0x2b5c85, -1.36, 0.81, 0.75, 1.5, 0.17, 1.02)
  box(g, 0xb44138, 0.1, 0.49, 0.75, 1.77, 0.14, 0.76).rotation.z = -0.45
}

function flagWalk(root, plant, clip) {
  const g = face(root, 1242.6, 650.375, -pi / 2)
  for (const [z, d] of [
    [641, 3.64],
    [657.2, 8.42],
  ])
    box(root, 0x806147, 1240.77, 0.03, z, 3.52, 0.056, d)
  box(root, concrete, 1237.36, 0.018, 649, 3.52, 0.048, 26)
  panel(g, 22.15)
  for (const x of [-10.09, -8.42, 3.76, 6.37, 9.22]) pane(g, x, 1.99, 1.38, 1.37)
  for (const x of [-7.7, 5, 10.58]) lamp(g, x)
  resourceCenter(root, plant, clip)
  clip(root, 1241.63, 656.98, 1.23, 7.32, 0.65)
  for (const [x, z, w, yaw] of [
    [1245.125, 661.45, 5.05, 0],
    [1247.65, 663.175, 3.45, -pi / 2],
    [1247.65, 634.9, 8.8, -pi / 2],
    [1245.125, 639.3, 5.05, pi],
    [1251.1, 628.55, 3.9, -pi / 2],
    [1259.45, 626.6, 16.7, pi],
  ]) {
    const bay = face(root, x, z, yaw)
    panel(bay, w)
    if (x === 1247.65) metalDoors(bay, z < 640 ? -2.15 : 0)
    if (w === 5.05) lamp(bay, -1.58)
  }
  box(root, concrete, 1242.47, 0.02, 663.35, 10.36, 0.063, 3.29)
  box(root, concrete, 1243.71, 0.02, 632.07, 7.81, 0.063, 2.79)
  box(root, concrete, 1248.98, 0.33, 667.14, 3.71, 0.66, 3.86)
  clip(root, 1248.98, 667.14, 3.35, 3.55, 0.53, 0.65)
  for (const x of [1247.78, 1249, 1250.13]) plant(0, x, 667, 8.5)
  playYard(root, clip)
  box(root, concrete, 1256.3, 0.35, 623.35, 18.63, 0.7, 2.35)
  clip(root, 1256.3, 623.35, 18.2, 1.95, 1.03, 0.69)
  for (let i = 0; i < 12; i++) plant(2, 1248 + i * 1.44, 621.67, 0.82)
}

// Rounded brick seat wall and inset lawn. Keep the east-west shortcut
// open along its north edge, including the return to the palm court.
function brickPattern(geo) {
  const size = 128,
    bytes = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = (x + y + 128) % 128,
        b = (y - x + 128) % 128
      const vertical = ((a >> 4) + (b >> 4)) % 2
      const joint = vertical ? a % 8 === 0 || b % 16 === 0 : b % 8 === 0 || a % 16 === 0
      const c = joint ? 149 : 218 + Math.floor(35 * Math.sin((a >> 3) * 84 + (b >> 3) * 33))
      bytes.set([c, c, c, 255], 4 * (y * size + x))
    }
  const tex = new T.DataTexture(bytes, size, size)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.needsUpdate = true
  const { position: p, uv } = geo.attributes
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 1.6, p.getY(i) / 1.6)
  return tex
}

function garden(root, plant) {
  paving(root, 1226, 589, 19.6, 11.25)
  paving(root, 1219.6, 582.55, 4.9, 3.51)
  paving(root, 1226.6, 597.85, 17.04, 6.6)

  const ring = new T.SplineCurve(
    [
      [1219.85, 596],
      [1221.6, 594.83],
      [1227, 594.84],
      [1232.53, 595.56],
      [1233.21, 597.7],
      [1231.58, 599.43],
      [1224, 600.71],
      [1220.45, 599.45],
      [1219.85, 596],
    ].map(([x, z]) => new T.Vector2(x, z)),
  )
    .getPoints(48)
    .slice(0, -1)
  const outline = (k) => ring.map((p) => [1226 + (p.x - 1226) * k, 597.5 + (p.y - 597.5) * k])
  // Curved bed edges must stop the player even after static batching.
  const wall = mass(root, outline(1), 0, 0.4, brick)
  const edge = outline(1)
  wall.userData.barriers = edge.map(([x, z], i) => {
    const [u, v] = edge[(i + 1) % edge.length]
    return [(x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z), Math.atan2(z - v, u - x), 0, 0.46, 0.09]
  })
  wall.material = new T.MeshLambertMaterial({ color: brick, map: brickPattern(wall.geometry) })
  mass(root, outline(1.009), 0.4, 0.46, 0xb77d68)
  mass(root, outline(0.955), 0.46, 0.475, 0x729447)
  for (const x of [1223.65, 1227.6]) plant(1, x, 596.2, 8.55)
  for (let i = 0; i < 13; i++)
    plant(i % 3 ? 3 : 2, 1225 + 3.15 * Math.cos(i * 0.41), 596.71 + 1.33 * Math.sin(i * 0.41), 1.25)
  const sign = face(root, 1219.98, 595.99, -1.97)
  box(sign, navy, 0, 0.83, 0, 1.33, 0.86, 0.17)
  box(sign, 0xefbd40, 0, 1.24, 0, 1.38, 0.15, 0.19)
  lettering(sign, ['Ernest R. Graham', 'University and', 'Student Center'], 0.86, 0.094, 1.18, 0.52)
  const bed = Array.from({ length: 24 }, (_, i) => [
    1231.1 + 5.37 * Math.cos((i * pi) / 12),
    606.86 + 1.81 * Math.sin((i * pi) / 12),
  ])
  mass(root, bed, 0, 0.31, brick)
  mass(
    root,
    bed.map(([x, z]) => [1231.1 + (x - 1231.1) * 0.956, 606.86 + (z - 606.86) * 0.9]),
    0.31,
    0.32,
    0x504333,
  )
  for (let i = 0; i < 11; i++)
    plant(i % 4 ? 2 : 4, 1226.97 + i * 0.81, 606.82 + Math.cos(i * 2.55) * 0.73, i % 4 ? 1.45 : 4.27)
  plant(1, 1230, 606.9, 8)
}

// Four risers face the fountain. The landing continues east beneath
// the upper floor to two separate pairs of doors.
function westLanding(root, clip, plant) {
  const landing = face(root, 1233.45, 583.31, -pi / 2)
  steps(landing, 5.24, 4, [-2.36, 2.36], 0xabaeaf)
  box(landing, concrete, 0, 0.32, -8.995, 5.24, 0.64, 18.03)
  for (let i = 1; i < 12; i++) box(landing, 0xbab6ad, 0, 0.642, -i * 1.5, 5.22, 0.006, 0.022)
  {
    const u = 2.37
    box(landing, 0xb9bcbc, u, 1.56, -6.45, 0.056, 0.06, 12.92)
    for (let i = 0; i <= 7; i++) box(landing, 0xb9bcbc, u, 1.08, -i * 1.83, 0.049, 0.96, 0.049)
  }
  box(landing, ivory, 2.53, 0.38, -6.67, 0.24, 0.76, 13.4)
  // The inset at the far end is in the walkable footprint as well.
  const doors = face(root, 1251.4, 583.3, -pi / 2)
  box(doors, 0xaba9a1, 0, 2.15, 0.026, 5.4, 3.09, 0.064)
  for (const u of [-1.6, 1.6]) {
    entry(doors, u, 0.068, 0.64, 1, 0.85)
    box(doors, 0x494644, u, 0.653, 0.92, 1.92, 0.02, 1.13)
  }
  box(doors, ivory, 0, 2.12, 0.16, 1.11, 2.96, 0.27)
  box(doors, navy, 0, 2.64, 0.31, 0.61, 0.25, 0.035)
  box(doors, 0xbcb9ad, 0, 3.83, 1.9, 5.4, 0.43, 3.82)
  box(doors, ivory, 0, 4.95, 1.88, 5.4, 1.89, 3.8)
  windowGrid(doors, 0, 5.52, 3.82, 5.19, 1.48, 5, 1, bronze, 0.063)
  box(doors, ivory, 0, 6.39, 3.83, 5.49, 0.24, 0.31)
  box(doors, 0x343c52, -2.27, 1.13, 3.29, 0.42, 0.98, 0.42)
  const wall = face(root, 1240.06, 580.6)
  panel(wall, 15.1, 8.06)
  metalDoors(wall, 6.74, 0.64)
  for (const x of [-2.83, 1.4]) lamp(wall, x)
  clip(root, 1239.8, 586.96, 12.41, 1.56, 0.99)
  for (const x of [1237.35, 1242.61]) plant(1, x, 589.12, 8.3)
}

function fountainWing(root, plant, clip) {
  const g = face(root, 1227.5, 580.6)
  box(g, butter, 0, 2.25, 0.07, 10, 4.5, 0.16)
  box(g, brick, 0, 0.33, 0.18, 10, 0.66, 0.11)
  box(g, 0xc2a476, 0, 3.38, 0.16, 10, 0.02, 0.02)
  for (const x of [-4.08, -2.36, 2.37, 4.05]) pane(g, x, 2.12, 1.29, 0.84, 0.21)
  for (const x of [-3.25, 3.23]) box(g, ivory, x, 3.82, 0.29, 0.34, 0.16, 0.26)

  // Openings on the short return and the sunken brick apron.
  const [side, w] = frontage(root, [1212, 574.1], [1222.5, 580.6])
  box(side, butter, 0, 2.25, 0.07, w, 4.5, 0.17)
  box(side, brick, 0, 0.33, 0.18, w, 0.66, 0.11)
  for (const x of [-2, 1.72]) metalDoors(side, x, 0.96)
  box(side, concrete, 0, 0.48, 2.64, w, 0.96, 5.04)
  // The flights run parallel to the wall and meet the raised service landing.
  for (const s of [-1, 1]) {
    const stair = face(side, (s * w) / 2, 2.64, (s * pi) / 2)
    steps(stair, 5.04, 6, [-2.23, 2.23], 0xa5a39f)
    for (const u of [-2.41, 2.41]) box(stair, ivory, u, 0.64, 1.17, 0.17, 1.12, 2.51).rotation.x = 0.39
  }
  box(side, ivory, 0, 3.79, 0.91, 10.1, 0.15, 2.11)
  box(g, 0xb68870, -0.45, 0.041, 2.74, 10.75, 0.08, 5.13)
  for (let j = 0; j < 17; j++) box(g, 0x946a5a, -0.45, 0.084, 0.26 + 0.3 * j, 10.75, 0.01, 0.015)
  for (let j = 0; j < 36; j++) box(g, 0x946a5a, -5.7 + 0.3 * j, 0.084, 2.74, 0.012, 0.01, 5.13)
  box(g, brick, -0.47, 0.26, 5.13, 6.87, 0.52, 0.37)
  box(g, 0xb97960, -0.47, 0.55, 5.13, 6.99, 0.075, 0.43)
  for (const x of [-3.9, 2.96, 4.71]) {
    box(g, brick, x, 0.39, 5.13, 0.38, 0.78, 0.38)
    box(g, 0xbb7960, x, 0.81, 5.13, 0.41, 0.07, 0.41)
  }
  westLanding(root, clip, plant)
  const end = face(root, 1248.2, 595.45, -pi / 2)
  panel(end, 18.91, 8.53)
  metalDoors(end, -6.64)
  for (const x of [-3.57, 0.53, 4.63, 8.07]) {
    const width = x > 7 ? 2.15 : 3.07
    for (const y of [2, 6.91]) {
      pane(end, x, y, width, 1.25)
      for (const s of [-1, 0, 1]) box(end, bronze, x + s * width * 0.25, y, 0.22, 0.046, 1.25, 0.06)
      box(end, bronze, x, y, 0.22, width, 0.045, 0.06)
    }
  }
  for (const z of [590.4, 592.49, 599.3, 601.4, 603.55])
    plant(0, 1241 + 2.1 * Math.cos(z * 2), z, 10 + Math.sin(z))
  clip(root, 1243, 601.1, 7.9, 1.23, 0.96)
  garden(root, plant)
}

export function westCourt(root, plant) {
  // Batch the textured hedges together, keeping a separate walk barrier
  // for each bed so the approach through the middle remains open.
  const cuts = [],
    barriers = []
  let finish
  function clip(parent, x, z, w, d, h, base = 0) {
    const bush = hedge(parent, x, z, w, d, h, base)
    finish = bush.material
    bush.updateWorldMatrix(true, false)
    const local = root.matrixWorld.clone().invert().multiply(bush.matrixWorld)
    cuts.push(bush.geometry.applyMatrix4(local))
    const pos = new T.Vector3().setFromMatrixPosition(local)
    barriers.push([pos.x, pos.z, w, 0, base, base + h + 0.12, d])
    bush.removeFromParent()
  }
  // A single bounding sphere would submit the entire PC garden
  // when looking into the doors from the landing.
  for (const build of [flagWalk, fountainWing]) {
    build(root, plant, clip)
    const leaves = mesh(root, mergeGeometries(cuts), finish, 0, 0, 0)
    leaves.userData.barriers = barriers.splice(0)
    cuts.length = 0
  }
}
