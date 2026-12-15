import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD, MeshLambertMaterial } from 'three'
import { box, group, mesh } from '../../art.js'
import {
  cabinets,
  center,
  doors,
  doorWidth,
  ground,
  halfDepth as d,
  halfLength as w,
  inset,
  stair,
  yaw,
} from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
// Folded metal, skirt vents and membrane laps use the same filtered groove.
// Keep the high-frequency detail out of the distant driving view.
finish.onBeforeCompile = (shader) => {
  const varying = 'varying vec2 joint;\n'
  shader.vertexShader =
    varying + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\njoint = uv;')
  shader.fragmentShader =
    varying +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
    float width = max(.003, fwidth(joint.x) * .55);
    float t = fract(joint.x + .5) - .5;
    float fold = smoothstep(.065 + width, .065 + 2. * width, abs(t)) - 1.;
    float lip = 1. - smoothstep(.05, .095 + width, abs(t - .12));
    diffuseColor.rgb *= 1. + (fold + .42 * lip) * joint.y * (1. - smoothstep(.09,.38,width));`,
    )
}
const trim = 0xf1f0e5,
  siding = 0xeae9df,
  edge = 0xa6aca6,
  recess = 0x515755,
  skirt = 0xb2b6ac,
  roof = 0xd2d4cd,
  louver = 0x59656a,
  glass = 0x47677a
const deck = stair.rise * stair.count
const eave = 3.15,
  ridge = 3.5,
  reach = 3.77,
  end = 9.28,
  fascia = 0.12
const head = eave - fascia + ((reach - d) * (ridge - eave)) / reach

// Positive station is to the right of someone facing the wall.
function elevation(face, at) {
  function panel(color, l, r, low, high, out = 0) {
    face(color, at(l, low, out), at(r, low, out), at(r, high, out), at(l, high, out))
  }
  function wall(l, r) {
    panel(skirt, l, r, -0.06, deck)
    panel(siding, l, r, deck, head)
  }
  function trimWall(span) {
    panel(recess, -span, span, deck - 0.06, deck, 0.009)
    panel(trim, -span, span, deck - 0.035, deck + 0.025, 0.02)
    for (const a of [-span, span - 0.09]) panel(trim, a, a + 0.09, deck, head, 0.014)
    for (let a = -span + 1.12; a < span - 0.6; a += 3.04) {
      panel(edge, a - 0.22, a + 0.22, 0.18, 0.43, 0.012)
      panel(louver, a - 0.18, a + 0.18, 0.21, 0.4, 0.018)
    }
  }
  function leaf(x, l, r, back) {
    // Opaque, recessed leaf. Opposing hinges keep both handles toward
    // the middle of the building, clear of the outboard sash.
    const hand = x < 0 ? 1 : -1
    const handle = x + hand * 0.37
    panel(0x345161, l + 0.025, r - 0.025, deck + 0.02, 2.69, back + 0.006)
    panel(edge, l + 0.04, r - 0.04, deck + 0.035, deck + 0.21, back + 0.012)
    panel(recess, handle - 0.05, handle + 0.05, 1.47, 1.75, back + 0.018)
    panel(trim, handle - 0.032, handle + 0.032, 1.52, 1.7, back + 0.027)
    const grip = handle - hand * 0.065
    panel(edge, grip - 0.105, grip + 0.105, 1.55, 1.592, back + 0.075)
    panel(0x444c50, x - 0.23, x + 0.23, 2.8, 2.93, 0.022)
    panel(0xfff2cd, x - 0.17, x + 0.17, 2.815, 2.89, 0.041)
  }
  function opening(x, door) {
    const half = door ? doorWidth / 2 : 0.46
    const l = x - half,
      r = x + half,
      bottom = door ? deck : 1.36,
      top = door ? 2.72 : 2.59
    const back = door ? -inset : -0.072
    if (!door) {
      panel(skirt, l, r, -0.06, deck)
      panel(siding, l, r, deck, bottom)
    }
    panel(siding, l, r, top, head)
    face(recess, at(l, bottom), at(l, bottom, back), at(l, top, back), at(l, top))
    face(edge, at(r, bottom, back), at(r, bottom), at(r, top), at(r, top, back))
    face(recess, at(l, top), at(l, top, back), at(r, top, back), at(r, top))
    face(trim, at(l, bottom, back), at(l, bottom, 0.06), at(r, bottom, 0.06), at(r, bottom, back))
    panel(door ? recess : glass, l, r, bottom, top, back)
    panel(trim, l - 0.054, l, bottom, top, 0.008)
    panel(trim, r, r + 0.054, bottom, top, 0.008)
    panel(trim, l - 0.054, r + 0.054, top, top + 0.06, 0.008)
    if (door) leaf(x, l, r, back)
    else {
      panel(edge, l - 0.04, r + 0.04, bottom - 0.065, bottom, 0.06)
      panel(recess, l, r, top - 0.06, top, back + 0.016)
      panel(0x2c434e, l, r, 1.86, 1.91, back + 0.017)
      panel(trim, l, r, 1.9, 1.95, back + 0.025)
    }
    return r
  }
  return { panel, wall, opening, trimWall }
}

function trailer(face, close) {
  const north = [-6.25, -5, -1.3, 0, 5.55, 6.8],
    south = [-6.25, -1.3, 0, 6.8]
  for (const sign of [-1, 1]) {
    const side = (u, y, out = 0) => [u * sign, y, sign * (d + out)]
    const { wall, opening, trimWall, panel } = elevation(face, side)
    const windows = sign === 1 ? south : north.map((x) => -x)
    if (close) {
      trimWall(w)
      panel(edge, -w, w, head - 0.08, head, 0.012)
      const stations = sign === 1 ? [...south, ...doors] : windows
      let last = -w
      for (const x of stations.sort((a, b) => a - b)) {
        const door = !windows.includes(x)
        wall(last, x - (door ? doorWidth / 2 : 0.46))
        last = opening(x, door)
      }
      wall(last, w)
    } else {
      wall(-w, w)
      for (const x of windows) panel(glass, x - 0.46, x + 0.46, 1.36, 2.59, 0.015)
      if (sign === 1)
        for (const x of doors) panel(0x345161, x - doorWidth / 2, x + doorWidth / 2, deck, 2.72, 0.015)
    }
    const at = (u, y, out = 0) => [sign * (w + out), y, -sign * u]
    const gable = elevation(face, at)
    gable.wall(-d, d)
    face(siding, at(-d, head), at(d, head), at(0, ridge - fascia))
    if (close) {
      gable.trimWall(d)
      gable.panel(trim, -0.04, 0.04, deck, ridge - fascia, 0.016)
    }
    if (sign === -1) {
      for (const u of cabinets) {
        gable.panel(louver, u - 0.46, u + 0.46, 1.45, 2.36, 0.574)
        if (!close) continue
        gable.panel(louver, u - 0.43, u + 0.43, 0.42, 0.8, 0.574)
        gable.panel(0x798482, u - 0.53, u + 0.53, 0.92, 0.94, 0.574)
        gable.panel(trim, u + 0.23, u + 0.44, 1.17, 1.28, 0.577)
      }
    }

    // The 2015 county mesh and 2021 lidar both show a low gable.
    // Wrap the rake and soffit around each pitched sheet.
    const x = sign * end,
      z = sign * reach
    const top = [
      [-x, ridge, 0],
      [-x, eave, z],
      [x, eave, z],
      [x, ridge, 0],
    ]
    const under = top.map(([a, y, b]) => [a, y - fascia, b])
    face(roof, ...top)
    const bend = sign * 0.12
    face(trim, [-x, ridge + 0.014, 0], [-x, ridge, bend], [x, ridge, bend], [x, ridge + 0.014, 0])
    face(0x999c92, ...under.toReversed())
    for (let i = 0; i < 3; i++) face(trim, under[i], under[i + 1], top[i + 1], top[i])
  }
}

// Four risers per flight, with a short concrete tongue ending on the
// shared east-west walk. Leave its continuous paving to the grounds.
function flight(face, x, close) {
  const { half, landing, tread, count, rise } = stair
  const start = d + landing
  const l = x - half,
    r = x + half
  for (let i = 0; i < count; i++) {
    const a = i ? start + (i - 1) * tread : d,
      b = start + i * tread
    const h = (count - i) * rise
    face(0xcac7ba, [l, h, a], [l, h, b], [r, h, b], [r, h, a])
    face(edge, [l, h - rise, b], [r, h - rise, b], [r, h, b], [l, h, b])
    face(0xa6a599, [l, -0.055, a], [l, -0.055, b], [l, h, b], [l, h, a])
    face(0xa6a599, [r, -0.055, b], [r, -0.055, a], [r, h, a], [r, h, b])
    if (close)
      face(
        0x787970,
        [l + 0.06, h + 0.003, b - 0.05],
        [l + 0.06, h + 0.003, b - 0.015],
        [r - 0.06, h + 0.003, b - 0.015],
        [r - 0.06, h + 0.003, b - 0.05],
      )
  }
  const foot = start + (count - 1) * tread
  const join = (u) => (518.38 - center[1] + u * Math.sin(yaw)) / Math.cos(yaw)
  face(0xc0bdb0, [l, 0.025, foot], [l, -0.007, join(l)], [r, -0.007, join(r)], [r, 0.025, foot])
  if (!close) return
  for (const u of [l, r]) {
    const a = [u, 0.025, foot],
      b = [u, -0.007, join(u)],
      c = [u, -0.06, join(u)],
      e = [u, -0.06, foot]
    face(edge, ...(u === l ? [e, c, b, a] : [a, b, c, e]))
  }
}

// Keep the rails in the shared box batch and in the walking index
// independently of the selected level of detail.
function rails(g, x) {
  const { half, landing, tread, count, rise } = stair
  const start = d + landing,
    foot = start + (count - 1) * tread
  for (const u of [x - half, x + half]) {
    for (const [z, h] of [
      [d + 0.08, deck],
      [start, deck],
      [foot, rise],
    ]) {
      box(g, trim, u, (h + 1) / 2, z, 0.065, h + 1, 0.065)
    }
    const run = foot - start
    for (const y of [0.48, 1]) {
      box(g, trim, u, deck + y, d + landing / 2, 0.06, 0.06, landing)
      box(
        g,
        trim,
        u,
        (deck + rise) / 2 + y,
        start + run / 2,
        0.06,
        0.06,
        Math.hypot(run, deck - rise),
      ).rotation.x = Math.atan2(deck - rise, run)
    }
  }
}

function envelope(close) {
  const positions = [],
    uv = [],
    colors = [],
    indices = [],
    tint = new Color()
  function face(color, ...points) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const point of points) {
      positions.push(...point)
      const [x, y, z] = point
      const light = color === glass ? (y > 2 ? 1.38 : 0.52) : y < 0.01 ? 0.63 : 1
      colors.push(tint.r * light, tint.g * light, tint.b * light)
      if (color === siding) uv.push(y / 0.158, 0.25)
      else if (color === skirt) uv.push((x + z) / 0.105, 0.32)
      else if (color === roof) uv.push(x / 0.91, 0.13)
      else if (color === louver) uv.push(y / 0.05, 0.69)
      else uv.push(0, 0)
    }
    indices.push(i, i + 1, i + 2)
    if (points.length === 4) indices.push(i, i + 2, i + 3)
  }
  trailer(face, close)
  for (const x of doors) flight(face, x, close)
  // Small southwest planting pocket between the service end and steps.
  face(0x89765f, [-9, 0.006, d], [-9.25, 0.006, 4.57], [-6.58, 0.006, 4.76], [-6.45, 0.006, d])
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const layer = new Group()
  layer.visible = close
  const skin = mesh(layer, geo, finish, 0, 0, 0)
  skin.receiveShadow = true
  if (close) skin.userData.staticPanels = true
  // The distant surface has flush windows and doors. Keep ray collisions
  // on the recessed geometry even while the distant level is displayed.
  else skin.raycast = () => {}
  return layer
}

export function centerAnnex(root, plant, rings, mainFaces) {
  const g = group(root, center[0], 0, center[1])
  g.rotation.y = yaw
  const lod = new LOD()
  lod.addLevel(envelope(true), 0)
  lod.addLevel(envelope(false), 64, 0.06)
  g.add(lod)
  for (const x of doors) rails(g, x)
  for (const z of cabinets) box(g, edge, -w - 0.28, 1.42, z, 0.56, 2.23, 1.12)
  for (const [u, v, h] of [
    [-8.65, 4.11, 0.94],
    [-7.89, 4.27, 0.76],
    [-7.18, 4.05, 0.69],
  ]) {
    plant(2, ...ground(u, v), h)
  }
}
