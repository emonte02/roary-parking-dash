import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LOD,
  MeshBasicMaterial,
  MeshLambertMaterial,
} from 'three'
import { group, mesh } from '../../art.js'
import {
  cabinets,
  center,
  d,
  deck,
  east,
  ground,
  inset,
  sideDoor,
  south as frontDeck,
  w,
  yaw,
} from './plan.js'

const wall = 0xe4dfd2,
  trim = 0xfff9ef,
  shade = 0x898375,
  glass = 0x423e40,
  bronze = 0x29292d
const skirt = 0xcbd0cf,
  roof = 0xe0e0d9,
  blue = 0x75c0d2,
  navy = 0x174a79,
  timber = 0xb99c7e,
  edge = 0x90765e,
  timberCap = 0xd6be9e,
  boards = 0xbea78c,
  paving = 0xe6dfd1
const finish = new MeshLambertMaterial({ vertexColors: true })
// Shade the diamond lattice against the dark crawl space. Fade the weave
// to its average tone before the pattern becomes subpixel.
finish.onBeforeCompile = (shader) => {
  const vary = 'varying vec3 weave;\n'
  shader.vertexShader =
    'attribute float grain;\n' +
    vary +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nweave=vec3(uv,grain);')
  shader.fragmentShader =
    vary +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
    float blur = max(.012, fwidth(weave.x) + fwidth(weave.y));
    vec2 crossed = abs(fract(vec2(weave.x+weave.y,weave.x-weave.y))-.5);
    if (weave.z > 3.5) {
      float seam = smoothstep(.478-blur, .494+blur, abs(fract(weave.x)-.5));
      diffuseColor.rgb *= 1. - .13*seam*(1.-smoothstep(.1,.34,blur));
    } else if (weave.z > 2.5) {
      float u = fract(weave.x);
      float v = weave.y;
      if (v < .92 && v > .09 && abs(u-.5) < .33 && blur < .74) discard;
      diffuseColor.rgb *= (v > .94 ? 1.16 : .83) * (u > .86 ? .78 : 1.);
      diffuseColor.rgb *= 1. - .45 * smoothstep(.45,.85,blur);
    } else if (weave.z > 1.5) {
      float joint = smoothstep(.45-blur, .49+blur,abs(fract(weave.x)-.5));
      diffuseColor.rgb *= 1. - .39*joint*(1.-smoothstep(.12,.45,blur));
    } else if (weave.z > .5) {
      float hole = smoothstep(.24-blur,.28+blur,min(crossed.x,crossed.y));
      diffuseColor.rgb *= 1. - .94*hole;
    }`,
    )
}

function shell(face, close) {
  // Local stations increase to the viewer's right on all four sides.
  function elevation(at, span, sashes, door, half) {
    function panel(color, l, r, a, b, out = 0) {
      face(color, at(l, a, out), at(r, a, out), at(r, b, out), at(l, b, out))
    }
    panel(skirt, -span, span, -0.04, deck)
    panel(trim, -span, span, deck - 0.04, deck + 0.025, 0.016)
    const head = 4.12
    if (!close) panel(wall, -span, span, deck, head)
    let last = -span
    for (const x of [...sashes, ...(door === undefined ? [] : [door])].sort((a, b) => a - b)) {
      const entry = x === door
      const size = entry ? half : 0.46
      const l = x - size,
        r = x + size,
        bottom = entry ? deck : 1.91,
        top = entry ? 3.05 : 3.14
      if (!close) {
        panel(entry ? trim : glass, l, r, bottom, top, 0.028)
        continue
      }
      const back = entry ? -inset : -0.08
      panel(wall, last, l, deck, head)
      last = r
      if (!entry) panel(wall, l, r, deck, bottom)
      panel(wall, l, r, top, head)
      panel(entry ? trim : glass, l, r, bottom, top, back)
      face(shade, at(l, bottom), at(l, bottom, back), at(l, top, back), at(l, top))
      face(shade, at(r, bottom, back), at(r, bottom), at(r, top), at(r, top, back))
      face(bronze, at(l, top), at(l, top, back), at(r, top, back), at(r, top))
      face(trim, at(l, bottom, back), at(l, bottom, 0.04), at(r, bottom, 0.04), at(r, bottom, back))
      if (!entry) {
        panel(bronze, l, r, 2.49, 2.545, back + 0.012)
        panel(trim, l - 0.04, r + 0.04, 1.86, 1.91, 0.04)
        continue
      }
      const pair = half > 0.6
      if (pair) panel(shade, x - 0.018, x + 0.018, deck, top, back + 0.01)
      for (const u of pair ? [x - 0.45, x + 0.45] : [x]) {
        panel(bronze, u - 0.125, u + 0.125, 2.41, 2.69, back + 0.015)
        const latch = u + (u > x ? -0.34 : 0.34)
        panel(shade, latch - 0.04, latch + 0.04, 1.85, 2.01, back + 0.025)
        panel(bronze, latch - 0.067, latch + 0.067, 1.91, 1.95, back + 0.06)
      }
      panel(0x706d67, r + 0.045, r + 0.35, 2.88, 3.06, 0.045)
      panel(trim, r + 0.08, r + 0.315, 2.925, 3.01, 0.063)
      panel(navy, r + 0.12, r + 0.71, 2.11, 2.68, 0.026)
      for (const height of [2.29, 2.34, 2.55]) panel(trim, r + 0.2, r + 0.62, height, height + 0.027, 0.032)
    }
    if (close) {
      panel(wall, last, span, deck, head)
      panel(0xc4bbae, -span, span, 3.67, 3.72, 0.012)
      for (const x of [-span, span - 0.09]) panel(trim, x, x + 0.09, deck, head, 0.015)
    }
    if (door !== undefined) {
      const l = door - half - 0.13,
        r = door + half + 0.13
      face(blue, at(l, 3.53), at(l, 3.23, 1.12), at(r, 3.23, 1.12), at(r, 3.53))
      panel(0x32607b, l, r, 3.1, 3.23, 1.12)
      face(navy, at(l, 3.1), at(r, 3.1), at(r, 3.1, 1.12), at(l, 3.1, 1.12))
      face(blue, at(l, 3.53), at(l, 3.1), at(l, 3.1, 1.12), at(l, 3.23, 1.12))
      face(blue, at(r, 3.53), at(r, 3.23, 1.12), at(r, 3.1, 1.12), at(r, 3.1))
    }
    return panel
  }
  const south = (u, y, v = 0) => [u, y, d + v]
  const north = (u, y, v = 0) => [-u, y, -d - v]
  const front = elevation(south, w, [-8.3, -5.45, -3.08, 3.05, 5.45, 8.25], 0, 0.9)
  const rear = elevation(north, w, [9.6, 5.16, 1.46, -1.58, -5.59])
  elevation((u, y, v = 0) => [w + v, y, -u], d, [5.55, 2.35, -0.9, -4.1, -7.3, -10.52], -sideDoor, 0.46)
  elevation((u, y, v = 0) => [-w - v, y, u], d, [-6, -2.35, 0.95, 4.2, 7.45, 10.65])
  for (const x of [-5.99, 6.06]) {
    front(shade, x - 0.07, x + 0.085, 0.12, 4.16, 0.06)
    front(trim, x - 0.08, x + 0.045, 0.12, 4.16, 0.11)
  }
  for (const x of cabinets) {
    const a = -x - 0.56,
      b = -x + 0.56
    rear(0xb5b5aa, a, b, 0.28, 3.81, 0.6)
    for (const u of [a, b]) {
      const pts = [north(u, 0.28), north(u, 0.28, 0.6), north(u, 3.81, 0.6), north(u, 3.81)]
      face(0x99998e, ...(u === a ? pts : pts.reverse()))
    }
    face(trim, north(a, 3.81), north(a, 3.81, 0.6), north(b, 3.81, 0.6), north(b, 3.81))
    if (close) {
      rear(0x666b6c, a + 0.07, b - 0.07, 1.45, 3.42, 0.61)
      rear(0xbab6a6, a + 0.05, b - 0.05, 2, 2.06, 0.62)
    }
  }

  // Two nearly flat membrane pitches, with a continuous folded edge.
  for (const sign of [-1, 1]) {
    const x = sign * (w + 0.17),
      z = sign * (d + 0.39)
    const top = [
      [-x, 4.5, 0],
      [-x, 4.24, z],
      [x, 4.24, z],
      [x, 4.5, 0],
    ]
    face(roof, ...top)
    const edge = ([u, y, v]) => [u, y - 0.14, v]
    for (let i = 0; i < 3; i++) {
      const [a, b] = [top[i], top[i + 1]]
      face(trim, edge(a), edge(b), b, a)
    }
    face(shade, ...top.map(edge).reverse())
    face(wall, [w * sign, 4.12, 0], [w * sign, 4.12, -z], [w * sign, 4.37, 0])
    face(wall, [-w * sign, 4.12, -z], [-w * sign, 4.12, 0], [-w * sign, 4.37, 0])
  }
}

// The guard silhouettes and board lines share a filtered material. Only
// posts, caps, open stringers and the walking surfaces need solid geometry.
function porch(face, barriers, { at, guards, surfaces }, close) {
  function point(u, v, y, joint = 0, height = 0) {
    const [x, z] = at(u, v)
    return [x, y, z, joint, height]
  }
  for (const [a, b, n, f, h, k, alongV] of surfaces) {
    const top = [
      point(a, n, h, alongV ? n : a),
      point(a, f, alongV ? k : h, alongV ? f : a),
      point(b, f, k, alongV ? f : b),
      point(b, n, alongV ? h : k, alongV ? n : b),
    ]
    face(boards, ...top)
    for (let i = 0; i < 4; i++) {
      const p = top[i],
        q = top[(i + 1) % 4]
      const lower = ([x, y, z]) => [x, y - 0.195, z]
      face(edge, lower(p), lower(q), q, p)
    }
  }
  const posts = new Map()
  for (const [a, b, x, z, h, k] of guards) {
    const dx = x - a,
      dz = z - b,
      length = Math.hypot(dx, dz)
    const [X, Z] = ground(...at((a + x) / 2, (b + z) / 2))
    const [r, t] = ground(...at(x, z))
    barriers.push([X, Z, length, Math.atan2(Z - t, r - X), 0, Math.max(h, k) + 1.03])
    const bays = Math.max(2, Math.round(length / 0.177))
    const left = point(a, b, h, 0, 0),
      right = point(x, z, k, bays, 0)
    const high = point(x, z, k + 1, bays, 1),
      low = point(a, b, h + 1, 0, 1)
    face(timber, left, right, high, low)
    face(timber, right, left, low, high)
    // A narrow top face keeps each hand rail readable from above.
    const cap = (u, v, y, delta) => point(u + (dz / length) * delta, v - (dx / length) * delta, y + 1)
    face(boards, cap(a, b, h, 0.055), cap(a, b, h, -0.055), cap(x, z, k, -0.055), cap(x, z, k, 0.055))
    if (close) {
      const count = Math.ceil(length / 1.95)
      for (let i = 0; i <= count; i++) {
        const u = a + (dx * i) / count,
          v = b + (dz * i) / count,
          y = h + ((k - h) * i) / count
        posts.set(u.toFixed(2) + ',' + v.toFixed(2), [u, v, y])
      }
    }
  }
  for (const [u, v, y] of posts.values()) {
    const corners = [
      [-0.05, -0.05],
      [-0.05, 0.05],
      [0.05, 0.05],
      [0.05, -0.05],
    ]
    const cap = corners.map(([a, b]) => point(u + a, v + b, y + 1.025))
    face(timberCap, ...cap)
    for (let j = 0; j < 4; j++) {
      const a = cap[j],
        b = cap[(j + 1) % 4]
      face(edge, [a[0], -0.04, a[2]], [b[0], -0.04, b[2]], b, a)
    }
  }
}

// A single feathered contact shadow for both elevated timber walks.
// Keep the apron and grass visible through it, including between posts.
const shadow = new MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false })
function deckShade(layer) {
  const points = [],
    colors = [],
    indices = []
  for (const { at, shadows } of [frontDeck, east]) {
    for (const [a, b, n, f] of shadows) {
      const start = points.length / 3
      for (const margin of [0, 0.28]) {
        for (const [u, v] of [
          [a - margin, n - margin],
          [a - margin, f + margin],
          [b + margin, f + margin],
          [b + margin, n - margin],
        ]) {
          const [x, z] = at(u, v)
          points.push(x, 0.012, z)
          colors.push(0.02, 0.016, 0.012, margin ? 0 : 0.36)
        }
      }
      indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
      for (let i = 0; i < 4; i++) {
        const a = start + i,
          b = start + ((i + 1) % 4)
        indices.push(a, a + 4, b + 4, a, b + 4, b)
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 4))
  geo.setIndex(indices)
  mesh(layer, geo, shadow, 0, 0, 0).raycast = () => {}
}

function envelope(close) {
  const positions = [],
    uv = [],
    grain = [],
    barriers = [],
    colors = [],
    indices = [],
    tint = new Color()
  function face(color, ...points) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const point of points) {
      positions.push(point[0], point[1], point[2])
      const [x, y, z] = point
      const light = color === glass ? (y > 2.6 ? 1.48 : 0.62) : color === paving ? 1 : y < 0.01 ? 0.65 : 1
      colors.push(tint.r * light, tint.g * light, tint.b * light)
      if (color === roof && close) {
        uv.push(x / 2.11 + 0.5, 0)
        grain.push(4)
      } else if (color === skirt && close) {
        uv.push((x + z) / 0.142, y / 0.142)
        grain.push(1)
      } else if (color === timber) {
        uv.push(point[3], point[4])
        grain.push(3)
      } else if (color === boards && close) {
        uv.push(point[3] / 0.148, 0)
        grain.push(2)
      } else {
        uv.push(0, 0)
        grain.push(0)
      }
    }
    indices.push(i, i + 1, i + 2)
    if (points.length === 4) indices.push(i, i + 2, i + 3)
  }
  shell(face, close)
  for (const approach of [frontDeck, east]) porch(face, barriers, approach, close)
  // Short concrete aprons stop on the shared paths at the feet of the decks.
  function apron({ at }, a, b, n, f) {
    const p = (u, v) => {
      const [x, z] = at(u, v)
      return [x, 0.006, z]
    }
    face(paving, p(a, n), p(a, f), p(b, f), p(b, n))
  }
  apron(frontDeck, -4.77, -2.97, 1.7, 7.47)
  apron(frontDeck, 5.68, 7.52, 6.53, 7.47)
  apron(east, -5.12, -2.8, 0.2, 3.41)
  apron(east, 7.88, 9.77, 0.2, 3.4)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setAttribute('grain', new Float32BufferAttribute(grain, 1))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const layer = new Group()
  const skin = mesh(layer, geo, finish, 0, 0, 0)
  layer.visible = close
  skin.receiveShadow = true
  if (close) {
    deckShade(layer)
    skin.userData.staticPanels = true
    skin.userData.barriers = barriers
  } else skin.raycast = () => {}
  return layer
}

export function systemsOffice(root, plant) {
  const g = group(root, center[0], 0, center[1])
  g.rotation.y = yaw
  const lod = new LOD()
  lod.addLevel(envelope(true), 0)
  lod.addLevel(envelope(false), 66, 0.06)
  g.add(lod)
  plant(2, ...ground(-8.2, d + 0.39), 0.68)
}
