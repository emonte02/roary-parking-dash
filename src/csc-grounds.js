import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { cscPoint, site } from './csc-site.js'
import { box, cyl, group, label, mesh, navy, white } from './art.js'

const ink = 0x343c41,
  concrete = 0xddd4c2,
  steel = 0x687376,
  access = 0x3079b2
const half = Math.PI / 2

function stripe(p, color, x, z, u, v, w = 0.11, h = 0.07) {
  box(p, color, (x + u) / 2, h, (z + v) / 2, w, 0.017, Math.hypot(x - u, z - v)).rotation.y = Math.atan2(
    x - u,
    z - v,
  )
}
function hatch(p, x, z, width, depth, color = white) {
  for (let j = 0; j < depth - width * 0.52; j += 0.84)
    stripe(p, color, x, z + j, x + width, z + j + width * 0.52, 0.125)
}
function parking(p) {
  // Work from the same row boundaries as the exported parked-car centres.
  // Draw shared stripes only once and keep the hatched aisles car-free.
  for (const rows of Object.values(site.rows))
    for (const [side, x, z, count, pitch = 2.74] of rows) {
      const row = group(p, x, 0, z)
      const vertical = side === 'E' || side === 'W'
      if (vertical) row.rotation.y = -half
      const dir = side === 'E' || side === 'N' ? -1 : 1
      const ada = pitch > 3.5
      for (let j = 0; j <= count; j++) {
        const u = j * pitch
        stripe(row, ada ? access : white, u, -2.66, u, 2.66, ada ? 0.145 : 0.099)
        if (j === count) continue
        const center = u + pitch / 2
        if (ada || (side === 'N' && z < 0) || (side === 'W' && x > 60))
          box(row, ada ? access : concrete, center, 0.14, dir * 2.26, 1.84, 0.21, 0.21)
        if (ada) {
          const placard = group(row, center, 0, dir * 3.01)
          if (dir > 0) placard.rotation.y = Math.PI
          cyl(placard, ink, 0, 1.06, 0, 0.027, 2.12)
          box(placard, white, 0, 1.89, 0, 0.43, 0.57, 0.04)
          label(placard, '♿', 0, 1.97, 0.025, 0.36, 0.36, 0, '#1260ad')
          label(placard, 'DISABLED', 0, 1.73, 0.031, 0.39, 0.097, 0, null, '#1252a4')
          const symbol = label(placard, '♿', 0, 0.083, -3.99, 1.23, 1.24, 0, '#1768ac')
          symbol.rotation.x = -half
        }
      }
    }
  for (const [x, z] of [
    [2.87, 24.45],
    [11.71, 24.45],
    [-43.84, -55.5],
  ])
    hatch(p, x, z, 1.49, 5.29)
  hatch(p, -18.78, -6.63, 1.48, 5.18)
  // Short cart bays at the west return of the arcade.
  for (let i = 0; i < 5; i++) stripe(p, white, -2.91, 15.2 + i * 1.7, 0.18, 15.2 + i * 1.7, 0.08)
  for (let i = 0; i < 4; i++) {
    box(p, concrete, 0.07, 0.121, 16.05 + i * 1.7, 0.19, 0.17, 1.54)
    label(p, 'GOLF CART', -0.035, 0.13, 16.05 + i * 1.7, 1.14, 0.144, -half, '#e2dbca', '#353636')
  }
  for (const [z0, z1] of [
    [30.25, 36.55],
    [50.26, 56.35],
  ])
    for (let z = z0; z < z1; z += 0.81) box(p, white, 30.43, 0.077, z, 2.41, 0.022, 0.403)
  for (let x = 68.99; x < 75.42; x += 0.87) box(p, white, x, 0.077, 0.12, 0.43, 0.025, 2.56)
  for (const [x, z] of [
    [-55.2, 3.97],
    [-55.2, -68.2],
  ]) {
    stripe(p, white, x - 1.28, z, x + 1.21, z, 0.16)
    for (const side of [-1, 1]) stripe(p, white, x - 0.18, z + side * 0.52, x + 1.24, z, 0.16)
  }
  stripe(p, 0xefbd55, 34.58, 28.32, 81.8, 28.32, 0.08)
  // Low retaining edges around the narrow shade-tree strips.
  for (const x of [-36.3, -16.58]) {
    for (const dx of [-0.99, 0.99]) box(p, concrete, x + dx, 0.09, 24.7, 0.16, 0.176, 33.65)
    for (const z of [6.9, 42.6])
      for (const dz of [-1, 1]) box(p, concrete, x, 0.09, z + dz, 10.44, 0.17, 0.16)
  }
  for (const z of [42.32, 44.36])
    for (const [u, v] of [
      [-0.81, 27.41],
      [31.35, 62.28],
    ])
      box(p, concrete, (u + v) / 2, 0.09, z, v - u, 0.172, 0.156)
}
function lamp(p, x, z, tall = false) {
  const height = tall ? 8.73 : 3.73
  cyl(p, concrete, x, 0.31, z, 0.219, 0.62)
  cyl(p, ink, x, height / 2, z, 0.068, height)
  if (tall) {
    box(p, ink, x, height, z, 1.34, 0.11, 0.11)
    for (const s of [-1, 1]) {
      box(p, ink, x + 0.81 * s, height + 0.04, z, 0.69, 0.24, 0.58)
      box(p, white, x + 0.81 * s, height - 0.099, z, 0.52, 0.05, 0.43)
    }
  } else {
    cyl(p, 0xe4ddcb, x, height, z, 0.169, 0.38)
    cyl(p, steel, x, height - 0.22, z, 0.238, 0.062)
    cyl(p, steel, x, height + 0.21, z, 0.487, 0.069)
    for (const a of [-1, 1]) box(p, steel, x + a * 0.165, height, z, 0.034, 0.47, 0.063)
  }
}

