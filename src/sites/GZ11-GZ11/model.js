import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { box, group, mesh } from '../../art.js'

// Southern shelter beside Panther Garage. Campus +Z points south.
const east = 507.18,
  south = 355.15,
  turn = 0.0071
const halfWidth = 2.59,
  halfLength = 3.81,
  ridge = halfLength - halfWidth,
  peak = 3.5,
  pitch = 0.31,
  eave = peak - pitch * halfWidth,
  fold = 0.095
const frame = 0x28435b,
  trim = 0x435f73,
  panel = 0x809eb6,
  lining = 0xd2dce0

// The long and short pitches have perpendicular runs of metal sheets.
// Filter the 12-inch folds in screen space instead of adding thin meshes.
function finish() {
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    const varying = 'varying vec3 shelter;\n'
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      shelter = vec3(position.xz, normal.y);
      if (position.y < 1.) shelter.z *= 2.;`,
      )
    shader.fragmentShader =
      varying +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 p = abs(shelter.xy);
      vec2 footprint = max(fwidth(shelter.xy), vec2(.0001));
      if (abs(shelter.z) > 1.5) {
        vec2 slab = vec2(${halfWidth}, ${(2 * halfLength) / 3});
        vec2 joint = abs(fract(shelter.xy / slab + .5) - .5) * slab;
        vec2 groove = (1. - smoothstep(vec2(.003), .008 + footprint, joint))
                         * (1. - smoothstep(.02, .1, footprint));
        diffuseColor.rgb *= 1. - .22 * max(groove.x, groove.y);
      } else if (abs(shelter.z) > .8) {
        float hip = p.y - p.x - ${ridge};
        float across = hip > 0. ? p.x : p.y;
        float aa = hip > 0. ? footprint.x : footprint.y;
        float gap = abs(fract(across / .305 + .5) - .5) * .305;
        float rib = smoothstep(.002, .008 + aa, gap);
        float shade = 1. - smoothstep(.009, .018 + aa, gap);
        float relief = (.46 * (1. - rib) - .24 * shade) * (1. - smoothstep(.025, .1, aa));
        float cap = 1. - smoothstep(.045, .065 + aa, min(max(p.x, p.y - ${ridge}), abs(hip) * .707));
        diffuseColor.rgb *= 1. + relief + (shelter.z > 0. ? .14 : -.25) * cap;
      }`,
      )
  }
  return material
}

// The camera index accepts thin horizontal barriers in world coordinates.
// Follow the four hips up in nested rectangles so the camera can rise
// above the eave when walking directly below the ridge.
function roofBarriers() {
  const strips = []
  const c = Math.cos(turn),
    s = Math.sin(turn)
  function edge(x, z, length, angle, y) {
    strips.push([east + x * c - z * s, south + x * s + z * c, length, angle - turn, y - fold, y])
  }
  for (let i = 0; i < 8; i++) {
    const x = (halfWidth * (i + 0.5)) / 8
    const z = ridge + x
    const y = peak - pitch * x
    for (const side of [-1, 1]) {
      edge(side * x, 0, 2 * z, Math.PI / 2, y)
      edge(0, side * z, 2 * x, 0, y)
    }
  }
  return strips
}

function canopy(root) {
  const positions = [],
    colors = [],
    indices = []
  const tint = new Color()
  function face(color, points) {
    const start = positions.length / 3
    tint.setHex(color)
    for (const p of points) {
      positions.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(start, start + 1, start + 2)
    if (points.length === 4) indices.push(start, start + 2, start + 3)
  }
  function slope(...top) {
    const bottom = top.map(([x, y, z]) => [x, y - fold, z])
    face(panel, top)
    face(trim, [bottom[0], bottom[1], top[1], top[0]])
    face(lining, bottom.reverse())
  }
  for (const side of [-1, 1]) {
    const x = halfWidth * side,
      z = halfLength * side,
      r = ridge * side
    slope([-x, eave, z], [x, eave, z], [0, peak, r])
    slope([x, eave, z], [x, eave, -z], [0, peak, -r], [0, peak, r])
  }
  // Keep the slab top just above the shared walk and below step height.
  const corners = [
    [-halfWidth, 0.015, -halfLength],
    [-halfWidth, 0.015, halfLength],
    [halfWidth, 0.015, halfLength],
    [halfWidth, 0.015, -halfLength],
  ]
  face(0xd3cabb, corners)
  for (const [i, a] of corners.entries()) {
    const b = corners[(i + 1) % corners.length]
    face(0x988e80, [[a[0], -0.07, a[2]], [b[0], -0.07, b[2]], b, a])
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const roof = mesh(root, geometry, finish(), 0, 0, 0)
  roof.userData.barriers = roofBarriers()
  roof.userData.staticPanels = true
  roof.castShadow = roof.receiveShadow = true
}

// Crosswise picnic sets leave a central passage from the shop and a
// longitudinal aisle on each side. Keep seats in the same index as posts.
function picnic(pad, z) {
  const top = 0x426983,
    leg = 0x536067
  box(pad, top, 0, 0.745, z, 1.76, 0.07, 0.76)
  for (const side of [-1, 1]) {
    box(pad, top, 0, 0.45, z + 0.725 * side, 1.76, 0.07, 0.38)
    const x = 0.63 * side
    box(pad, leg, x, 0.375, z, 0.095, 0.08, 1.65)
    for (const foot of [-1, 1])
      box(pad, leg, x, 0.365, z + foot * 0.395, 0.085, 0.79, 0.085).rotation.x = -foot * 0.47
  }
}

export function gazeboEleven(root) {
  const pad = group(root, east, 0, south)
  pad.rotation.y = -turn
  canopy(pad)
  const postX = 2.09,
    postZ = 3.31
  box(pad, frame, 0, peak - fold - 0.08, 0, 0.16, 0.17, 2 * ridge)
  for (const end of [-1, 1]) {
    const z = postZ * end
    picnic(pad, 1.83 * end)
    for (const side of [-1, 1]) {
      box(pad, frame, side * postX, 1.29, z, 0.18, 2.58, 0.18)
      box(pad, trim, side * postX, 0.095, z, 0.42, 0.16, 0.42)
      const run = Math.SQRT2 * postX
      const rise = pitch * postX
      const hip = box(
        pad,
        trim,
        (side * postX) / 2,
        peak - fold - 0.08 - rise / 2,
        end * (ridge + postX / 2),
        Math.hypot(run, rise),
        0.17,
        0.14,
      )
      hip.rotation.set(0, -Math.atan2(end, side), -Math.atan2(rise, run), 'YXZ')
    }
    box(pad, frame, 0, 2.62, z, 2 * postX - 0.18, 0.22, 0.18)
    box(pad, frame, postX * end, 2.62, 0, 0.18, 0.22, 2 * postZ + 0.18)
  }
}
