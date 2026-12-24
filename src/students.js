import * as T from 'three'

// Skin, hair, top, trousers, bag, hairstyle, height, shoulder width.
const students = [
  [0xb77953, 0x291c18, 0xe05834, 0x30425a, 0x212936, 'waves', 1.02, 1.06],
  [0x854931, 0x201718, 0x13887f, 0x252836, 0x924935, 'puff', 0.97, 0.94],
  [0xf1b488, 0x56321f, 0x425a99, 0xb89973, 0x303444, 'crop', 1.06, 1.1],
  [0xc3825f, 0x201921, 0xf5b530, 0x396080, 0x593247, 'long', 0.96, 0.95],
  [0x79432e, 0x191519, 0xe6dfcc, 0x253547, 0x255c57, 'fade', 1.04, 1.08],
  [0xeab18d, 0xbc8449, 0x94405e, 0x272937, 0x3f4c60, 'pony', 1, 0.96],
  [0xb57451, 0x20181a, 0x133e68, 0x7d8974, 0xbc6635, 'crop', 1.01, 1.04],
  [0xe7ab7e, 0x58291c, 0x307767, 0x456683, 0x2c2743, 'long', 0.98, 0.93],
  [0x965539, 0x221d1d, 0xa74332, 0xc7ae85, 0x283745, 'waves', 1.05, 1.04],
  [0xe2a477, 0x271914, 0xd8dbe7, 0x373746, 0x8b3545, 'pony', 0.95, 0.96],
  [0xd59870, 0x4a2b1c, 0x567392, 0x252632, 0x715843, 'fade', 1, 1.08],
  [0x653925, 0x211716, 0x735898, 0x425b72, 0x334753, 'puff', 1.02, 0.98],
]
export const studentCount = students.length
const fabric = new T.MeshLambertMaterial({ vertexColors: true })
const shade = (color, amount) => new T.Color(color).multiplyScalar(amount).getHex()

// Join elliptical cross sections into one indexed surface. Each section
// describes its center and two radii in the plane across the body or limb.
function sculpt() {
  const positions = [],
    colors = [],
    indices = []
  function loft(color, rows, sides = 10, axis = new T.Vector3(0, 1, 0)) {
    const c = new T.Color(color)
    const right = new T.Vector3(0, 0, 1).cross(axis).negate()
    if (right.lengthSq() < 0.001) right.set(1, 0, 0)
    right.normalize()
    const front = right.clone().cross(axis).normalize()
    for (const [j, [x, y, z, w, d = w]] of rows.entries()) {
      const start = positions.length / 3
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides
        const u = w * Math.sin(a),
          v = d * Math.cos(a)
        positions.push(
          x + right.x * u + front.x * v,
          y + right.y * u + front.y * v,
          z + right.z * u + front.z * v,
        )
        colors.push(c.r, c.g, c.b)
        const k = start + i,
          n = start + ((i + 1) % sides)
        if (j) indices.push(k - sides, n - sides, k, k, n - sides, n)
      }
    }
  }
  function oval(c, x, y, z, w, h, d, sides = 10) {
    loft(
      c,
      [-1, -0.8, -0.43, 0, 0.43, 0.8, 1].map((t) => {
        const r = Math.sqrt(1 - t * t)
        return [x, y + t * h, z, r * w, r * d]
      }),
      sides,
    )
  }
  function limb(c, a, b, r, s = r, sides = 9) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a))
    const row = (t, w) => [a[0] + v.x * t, a[1] + v.y * t, a[2] + v.z * t, w]
    const rows = [
      row(-0.03, 0),
      row(0, r * 0.93),
      row(0.22, r),
      row(0.78, s * 1.06),
      row(1, s),
      row(1.025, 0),
    ]
    loft(c, rows, sides, v.normalize())
  }
  function finish() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return new T.Mesh(geometry, fabric)
  }
  return { loft, oval, limb, finish }
}