// Clip the shrubs into long low beds. All bushes use a single draw call.
// Vary the leaf tint in world space so broad hedges keep a fine grain.
function hedging(p) {
  const transforms = []
  function hedge(x, z, u, v, h = 1, w = 1.1) {
    const dist = Math.hypot(x - u, z - v),
      n = Math.ceil(dist / 1.42)
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n,
        height = h * (1 + 0.023 * Math.cos(17 * i + u))
      const mat = new T.Matrix4().makeRotationY(Math.atan2(z - v, u - x))
      mat.scale(new T.Vector3(dist / n + 0.48, height, w * (1 + 0.045 * Math.sin(11 * i + v))))
      transforms.push(mat.setPosition(x + (u - x) * f, height * 0.46, z + (v - z) * f))
    }
  }
  hedge(37, 26.46, 46.6, 26.27, 0.84, 1.01)
  hedge(46.6, 26.27, 54, 25.21, 0.93, 1.23)
  hedge(54, 25.21, 60.7, 23.5, 0.9, 1.27)
  hedge(62, 22.38, 62, 4.29, 1.04, 1.41)
  hedge(6.01, 14.31, 11.53, 17.56, 0.72, 0.81)
  hedge(16.67, 21.59, 26.17, 24.93, 0.73, 1.08)
  hedge(0.93, 15.28, 1.43, 21.89, 1.19, 1.89)
  hedge(-2.23, 10.18, 0.89, 13.47, 0.77, 1.24)
  hedge(-52.4, -50.7, -52.4, -34.6, 2.55, 1.47)
  hedge(78.76, -49.5, 78.76, -19.85, 3.62, 2.62)
  hedge(-31.52, -88, -31.52, -56.52, 1.12, 0.66)
  hedge(36.5, -15.34, 41.59, -15.34, 0.71, 1)
  hedge(26.51, -8.79, 11.52, -9.68, 0.57, 1.1)
  const mat = new T.MeshLambertMaterial({ color: 0x608831 })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 shrub;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      shrub=(instanceMatrix*vec4(position,1.)).xyz;
    `,
      )
    s.fragmentShader =
      'varying vec3 shrub;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 a=fract(floor(shrub*21.)*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      float leaf=fract((a.x+a.y)*a.z);
      diffuseColor.rgb*=(.5+leaf*.97)*(.45+.65*smoothstep(.0,.83,shrub.y));
    `,
      )
  }
  const shrubs = new T.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.29), mat, transforms.length)
  transforms.forEach((t, i) => shrubs.setMatrixAt(i, t))
  p.add(shrubs)
}
function trees(plant) {
  const palm = (x, z, h) => plant(0, ...cscPoint(x, z), h)
  // The flowering climber wraps the last pier beside the east wing.
  for (let j = 0; j < 9; j++) {
    const x = 37.06 + 0.21 * Math.sin(j * 1.73)
    plant(3, ...cscPoint(x, 26.18), 0.87 + 0.17 * Math.cos(j), 0.39 + j * 0.47)
  }
  plant(3, ...cscPoint(36.77, 25.68), 1.18, 4.07)
  plant(3, ...cscPoint(35.94, 25.57), 0.84, 4.05)
  plant(2, ...cscPoint(35.9, 24.64), 1.37)
  const oak = (x, z, h) => plant(1, ...cscPoint(x, z), h)
  for (const [x, z, h] of [
    [2.25, 12.5, 11.9],
    [1.32, 14.2, 10.8],
    [2.88, 16.27, 12.3],
    [14.81, 21.21, 11.97],
    [26.88, 26.59, 12.55],
    [37.45, 26.36, 12.16],
    [43.23, 25.99, 12.67],
    [49.68, 25.06, 11.78],
    [55.78, 24.27, 12.21],
    [61.4, 23.51, 11.95],
    [-14.6, -6.89, 11.2],
    [-5.39, -5.25, 10.4],
    [-1, -4.06, 12.54],
    [40.37, -11.42, 10],
  ])
    palm(x, z, h)
  for (const [x, z, h] of [
    [-36.32, 6.85, 9.8],
    [-36.3, 21.15, 8.29],
    [-36.3, 42.52, 10.74],
    [-16.58, 6.96, 10.88],
    [-16.58, 26.56, 9.25],
    [-16.58, 42.34, 10.21],
    [-1.78, 40.09, 9.4],
    [10.54, 43.36, 9.56],
    [17.72, 43.33, 8.1],
    [28.49, 43.49, 8.22],
    [63.21, 42.88, 8.86],
    [79.42, 25.17, 10.27],
    [1.26, 25.42, 8.6],
    [14.42, -5.45, 8.51],
  ])
    oak(x, z, h)
  for (let i = 0; i < 14; i++) {
    const x = -43.42 + i * 8.46
    if (x > 27 && x < 33) continue
    palm(x, x < -12 ? 60.7 : 65.29, 10.87 + 1.55 * Math.sin(i * 11))
  }
  for (let i = 0; i < 5; i++) palm(79.83, 33.83 + i * 5.77, 7.3 + Math.sin(i))
  for (let j = 0; j < 16; j++) {
    const x = -39.4 + j * 1.69
    if (Math.abs(x + 41.87) < 1.58 || Math.abs(x + 11.28) < 1.58) continue
    if (j % 3 === 0) palm(x, -8.34, 6.7 + Math.cos(j))
    plant(2, ...cscPoint(x, -8.36), 2.41 + 0.87 * Math.sin(j * 8))
  }
  for (const [x, z, h] of [
    [2, 17, 2],
    [-2, 10, 1.18],
    [13, 21, 1.25],
    [25, 23, 1.4],
    [2, 19, 2.55],
    [22, 22, 1.19],
    [40, -9, 1.78],
  ])
    for (let i = -1; i <= 1; i++) plant(2, ...cscPoint(x + 0.79 * i, z), h)
}

