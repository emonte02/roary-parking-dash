import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { box, group, mesh } from '../../art.js'
import { finish } from './finish.js'

// Four light bows face the yard from the street side. Leave the walk to
// W07D in front and the turning lane between the cross row and parked cars.
// Each row gives centre, beam, length and hull colour in game coordinates.
const north = [
  [253.18, 577.93, 1.98, 5.22, 0xf0ecdc],
  [256.25, 577.8, 2.21, 5.7, 0xd7e2e4],
  [259.45, 577.94, 2.08, 5.46, 0xeeeade],
  [262.5, 577.38, 2.27, 4.96, 0xf6f5ef],
]
const east = [
  [259.82, 585.99, 1.61, 5.53, 0x566b76],
  [259.93, 587.85, 1.58, 5.27, 0x7f8c8b],
  [259.9, 589.63, 1.6, 5.75, 0xf2f3ed],
]
// Keep the two routes around the westernmost trailer to C and E open.
const south = [
  [254.01, 612.63, 2.14, 5.54, 0xbcad90],
  [258.45, 610.44, 2.14, 5.86, 0xc8beb0],
  [260.75, 609.38, 2.22, 6.04, 0xaeb8b7],
  [263.15, 609.86, 2.04, 5.81, 0xb1a58c],
]

const fan = [1, 1, 127, 127]
const tyre = [129, 1, 255, 127]
const stripe = [0, 131, 255, 189]
const contact = [2, 194, 98, 254]
const white = 0xf4f3eb
const ink = 0x25333b
const alloy = 0xa4b2b4

