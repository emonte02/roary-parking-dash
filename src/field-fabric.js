import { drawFiu } from './fiu.js'
// One local texture for the competition and practice banks, their tape,
// branding, woven nets and windbreaks. Coordinates below are canvas pixels.
import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'
import { mesh } from './art.js'

let material
function fabric() {
  if (material) return material
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')
  for (const [offset, bg, play] of [
    [0, '#108ada', '#173f9c'],
    [320, '#438367', '#26517b'],
  ]) {
    ctx.save()
    ctx.fillStyle = bg
    ctx.fillRect(offset, 0, 320, 640)
    ctx.translate(offset + 160, 320)
    ctx.scale(16, 16)
    ctx.fillStyle = play
    ctx.fillRect(-5.485, -11.885, 10.97, 23.77)
    ctx.strokeStyle = '#fffdf3'
    ctx.lineWidth = 0.095
    ctx.strokeRect(-5.485, -11.885, 10.97, 23.77)
    ctx.strokeRect(-4.115, -11.885, 8.23, 23.77)
    ctx.strokeRect(-4.115, -6.4, 8.23, 12.8)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(-0.045, -6.4, 0.09, 12.8)
    for (const z of [-11.89, 11.68]) ctx.fillRect(-0.05, z, 0.1, 0.21)
    ctx.restore()
  }
  // Repeating screen cleats and top rail. The backs are plain fabric.
  for (const [y, ink, n] of [
    [642, '#102950', 15],
    [721, '#214f46', 15],
    [800, '#102950', 4],
    [879, '#214f46', 5],
  ]) {
    ctx.fillStyle = ink
    ctx.fillRect(0, y, 1024, 78)
    ctx.fillStyle = '#102639'
    ctx.fillRect(0, y + 2, 1024, 4)
    for (let i = 0; i <= n; i++) {
      const x = 5 + (i * 1014) / n
      ctx.fillRect(x - 1.6, y, 3.2, 78)
      ctx.fillStyle = '#576177'
      ctx.fillRect(x, y, 1.3, 78)
      ctx.fillStyle = '#102639'
    }
  }
  ctx.fillStyle = '#172638'
  for (let i = 0; i < 1024; i += 6) ctx.fillRect(i, 963, 2.1, 61)
  for (let i = 965; i < 1024; i += 6) ctx.fillRect(0, i, 1024, 2.1)
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 961, 1024, 6)
  ctx.fillRect(507, 961, 8, 63)
  ctx.fillStyle = '#fbf8ec'
  ctx.textAlign = 'center'
  drawFiu(ctx, 831, 82, 306, 128, true)
  ctx.font = '900 66px Arial'
  ctx.fillText('P A N T H E R S', 831, 227, 356)
  ctx.fillStyle = '#1b293b'
  ctx.fillRect(651, 279, 373, 94)
  ctx.fillStyle = '#d7e0df'
  for (let i = 0; i < 5; i++) ctx.fillRect(657 + i * 73, 286, 61, 80)
  // The spare panel next to the tennis court fits Finlay's three
  // repeated blue courts, with room below for the boards and rims.
  ctx.save()
  ctx.translate(834, 497)
  ctx.scale(16, 16)
  ctx.fillStyle = '#4b89ac'
  ctx.fillRect(-11.2, -6.85, 22.4, 13.7)
  ctx.strokeStyle = '#faf1d3'
  ctx.lineWidth = 0.1
  function circle(x) {
    ctx.beginPath()
    ctx.arc(x, 0, 1.77, 0, 2 * Math.PI)
    ctx.stroke()
  }
  circle(0)
  ctx.fillStyle = '#faf1d3'
  ctx.fillRect(-0.05, -6.58, 0.1, 13.16)
  for (const sign of [-1, 1]) {
    ctx.fillStyle = '#b66645'
    ctx.fillRect(sign * 10.94, -1.82, -sign * 5.28, 3.64)
    ctx.strokeRect(sign * 10.89, -1.82, -sign * 5.23, 3.64)
    circle(sign * 5.66)
  }
  ctx.strokeRect(-10.89, -6.53, 21.78, 13.06)
  ctx.restore()
  ctx.fillStyle = '#445963'
  ctx.fillRect(655, 614, 124, 21)
  ctx.strokeStyle = '#faf1d3'
  ctx.lineWidth = 2
  ctx.strokeRect(656, 615, 122, 19)
  ctx.strokeRect(696, 624, 42, 8)
  ctx.strokeStyle = '#f16a24'
  ctx.beginPath()
  ctx.arc(809, 624, 10, 0, 2 * Math.PI)
  ctx.lineWidth = 2.3
  ctx.stroke()
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  material = new MeshLambertMaterial({ map, side: DoubleSide, alphaTest: 0.37 })
  return material
}