function portrait({ loft, oval, limb }, skin, hair, style) {
  const dark = shade(skin, 0.45)
  limb(shade(skin, 0.82), [0, 1.396, 0], [0, 1.56, 0.02], 0.065, 0.052)
  // Jaw, cheekbones, eye sockets, brow and cranium.
  loft(
    skin,
    [
      [0, 1.49, 0.065, 0, 0],
      [0, 1.505, 0.05, 0.044, 0.049],
      [0, 1.54, 0.023, 0.073, 0.077],
      [0, 1.582, 0.013, 0.088, 0.09],
      [0, 1.607, 0.009, 0.088, 0.088],
      [0, 1.63, 0.01, 0.089, 0.094],
      [0, 1.676, 0.004, 0.083, 0.091],
      [0, 1.706, 0, 0.062, 0.07],
      [0, 1.73, 0, 0, 0],
    ],
    16,
  )
  loft(
    skin,
    [
      [0, 1.558, 0.098, 0, 0],
      [0, 1.568, 0.103, 0.015, 0.017],
      [0, 1.578, 0.108, 0.011, 0.018],
      [0, 1.62, 0.095, 0.009, 0.005],
    ],
    8,
  )
  for (const s of [-1, 1]) {
    oval(skin, s * 0.086, 1.58, 0.005, 0.013, 0.026, 0.015, 7)
    oval(0xeee0cd, s * 0.034, 1.603, 0.09, 0.016, 0.0055, 0.004, 8)
    oval(0x2b1c17, s * 0.034, 1.604, 0.094, 0.005, 0.005, 0.002, 7)
    limb(hair, [s * 0.016, 1.618, 0.101], [s * 0.052, 1.621, 0.086], 0.0045, 0.0028, 6)
    limb(dark, [0, 1.541, 0.102], [s * 0.023, 1.546, 0.097], 0.003, 0.001, 6)
  }
  oval(shade(skin, 0.72), 0, 1.536, 0.1, 0.016, 0.003, 0.003, 7)
  const short = style === 'fade'
  oval(hair, 0, 1.623, -0.032, 0.096, 0.117, 0.094, 14)
  oval(hair, 0, 1.681, 0.003, 0.096, short ? 0.059 : 0.075, 0.109, 14)
  for (const s of [-1, 1]) oval(hair, s * 0.078, 1.641, 0.005, 0.016, 0.048, 0.053)
  if (style === 'waves' || style === 'puff') {
    const puff = style === 'puff'
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 19)
      oval(
        hair,
        Math.sin(a) * r * 0.095,
        1.735 - r * r * (puff ? 0.01 : 0.058),
        Math.cos(a) * r * 0.096 - (puff ? 0.095 : 0),
        0.047,
        puff ? 0.082 : 0.047,
        0.05,
        7,
      )
    }
  } else if (style === 'long' || style === 'pony') {
    if (style === 'pony') {
      oval(0x191929, 0, 1.675, -0.125, 0.038, 0.038, 0.035)
      loft(hair, [
        [0.06, 1.322, -0.179, 0],
        [0.04, 1.39, -0.197, 0.031],
        [0.02, 1.538, -0.195, 0.05],
        [0, 1.656, -0.159, 0.045],
        [0, 1.706, -0.144, 0],
      ])
    } else {
      loft(hair, [
        [0, 1.327, -0.134, 0],
        [0, 1.36, -0.13, 0.116, 0.033],
        [0, 1.52, -0.083, 0.119, 0.065],
        [0, 1.66, -0.035, 0.105, 0.105],
        [0, 1.738, -0.02, 0],
      ])
      for (const s of [-1, 1])
        loft(hair, [
          [s * 0.129, 1.35, 0.113, 0],
          [s * 0.115, 1.427, 0.08, 0.025, 0.037],
          [s * 0.088, 1.55, 0.024, 0.031, 0.061],
          [s * 0.08, 1.669, 0.021, 0.025, 0.07],
          [s * 0.021, 1.744, 0, 0],
        ])
    }
  } else if (!short) {
    for (let i = -2; i <= 2; i++)
      oval(hair, i * 0.032, 1.703 + i * 0.009, 0.065 - i * i * 0.008, 0.041, 0.045, 0.059)
  }
}

function waveHand(skin) {
  const { limb, oval, finish } = sculpt()
  limb(skin, [0, 0, 0], [0, 0.268, 0.023], 0.044, 0.026)
  oval(skin, 0, 0.304, 0.024, 0.04, 0.061, 0.019)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.018
    limb(skin, [x, 0.33, 0.023], [x * 1.52, 0.409 - [0.012, 0, 0.008, 0.026][i], 0.019], 0.0095, 0.007, 6)
  }
  limb(skin, [-0.023, 0.298, 0.027], [-0.063, 0.344, 0.04], 0.014, 0.01, 6)
  return finish()
}

