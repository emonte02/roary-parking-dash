import { combinePanels, group, labelPanel, mesh } from '../../art.js'
import { hall, shed, length, depth, store, end, elbow, returnDepth, recess } from './plan.js'

const metal = 0xfafbf5,
  hem = 0xf9f9f5,
  shadow = 0x687376
const half = Math.PI / 2

// Sheet-metal folds and door furniture use the campus panel batch. Keep
// the recesses three dimensional even at the two ends of the work aisle.
function panel(g, color, x, y, z, w, h, angle = 0) {
  const p = mesh(g, labelPanel, color, x, y, z, w, h)
  p.rotation.y = angle
  return p
}
function flat(g, c, x, y, z, w, d) {
  const p = mesh(g, labelPanel, c, x, y, z, w, d)
  p.rotation.x = -half
}

function door(g, x, width, covered) {
  const shutter = width > 2.3
  const h = shutter ? 2.89 : 2.19
  const back = -recess + 0.009
  panel(g, 0x434f52, x, h / 2, back, width, h)
  for (const s of [-1, 1]) {
    const jamb = x + (s * width) / 2
    panel(g, s > 0 ? shadow : 0x899193, jamb, h / 2, -recess / 2, recess, h, -s * half)
    panel(g, hem, jamb + s * 0.034, h / 2, 0.024, 0.07, h)
  }
  mesh(g, labelPanel, shadow, x, h, -recess / 2, width, recess).rotation.x = half
  panel(g, hem, x, h + 0.046, 0.046, width + 0.21, 0.096)
  panel(g, 0xa5afae, x, h - 0.027, 0.028, width + 0.12, 0.061)
  flat(g, 0x8f9692, x, 0.089, 0.018, width + 0.12, 0.42)
  if (shutter) {
    panel(g, covered ? 0x737e7d : 0xbfc7c6, x, h / 2, back + 0.01, width - 0.15, h - 0.19)
    for (let i = 1; i <= 11; i++)
      panel(g, covered ? 0x505957 : 0x899497, x, i * 0.235, back + 0.021, width - 0.15, 0.023)
    panel(g, 0x68716c, x, 0.14, back + 0.026, width - 0.13, 0.088)
    panel(g, 0x4d5657, x, 0.53, back + 0.031, 0.31, 0.052)
  } else {
    const paired = width > 1.5
    const w = (width - 0.1) / (paired ? 2 : 1)
    for (const s of paired ? [-1, 1] : [1]) {
      const u = x + (paired ? (s * w) / 2 : 0)
      panel(g, covered ? 0x829092 : 0xa9b5b7, u, h / 2, back + 0.012, w - 0.024, h - 0.14)
      panel(g, 0x818e90, u, 0.19, back + 0.019, w - 0.034, 0.18)
      const pull = u - s * (w / 2 - 0.114)
      panel(g, 0x465355, pull, 1.06, back + 0.03, 0.078, 0.23)
      panel(g, 0xe1e3dc, pull + s * 0.05, 1.05, back + 0.05, 0.17, 0.04)
    }
    panel(g, 0x334558, x + width / 2 + 0.22, 1.46, 0.025, 0.195, 0.22)
    panel(g, hem, x + width / 2 + 0.22, 1.49, 0.032, 0.132, 0.029)
  }
}

function facade(g, { x, z, angle, span, openings }, height, covered = false) {
  const wall = group(g, x, 0, z)
  const tone = covered ? 0x616767 : metal
  wall.rotation.y = angle
  function run(a, b) {
    const mid = (a + b) / 2
    panel(wall, tone, mid, height / 2, 0, b - a, height)
    panel(wall, covered ? 0x51595a : 0xb4b9b6, mid, 0.16, 0.009, b - a, 0.32)
    for (let i = a + 0.72; i < b - 0.1; i += 0.72)
      panel(wall, covered ? 0x515755 : 0xd6dcd7, i, (height + 0.32) / 2, 0.012, 0.026, height - 0.32)
  }
  let start = 0
  for (const [u, w] of openings) {
    run(start, u - w / 2)
    const h = w > 2.3 ? 2.89 : 2.19
    panel(wall, tone, u, (height + h) / 2, 0, w, height - h)
    door(wall, u, w, covered)
    start = u + w / 2
  }
  run(start, span)
  panel(wall, 0xa1acab, span / 2, height - 0.065, 0.021, span, 0.13)
  for (const u of [0.057, span - 0.057]) panel(wall, hem, u, height / 2, 0.021, 0.114, height)
}