// One indexed draw for all three rows. Vertical faces drop out of the
// overhead view. Keep the same vertices for the shoulder and camera tests.
function panels() {
  const xyz = [],
    rgb = [],
    uv = [],
    indices = [],
    barriers = [],
    limits = [],
    hull = []
  const tint = new Color()
  function face(color, points, patch, distance) {
    const first = xyz.length / 3
    tint.setHex(color)
    if (patch) {
      const [x, y, u, v] = patch.map((a) => a / 256)
      uv.push(x, v, u, v, u, y, x, y)
    }
    for (const point of points) {
      if (!patch) uv.push(0.5, 0.875)
      xyz.push(...point)
      rgb.push(tint.r, tint.g, tint.b)
    }
    for (let i = 2; i < points.length; i++) {
      limits.push(distance)
      hull.push(patch === stripe)
      indices.push(first, first + i - 1, first + i)
    }
  }
  function edge([x, y, z], [u, h, v], bottom = 0.3) {
    barriers.push([
      (x + u) / 2,
      (z + v) / 2,
      Math.hypot(u - x, v - z),
      Math.atan2(z - v, u - x),
      bottom,
      Math.max(y, h),
    ])
  }
  function install(root) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geo.setAttribute('color', new Float32BufferAttribute(rgb, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const part = mesh(root, geo, finish(), 0, 0, 0)
    part.userData.staticPanels = true
    if (barriers.length) part.userData.barriers = barriers
    // The closed hull sides face out. Leave the flat windscreens and wirework two-sided.
    part.userData.panelLimits = limits
    part.userData.panelFronts = hull
    part.userData.slopedPanels = true
    part.receiveShadow = true
  }
  return { face, edge, install }
}

// Local +Z points towards the bow. The angular turn of the gunwale and
// the short, rising foredeck distinguish the skiffs from the flat boats.
function vessel(root, shell, close, [x, z, beam, length, paint], yaw, airboat) {
  const r = beam / 2,
    l = length / 2
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const point = (u, y, v) => [x + c * u + s * v, y, z + c * v - s * u]
  const side = airboat ? 0.96 : 1.26
  const deck = airboat ? 0x8d9b9d : 0xdce0da
  const profile = airboat
    ? [
        [-r, side, -l],
        [r, side, -l],
        [r, 1.13, l],
        [-r, 1.13, l],
      ]
    : [
        [-r, side, -l],
        [r, side, -l],
        [r, side, l * 0.38],
        [r * 0.72, 1.37, l * 0.77],
        [0, 1.51, l],
        [-r * 0.72, 1.37, l * 0.77],
        [-r, side, l * 0.38],
      ]
  const rim = profile.map((p) => point(...p))
  const lower = ([u, , v]) => point(airboat ? u : u * 0.69, 0.54, v > 0 ? v * 0.83 : v)
  const lip = ([u, h, v]) => point(u * 0.96, h + 0.065, v * 0.99)
  shell.face(deck, rim)
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length
    const a = rim[i],
      b = rim[j]
    shell.face(paint, [a, b, lower(profile[j]), lower(profile[i])], stripe)
    shell.edge(a, b)
    close.face(white, [a, b, lip(profile[j]), lip(profile[i])])
  }
  // Same trailer centre in the full collision index and close render.
  const p = group(root, x, 0, z)
  p.rotation.y = yaw
  const frame = box(p, ink, 0, 0.45, -l * 0.09, beam * 0.71, 0.18, length * 0.86)
  frame.userData.detailDistance = 5
  const plate = (u, y, v, w, h) => [
    point(u - w / 2, y + h, v),
    point(u + w / 2, y + h, v),
    point(u + w / 2, y, v),
    point(u - w / 2, y, v),
  ]
  const pad = (w, y, a, b) => [point(-w, y, a), point(w, y, a), point(w, y, b), point(-w, y, b)]
  shell.face(white, pad(1.08 * r, 0.073, -l, l * 0.87), contact, 12)
  // A-frame and support foot under the raised bow. Keep the end inside
  // the outline, including at the diagonal walk towards the shed.
  const nose = l * 0.93
  close.face(ink, plate(0, 0.047, nose - 0.16, 0.12, 0.42))
  close.face(alloy, pad(0.12, 0.077, nose - 0.26, nose - 0.06))
  close.face(0xc9ced0, plate(0, 0.38, nose, 0.16, 0.14))
  for (const sign of [-1, 1]) {
    const u = sign * (r - 0.07)
    shell.face(
      white,
      [point(u, 0.67, -0.85), point(u, 0.67, -0.15), point(u, 0, -0.15), point(u, 0, -0.85)],
      tyre,
      13,
    )
    // Visible tread from the two street ends, where a wheel would be edge-on.
    close.face(0x232527, plate(u * 0.89, 0.044, -0.5, 0.2, 0.55))
    const rail = u * 0.73,
      tip = 0.08 * sign
    close.face(alloy, [
      point(rail, 0.51, l * 0.45),
      point(tip, 0.51, nose),
      point(tip, 0.38, nose),
      point(rail, 0.38, l * 0.45),
    ])
    close.face(ink, [
      point(rail, 0.38, l * 0.45),
      point(tip, 0.38, nose),
      point(0, 0.38, nose),
      point(rail * 0.85, 0.38, l * 0.45),
    ])
    close.face(0x687074, [
      point(tip, 0.47, nose),
      point(tip, 0.47, nose - 0.36),
      point(tip, 0.047, nose - 0.16),
      point(tip, 0.047, nose - 0.08),
    ])
    close.face(alloy, [
      point(u, 0.67, -0.93),
      point(u, 0.67, -0.07),
      point(u, 0.58, -0.07),
      point(u, 0.58, -0.93),
    ])
    close.face(0x4c6069, [
      point(u * 0.73, 0.53, -l * 0.94),
      point(u * 0.73, 0.53, l * 0.8),
      point(u * 0.73, 0.37, l * 0.8),
      point(u * 0.73, 0.37, -l * 0.94),
    ])
    close.face(ink, [
      point(u, 0.45, -0.93),
      point(u, 0.45, -0.07),
      point(u * 0.73, 0.45, -0.07),
      point(u * 0.73, 0.45, -0.93),
    ])
    close.face(0xc35f45, plate(0.65 * u, 0.55, -l - 0.012, 0.19, 0.08))
  }
  if (airboat) {
    const rear = -l + 0.42,
      radius = r * 0.92
    const ring = plate(0, 0.94, rear, 2 * radius, 2 * radius)
    shell.face(0xffffff, ring, fan)
    shell.edge(ring[0], ring[1])
    // The light vanes sit behind the hoop. The folded top and seat rail
    // keep the narrow side view legible in the gaps between trailers.
    const back = rear + 0.62
    shell.face(alloy, pad(0.4, 2.72, back - 0.41, back + 0.26))
    shell.face(0x696456, plate(0, 1.53, back, 0.8, 0.55))
    shell.edge(point(-0.4, 2.72, back), point(0.4, 2.72, back))
    for (const sign of [-1, 1]) {
      const u = 0.4 * sign
      shell.face(ink, [
        point(u, 2.72, back),
        point(u, 2.72, back - 0.075),
        point(u, 1.03, back - 0.075),
        point(u, 1.03, back),
      ])
      close.face(0xc7c7b5, [
        point(u, 2.72, back - 0.37),
        point(u, 2.72, back - 0.41),
        point(u, 1.01, back - 0.41),
        point(u, 1.01, back - 0.37),
      ])
      close.face(0xd9d8c7, plate(sign * 0.28, 1.02, rear - 0.22, 0.27, 1.22))
      close.face(ink, [
        point(u, 2.5, back),
        point(u, 2.5, back + 0.05),
        point(u, 1, back + 0.84),
        point(u, 1, back + 0.78),
      ])
    }
    close.face(0xffffff, plate(0, 0.94, rear + 0.23, 2 * radius, 2 * radius), fan)
    close.face(ink, plate(0, 1.02, back + 0.18, 0.47, 0.51))
    close.face(0xd6c5a9, pad(0.42, 2.08, back - 0.12, back + 0.02))
    close.face(0x484d47, pad(0.41, 1.54, back, back + 0.47))
    close.face(0x60574f, pad(0.75, 1.15, -0.72, 0.14))
    close.face(0x43403e, plate(0, 1.15, -0.68, 1.48, 0.38))
    close.face(0x938f7d, pad(0.78, 1.145, l * 0.54, l * 0.93))
    close.face(0x636456, plate(0, 1.018, l * 0.54, 1.56, 0.127))
  } else {
    const left = point(-0.36, 1.92, -0.4),
      right = point(0.36, 1.92, -0.4)
    const a = point(-0.36, 1.92, 0.29),
      b = point(0.36, 1.92, 0.29)
    shell.face(white, [left, right, b, a])
    for (const [u, v] of [
      [left, right],
      [right, b],
      [b, a],
      [a, left],
    ]) {
      shell.face(0x9db4b8, [u, v, [v[0], side, v[2]], [u[0], side, u[2]]])
      shell.edge(u, v)
    }
    // A low tinted windscreen and darker transom against the pale shell.
    close.face(0x7e949c, plate(0, 1.69, -0.405, 0.55, 0.14))
    close.face(0x425e69, [point(-0.34, 2.21, 0.16), point(0.34, 2.21, 0.16), b, a])
    close.face(alloy, [
      point(-0.36, 2.23, 0.16),
      point(0.36, 2.23, 0.16),
      point(0.36, 2.18, 0.16),
      point(-0.36, 2.18, 0.16),
    ])
    close.face(0x50606a, pad(0.39, 1.54, -1.24, -0.83))
    close.face(0xb6bdba, plate(0, 1.26, -0.83, 0.78, 0.28))
    close.face(ink, plate(0, 0.7, -l - 0.045, 0.54, 1.08))
    for (const u of [-0.27, 0.27]) {
      close.face(0x364655, [
        point(u, 0.7, -l - 0.045),
        point(u, 1.78, -l - 0.045),
        point(u, 1.78, -l + 0.42),
        point(u, 1.19, -l + 0.42),
      ])
    }
    close.face(0x47545a, pad(0.27, 1.78, -l - 0.045, -l + 0.42))
    close.face(white, pad(0.68 * r, 1.4, 0.93, l * 0.66))
    close.face(0xb7bab6, plate(0, 1.26, 0.93, 1.36 * r, 0.14))
  }
}

