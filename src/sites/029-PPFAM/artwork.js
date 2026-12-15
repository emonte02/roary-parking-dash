import {
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
  TextureLoader,
} from 'three'
import { arc } from './plan.js'
import { box, combine, group } from '../../art.js'
import { mass, face } from '../../core-art.js'

// Original, simplified silhouettes keyed to the public sculpture map.
// Each stone base remains a separate obstacle when the reliefs are batched.
export function artwork(p) {
  const pieces = group(p)
  const rust = 0x814535,
    ivory = 0xf8f2e4
  function base(x, z, w, depth, height = 0.21) {
    const pad = face(p, x, z, Math.PI / 2)
    box(pad, 0x756c60, 0, height / 2, 0, w, height, depth)
    box(pad, 0xc6b8a1, 0, height, 0, w + 0.04, 0.065, depth + 0.04)
    const g = face(pieces, x, z, Math.PI / 2)
    g.position.y = height + 0.03
    g.rotation.order = 'YXZ'
    g.rotation.x = Math.PI / 2
    return (c, points, d, off = 0) =>
      mass(
        g,
        points.map(([u, y]) => [u, -y]),
        off - d / 2,
        off + d / 2,
        c,
      )
  }

  // 33, The Forgetful Man. Two patinated steel silhouettes on the north lawn.
  const pair = base(1266.65, 810.12, 1.52, 1.16)
  pair(
    rust,
    [
      [-0.47, 0],
      [-0.42, 1.32],
      [-0.6, 1.95],
      [-0.53, 2.13],
      [-0.98, 1.83],
      [-0.3, 2.38],
      [-0.52, 2.69],
      [-0.31, 2.71],
      [-0.18, 2.43],
      [-0.32, 1.95],
      [-0.21, 1.42],
      [-0.34, 0],
    ],
    0.11,
  )
  pair(
    0x598584,
    [
      [0.11, 0],
      [0.12, 0.79],
      [0.6, 1.43],
      [0.38, 1.97],
      [0.54, 2.28],
      [0.14, 2.71],
      [0.66, 2.34],
      [0.56, 1.94],
      [0.78, 1.36],
      [0.28, 0.72],
    ],
    0.15,
  )
  // 6, Aguas de Rio. Flared bronze and a fish at the crown.
  const river = base(1266.68, 838.36, 1.19, 1.16, 0.34)
  river(
    0x67404a,
    [
      [-0.48, 0],
      [-0.31, 1.12],
      [-0.12, 1.39],
      [-0.2, 1.68],
      [0, 1.85],
      [0.21, 1.72],
      [0.13, 1.4],
      [0.42, 1.05],
      [0.46, 0],
    ],
    0.53,
  )
  river(
    0x7d4b47,
    [
      [-0.51, 1.78],
      [-0.52, 2.11],
      [-0.27, 2],
      [0.16, 2.14],
      [0.53, 1.96],
      [0.36, 1.85],
      [-0.26, 1.9],
    ],
    0.32,
  )
  // 5, Caramel. Offset oxidised folds.
  const fold = base(1266.99, 851.78, 1.8, 1.64)
  fold(
    0x77493c,
    [
      [-0.65, 0],
      [-0.24, 1.53],
      [0.39, 1.61],
      [0.01, 0.14],
    ],
    0.56,
  )
  fold(
    0x573738,
    [
      [0.11, 0.15],
      [0.46, 1.64],
      [0.67, 0.05],
      [0.48, 0.05],
      [0.43, 0.92],
      [0.25, 0.13],
    ],
    0.26,
    0.13,
  )
  // 4, Search for Knowledge. Interlocking white ribs, open through the centre.
  const ribs = base(1267.17, 861.98, 1.16, 1.24)
  for (const s of [-1, 1])
    ribs(
      ivory,
      [
        [0.34, 0],
        [0.3, 0.87],
        [0.19, 1.08],
        [0.35, 1.82],
        [0.24, 2.1],
        [0.34, 2.96],
        [0.09, 2.62],
        [0, 2.14],
        [0.14, 1.73],
        [-0.02, 1.08],
        [0.18, 0.65],
        [0.09, 0],
      ].map(([x, y]) => [s * x, y]),
      0.39,
      s * 0.09,
    )
  // 21 sits directly against the atrium rather than on the lawn GIS pin.
  const figures = base(1262.12, 869.43, 2.13, 0.65, 0.16)
  for (const s of [-1, 1])
    figures(
      ivory,
      [
        [-0.33, 0],
        [-0.27, 0.69],
        [-0.43, 1.24],
        [-0.28, 1.52],
        [-0.12, 1.61],
        [-0.13, 1.85],
        [0.12, 1.91],
        [0.17, 1.6],
        [0.37, 1.44],
        [0.43, 0.98],
        [0.29, 0.83],
        [0.3, 0],
        [0.09, 0],
        [0, 0.62],
        [-0.08, 0],
      ].map(([x, y]) => [s * (0.52 + x), y * (s < 0 ? 1 : 0.91)]),
      0.31,
    )
  combine(pieces)
}

// Mount the vertical exhibition banner and the short curved museum banner
// on the same sheet. Only the bends need vertices between the two ends.
export function banners(p) {
  const map = new TextureLoader().load('./sites/029-PPFAM/program.svg')
  map.colorSpace = SRGBColorSpace
  const positions = [],
    uv = [],
    indices = []
  function banner(points, low, high, crop) {
    const start = positions.length / 3
    points.forEach(([x, z], i) => {
      positions.push(x, low, z, x, high, z)
      const t = i / (points.length - 1)
      uv.push(...crop(t, 0), ...crop(t, 1))
      const j = start + i * 2
      if (i) indices.push(j - 2, j, j + 1, j - 2, j + 1, j - 1)
    })
  }
  banner(
    [
      [1263.72, 856.33],
      [1263.72, 852.15],
    ],
    4.25,
    17.82,
    (u, v) => [u * 0.338, v],
  )
  banner(arc(55, 30, 7, -0.12), 5.38, 8.08, (u, v) => [0.995 - 0.65 * v, u])
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  p.add(new Mesh(geo, new MeshBasicMaterial({ map })))
}