export function student(id, seated) {
  const [skin, hair, shirt, pants, pack, style, height, width] = students[id]
  const body = sculpt()
  const { limb, loft, oval } = body
  portrait(body, skin, hair, style)
  const trim = shade(shirt, 0.68),
    sole = 0xece9df
  const shorts = id % 3 === 0
  const varsity = id % 3 === 2
  loft(pants, [
    [0, 0.811, 0, 0],
    [0, 0.848, 0, 0.139, 0.068],
    [0, 0.923, 0, 0.165, 0.099],
    [0, 1.004, 0, 0.14, 0.104],
    [0, 1.01, 0, 0],
  ])
  loft(
    shirt,
    [
      [0, 0.906, 0, 0],
      [0, 0.914, 0, 0.184, 0.132],
      [0, 0.966, 0.006, 0.174, 0.125],
      [0, 0.989, 0, 0.18, 0.127],
      [0, 1.085, 0, 0.15, 0.108],
      [0, 1.206, 0.006, 0.167, 0.119],
      [0, 1.311, 0.004, 0.196, 0.13],
      [0, 1.389, 0, 0.213, 0.102],
      [0, 1.425, 0, 0.164, 0.081],
      [0, 1.453, 0, 0.074, 0.067],
      [0, 1.456, 0, 0],
    ],
    14,
  )
  oval(trim, 0, 1.444, 0, 0.093, 0.014, 0.078)
  if (varsity) {
    // Contrast collar, zip and ribbed hem.
    for (const side of [-1, 1]) limb(sole, [side * 0.087, 1.442, 0.045], [0, 1.357, 0.124], 0.01)
    limb(sole, [0, 1.357, 0.124], [0, 1.25, 0.134], 0.005)
    limb(sole, [0, 1.25, 0.134], [0, 1.082, 0.113], 0.005)
    limb(sole, [0, 1.082, 0.113], [0, 0.918, 0.136], 0.005)
    loft(
      trim,
      [
        [0, 0.91, 0, 0.185, 0.134],
        [0, 0.944, 0, 0.182, 0.133],
      ],
      14,
    )
  } else if (!shorts) {
    // Campus ID and lanyard.
    for (const side of [-1, 1]) {
      limb(0x143052, [side * 0.076, 1.446, 0.05], [side * 0.064, 1.336, 0.13], 0.008)
      limb(0x143052, [side * 0.064, 1.336, 0.13], [0, 1.139, 0.145], 0.008)
    }
    loft(
      sole,
      [
        [0, 1.055, 0.139, 0.039, 0.006],
        [0, 1.14, 0.145, 0.039, 0.006],
      ],
      8,
    )
    loft(
      0x17345a,
      [
        [0, 1.115, 0.144, 0.04, 0.008],
        [0, 1.14, 0.146, 0.04, 0.008],
      ],
      8,
    )
  }
  // Canvas backpack, front pocket, piping and two shoulder straps.
  loft(pack, [
    [0, 0.96, -0.139, 0],
    [0, 0.989, -0.159, 0.144, 0.088],
    [0, 1.258, -0.163, 0.166, 0.101],
    [0, 1.373, -0.14, 0.135, 0.078],
    [0, 1.417, -0.114, 0],
  ])
  oval(shade(pack, 1.45), 0, 1.087, -0.238, 0.13, 0.104, 0.051)
  for (const side of [-1, 1]) limb(0xbfb9ad, [0, 1.132, -0.285], [side * 0.102, 1.132, -0.261], 0.004)
  const raisedElbow = [
    [0.428, 1.567, 0.031],
    [0.37, 1.612, 0.06],
    [0.46, 1.508, 0.083],
  ][id % 3]
  for (const s of [-1, 1]) {
    const x = s * 0.132
    const strap = [
      [x, 1.352, -0.16],
      [x, 1.436, -0.015],
      [x, 1.381, 0.09],
      [x, 1.254, 0.111],
      [s * 0.158, 1.116, 0.024],
      [s * 0.14, 1.054, -0.135],
    ]
    for (let j = 1; j < strap.length; j++) limb(pack, strap[j - 1], strap[j], 0.019, 0.019, 6)
    const step = s * (id % 2 ? 0.106 : -0.067)
    const knee = seated ? [s * 0.149, 0.914, 0.441] : [s * 0.115, 0.502, step * 0.45 + 0.02]
    const ankle = seated
      ? [s * 0.148, 0.916 - 0.435 / height, 0.475]
      : [s * (s === 1 ? 0.164 : 0.108), 0.096, step]
    const [a, h, b] = ankle
    const [kx, ky, kz] = knee
    const leg = shorts ? skin : pants
    if (seated) {
      limb(pants, [s * 0.083, 0.92, 0], shorts ? [kx, 0.916, 0.353] : knee, 0.096, 0.074)
      if (shorts) limb(skin, [kx, ky, 0.31], knee, 0.068, 0.057)
    }
    // One continuous calf from the ankle through the knee, with extra
    // length under the hem of shorts so a bend cannot open a gap.
    const calf = [
      [a, h - 0.035, b, 0],
      [a, h, b, shorts ? 0.031 : 0.047],
      [a, h + 0.077, b, 0.043],
      [(a + kx) / 2, h + (ky - h) * 0.6, (b + kz) / 2 - 0.018, 0.061, 0.066],
      [kx, ky - 0.052, kz - 0.007, 0.056, 0.061],
      [kx, ky, kz, shorts ? 0.055 : 0.065, shorts ? 0.06 : 0.071],
    ]
    if (seated) calf.push([kx, ky + 0.046, kz - 0.012, 0.048], [kx, ky + 0.069, kz - 0.025, 0])
    else if (shorts) calf.push([kx, ky + 0.16, step * 0.25, 0.073])
    if (!seated) {
      const thigh = [
        [s * 0.095, 0.748, step * 0.18, 0.089, 0.096],
        [s * 0.084, 0.836, 0, 0.096, 0.107],
        [s * 0.085, 0.932, 0, 0.09, 0.103],
        [s * 0.09, 0.964, 0, 0],
      ]
      if (shorts)
        loft(pants, [
          [s * 0.107, 0.619, step * 0.29, 0],
          [s * 0.107, 0.624, step * 0.29, 0.09, 0.084],
          ...thigh,
        ])
      else calf.push(...thigh)
    }
    loft(leg, calf)
    if (shorts) limb(sole, ankle, [a, h + 0.098, b], 0.039, 0.045)
    oval(sole, a, h - 0.07, b + 0.052, 0.062, 0.026, 0.142)
    oval(id % 3 === 1 ? 0x243142 : 0xcfc9bb, a, h - 0.042, b + 0.054, 0.06, 0.042, 0.137)
    oval(sole, a, h - 0.013, b, 0.058, 0.049, 0.08)
    for (let i = 0; i < 3; i++)
      limb(
        sole,
        [a - 0.03, h - 0.006 - i * 0.004, b + 0.05 + i * 0.017],
        [a + 0.03, h - 0.006 - i * 0.004, b + 0.05 + i * 0.017],
        0.004,
        0.004,
        5,
      )
    const wave = s === 1 && !seated
    const shoulder = [s * 0.186, 1.367, 0]
    const elbow = wave ? raisedElbow : [s * 0.253, 1.06, seated ? 0.04 : -0.038]
    const cuff = shoulder.map((v, i) => (v + elbow[i]) / 2)
    limb(skin, cuff, elbow, 0.052, 0.044)
    oval(skin, ...elbow, 0.045, 0.045, 0.045)
    const sleeve = varsity ? sole : shirt
    oval(sleeve, ...shoulder, 0.068, 0.064, 0.073)
    limb(sleeve, shoulder, cuff, 0.067, 0.065)
    if (wave) continue
    const wrist = seated ? [s * 0.134, 1.022, 0.289] : [s * 0.25, 0.807, 0.074]
    limb(skin, elbow, wrist, 0.046, 0.027)
    if (seated) oval(skin, s * 0.111, 1.01, 0.341, 0.04, 0.023, 0.08)
    else {
      oval(skin, s * 0.247, 0.744, 0.087, 0.025, 0.079, 0.04)
      limb(skin, [s * 0.239, 0.778, 0.111], [s * 0.224, 0.728, 0.133], 0.014, 0.009)
    }
  }
  const model = body.finish()
  model.scale.set(width, height, 1)
  if (!seated) {
    const arm = waveHand(skin)
    arm.position.set(...raisedElbow)
    arm.name = 'wave'
    model.add(arm)
  }
  return model
}