// The three poles sit between the ADA row and the entry. Fold the cloth
// away from the poles so the crest remains visible on the west approach.
function flags(p) {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 576
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f9f5e9'
  ctx.fillRect(0, 0, 384, 384)
  ctx.fillStyle = '#aa2839'
  for (let j = 0; j < 13; j += 2) ctx.fillRect(0, (j * 192) / 13, 384, 192 / 13)
  ctx.fillStyle = '#1a3560'
  ctx.fillRect(0, 0, 154, 104)
  ctx.fillStyle = 'white'
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 6 - (j % 2); i++) ctx.fillRect(10 + i * 25 + 12 * (j % 2), 6 + j * 11, 5, 5)
  ctx.lineWidth = 22
  ctx.strokeStyle = '#b92e30'
  ctx.beginPath()
  ctx.moveTo(0, 192)
  ctx.lineTo(384, 384)
  ctx.moveTo(384, 192)
  ctx.lineTo(0, 384)
  ctx.stroke()
  ctx.fillStyle = '#dbb051'
  ctx.beginPath()
  ctx.arc(192, 288, 52, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#0b2348'
  ctx.fillRect(0, 384, 384, 192)
  ctx.fillStyle = '#f7c04d'
  ctx.font = 'bold 119px Georgia'
  ctx.textAlign = 'center'
  ctx.fillText('FIU', 192, 521)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const material = new T.MeshLambertMaterial({ map: texture, side: T.DoubleSide })
  for (let i = 0; i < 3; i++) {
    const x = 19.37 + i * 3.05,
      z = 26.25
    cyl(p, 0xdbc3a2, x, 0.075, z, 0.66, 0.2)
    cyl(p, ink, x, 4.6, z, 0.066, 9.2)
    cyl(p, 0xb8954c, x, 9.22, z, 0.104, 0.18)
    const fabric = new T.PlaneGeometry(1, 1, 12, 5)
    const { position, uv } = fabric.attributes
    for (let j = 0; j < position.count; j++) {
      const t = uv.getX(j),
        v = uv.getY(j)
      position.setXYZ(
        j,
        -1.65 * t + 0.13 * Math.sin(7 * t) * t,
        1.07 * (v - 1) - t * t * 0.71,
        0.23 * t * Math.sin(t * 11 + v + i) + t * 0.48,
      )
      uv.setXY(j, t, (2 - i + 0.01 + 0.98 * v) / 3)
    }
    fabric.computeVertexNormals()
    mesh(p, fabric, material, x, 9.09, z)
  }
}
function court(p) {
  const pool = group(p, 6.6, 0, -10.6)
  cyl(pool, 0xc9b293, 0, 0.083, 0, 5.86, 0.103)
  cyl(pool, 0xf3e2c7, 0, 0.151, 0, 4.79, 0.05)
  cyl(pool, 0xc5ad91, 0, 0.19, 0, 3.04, 0.057)
  cyl(pool, 0xebddc8, 0, 0.4, 0, 2.11, 0.68)
  cyl(pool, 0x51a6af, 0, 0.749, 0, 1.86, 0.04)
  for (let j = 0; j < 16; j++) {
    const u = (j * Math.PI) / 8
    box(pool, 0xaf9281, 3.91 * Math.cos(u), 0.183, 3.91 * Math.sin(u), 1.72, 0.026, 0.081).rotation.y = -u
  }
  for (let i = -2; i <= 2; i++)
    stripe(p, concrete, 11.34, -10.56 + i * 0.55, 30.93, -10.6 + i * 2.63, 0.41, 0.043)
  for (let i = 0; i < 5; i++) {
    const x = 16.83 + i * 3.1
    stripe(p, concrete, x, -12.84 - i * 0.64, x, -8.28 + i * 0.64, 0.41, 0.041)
  }
  // Diamond pavers in the two entrance walks.
  for (let j = 0; j < 7; j++)
    for (let k = 0; k < 3; k++)
      box(p, 0xd0b098, 29.7 + 1.81 * k - j * 0.092, 0.077, 19.27 + j * 1.49, 0.64, 0.021, 0.64).rotation.y =
        0.79
  flags(p)
  for (const [x, z] of [
    [14.14, 22.95],
    [27.64, 28.46],
    [40.59, 26.32],
    [59.64, 25.7],
    [-3.81, 9.53],
    [62.69, 3.83],
    [5, -15],
  ])
    lamp(p, x, z)
  for (const [x, z] of [
    [-36.26, 28.29],
    [-16.58, 14.46],
    [44.63, 43.29],
    [-53.74, -84.23],
    [77.57, 54.23],
  ])
    lamp(p, x, z, true)
}
function signs(p) {
  for (const [x, z, angle, lot] of [
    [-56.4, 8.42, -half, 26],
    [80.92, 38.34, half, 26],
    [-52.4, -73, -half, 27],
  ]) {
    const b = group(p, x, 0, z)
    b.rotation.y = angle
    for (const side of [-0.61, 0.61]) box(b, ink, side, 0.92, 0, 0.071, 1.83, 0.1)
    box(b, navy, 0, 1.93, 0, 1.62, 1.1, 0.133)
    box(b, 0xe9b453, 0, 2.36, 0.073, 1.62, 0.21, 0.015)
    label(b, 'FIU', 0, 2.36, 0.09, 0.68, 0.29, 0, null, '#11274a', 'Georgia')
    label(b, 'LOT ' + lot, 0, 1.95, 0.085, 1.46, 0.47, 0, null)
    label(b, 'CAMPUS SUPPORT', 0, 1.59, 0.085, 1.48, 0.22, 0, null)
  }
}
export function complexGrounds(p, plant) {
  parking(p)
  court(p)
  signs(p)
  hedging(p)
  trees(plant)
}