export function equipment() {
  const xyz = [],
    uv = [],
    indices = [],
    barriers = []
  function panel(a, b, c, d, x, y, w, h) {
    const n = xyz.length / 3
    xyz.push(...a, ...b, ...c, ...d)
    for (const [u, v] of [
      [x, y],
      [x, y + h],
      [x + w, y + h],
      [x + w, y],
    ])
      uv.push(u / 1024, 1 - v / 1024)
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function court(x, z, pro) {
    const w = 9.16,
      d = 18.46
    panel(
      [x - w, 0.02, z - d],
      [x - w, 0.02, z + d],
      [x + w, 0.02, z + d],
      [x + w, 0.02, z - d],
      (pro ? 0 : 320) + 13.44,
      24.64,
      293.12,
      590.72,
    )
    for (const s of [-1, 1]) {
      const a = x + s * 6.39
      panel([a, 1.074, z], [a, 0.045, z], [x, 0.045, z], [x, 0.921, z], s < 0 ? 6 : 1018, 962, -s * 506, 60)
    }
    barriers.push([x, z, 12.78, 0, 0.04, 1.07])
  }
  function basketball(x, z) {
    const edge = (u, v) => [x + u, 0.065, z + v]
    panel(
      edge(6.58, -10.94),
      edge(-6.58, -10.94),
      edge(-6.58, 10.94),
      edge(6.58, 10.94),
      658.96,
      391.72,
      350.08,
      210.56,
    )
    for (const sign of [-1, 1]) hoop(x, z + sign * 10.06, sign, 2.72)
  }
  function hoop(x, z, sign, height) {
    const board = (u, y) => [x + u, height + y, z]
    panel(
      board(-0.905, 0.865),
      board(-0.905, -0.185),
      board(0.905, -0.185),
      board(0.905, 0.865),
      655,
      614,
      124,
      21,
    )
    const rim = (u, v) => [x + u, height, z - sign * 0.31 + v]
    panel(rim(-0.28, -0.28), rim(-0.28, 0.28), rim(0.28, 0.28), rim(0.28, -0.28), 797, 612, 24, 24)
  }
  function net(x, z) {
    panel(
      [x - 4.88, 2.42, z],
      [x - 4.88, 1.42, z],
      [x + 4.88, 1.42, z],
      [x + 4.88, 2.42, z],
      6,
      962,
      1012,
      60,
    )
    barriers.push([x, z, 9.76, 0, 1.42, 2.46])
  }
  function screen(x, z, length, angle, pro, short = false) {
    const dx = Math.cos(angle),
      dz = -Math.sin(angle)
    const p = (u, y, r = 0) => [x + u * dx - r * dz, y, z + u * dz + r * dx]
    const top = pro ? 2.77 : 2.5
    const a = length / 2
    panel(p(-a, top), p(-a, 0), p(a, 0), p(a, top), 5, (pro ? 646 : 725) + (short ? 158 : 0), 1014, 70)
    barriers.push([x, z, length, angle, 0, top])
    if (pro) {
      const w = short ? 1.96 : 5.96
      panel(
        p(-w, 2.13, 0.03),
        p(-w, 0.63, 0.03),
        p(w, 0.63, 0.03),
        p(w, 2.13, 0.03),
        648,
        short ? 13 : 160,
        368,
        short ? 138 : 89,
      )
    }
  }
  function lamps(x, y, z, angle, high) {
    const dx = Math.cos(angle),
      dz = -Math.sin(angle)
    const w = high ? 1.96 : 0.94
    for (const h of high ? [y, y - 0.7] : [y]) {
      const p = (u, v) => [x + dx * u - dz * (0.21 - 0.55 * v), h + v, z + dz * u + dx * (0.21 - 0.55 * v)]
      panel(p(-w, 0.25), p(-w, -0.25), p(w, -0.25), p(w, 0.25), 652, 282, high ? 370 : 221, 88)
    }
  }
  function install(root) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const parts = mesh(root, geo, fabric(), 0, 0, 0)
    parts.userData.barriers = barriers
    parts.receiveShadow = true
  }
  return { basketball, court, hoop, net, screen, lamps, install }
}