export function boatYard(root, plant) {
  const shell = panels()
  for (const [row, angle] of [
    [north, 0],
    [east, -Math.PI / 2],
    [south, Math.PI],
  ]) {
    const details = { face: (color, points, patch) => shell.face(color, points, patch, 6.5) }
    for (const boat of row) vessel(root, shell, details, boat, angle, row === south)
  }
  // Use the free corner of the hull atlas for the links. Each run keeps
  // one solid barrier even beyond the point where the wire disappears.
  for (const [x, z, u, v] of [
    [245.29, 574.34, 267.59, 574.34],
    [245.29, 574.34, 245.29, 591.62],
    [245.29, 600.08, 245.29, 611.75],
  ]) {
    const count = Math.round(Math.hypot(x - u, z - v) / 3.1)
    const point = (i, y) => [x + ((u - x) * i) / count, y, z + ((v - z) * i) / count]
    shell.edge(point(0, 1.6), point(count, 1.6), 0)
    for (let i = 0; i < count; i++)
      shell.face(
        white,
        [point(i, 0), point(i + 1, 0), point(i + 1, 1.6), point(i, 1.6)],
        [136, 194, 255, 254],
        18,
      )
  }
  shell.install(root)

  // The north row sits behind the same street trees as W07D. Fill only
  // the break to their east and the two ends of the west street opening.
  for (const [x, z, h] of [
    [258.14, 574.5, 3.86],
    [261.17, 574.38, 4.15],
    [264.33, 574.27, 3.9],
  ])
    plant(0, x, z, h)
  plant(1, 244.53, 589.13, 8.12)
  plant(1, 244.75, 602.19, 6.37)
}