function paving(g) {
  // Each north landing spans the grass margin to the drive. The service
  // aprons on the other sides end at the existing shared pavement.
  for (const [u, w] of hall[3].openings) {
    const x = length - u
    const reach = x < 11 ? 0.56 : x < 14 ? 0.78 : 3.72 - 0.0085 * x
    flat(g, 0xcac6ba, x, 0.074, -reach / 2, w + 1.03, reach + 0.03)
    flat(g, 0xa39f96, x, 0.08, -reach * 0.55, w + 1, 0.035)
  }
  flat(g, 0xcecbbe, -1.24, 0.074, depth / 2, 2.5, depth + 0.16)
  for (let v = 1; v < depth; v += 2.6) flat(g, 0xaaa699, -1.24, 0.081, v, 2.5, 0.031)
  for (const [x, w] of hall[1].openings) {
    flat(g, 0xcfcabc, x, 0.074, depth + 1.39, w + 1.12, 2.8)
    flat(g, 0xaaa396, x, 0.08, depth + 1.62, w + 1.11, 0.03)
  }
  flat(g, 0xc1beb2, end + 1.03, 0.078, 10.65, 2.12, 2.55)
  for (const v of [4, 8, 12, 16, 20])
    flat(g, 0x8b8c82, (length + elbow) / 2, 0.082, v, elbow - length - 0.1, 0.026)
}

export function skin(g, fans, roofLevel) {
  for (const side of hall) facade(g, side, 4.06, side === hall[2])
  for (const side of shed) facade(g, side, 3.505, side === shed[0])
  // Screen returns beneath the shallow eastern roof, behind the posts.
  for (let u = length + 0.5; u < store; u += 0.56) panel(g, 0x99a3a1, u, 1.73, -0.007, 0.028, 3.46, Math.PI)
  for (let u = 51.55; u < store; u += 0.32) panel(g, 0x727f7e, u, 1.7, returnDepth + 0.015, 0.043, 3.4)
  // The service screen has a low metal cap, open slats and a central stile.
  for (let i = 0; i < 30; i++) panel(g, 0xb8bdb9, 34.47 + i * 0.17, 1.21, depth + 1.77, 0.059, 2.31)
  for (const u of [34.4, 36.94, 39.48]) panel(g, hem, u, 1.19, depth + 1.78, 0.094, 2.35)
  for (const h of [0.24, 2.22]) panel(g, metal, 36.94, h, depth + 1.79, 5.19, 0.088)
  // Contact shade at the junction with the workshop. Keep joints visible
  // across the full width of the otherwise uninterrupted floor.
  flat(g, 0x84847c, length + 0.18, 0.078, depth / 2, 0.36, depth)
  flat(g, 0x85877f, (length + elbow) / 2, 0.078, depth / 2, elbow - length - 0.72, depth)
  for (const [x, v, top] of fans) {
    for (const s of [-1, 1]) {
      flat(g, 0x455053, x + s * 0.51, top + 0.012, v, 0.76, 0.83)
      flat(g, 0x767e7e, x + s * 0.51, top + 0.018, v, 0.31, 0.31)
      panel(g, 0x677173, x + s * 0.52, top - 0.51, v + 0.859, 0.85, 0.77)
      for (let i = 0; i < 4; i++)
        panel(g, 0x909a9c, x + s * 0.52, top - 0.74 + i * 0.15, v + 0.865, 0.85, 0.037)
    }
  }
  // Longitudinal laps and the change of seam direction over the open work bay.
  for (const v of [depth / 4, (depth * 3) / 4])
    flat(g, 0xa4acae, length / 2, roofLevel(v) + 0.013, v, length, 0.067)
  for (let v = 0.55; v < depth; v += 0.65) {
    const width = (v < returnDepth ? end : elbow) - length
    flat(g, 0xb2babe, length + width / 2, 3.642, v, width, 0.039)
  }
  paving(g)
  // Retain the full relief from both service lanes and nearby lots.
  // The wall and roof boxes carry the silhouette from across campus.
  combinePanels(g).userData.range = 205
}
