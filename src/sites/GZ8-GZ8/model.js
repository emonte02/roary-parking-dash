import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three'
import { box, group } from '../../art.js'

const east = 1565.61,
  south = 474.01,
  bearing = 0.0039
const radius = 7.82,
  post = 7.44,
  eave = 3.37,
  peak = 5.58,
  grade = 0.018
const turn = Math.PI / 3
const bronze = 0x554337,
  edge = 0x372e2a,
  sandstone = 0xd2c5ad

// Keep the two long flats nearly east-west. Angles here increase toward south.
function radial(a, r, y, side = 0) {
  return [r * Math.cos(a) - side * Math.sin(a), y, r * Math.sin(a) + side * Math.cos(a)]
}

// Distances across each sloping face, in metres. Analytic joints fade
// before they alias at phone resolution and need no extra draw or map.
function finish() {
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    const varying = 'varying vec3 surface;\n'
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      surface = vec3((modelMatrix * vec4(position, 1.)).xz, 0.);
      if (position.y > 2. && abs(normal.y) > .9) {
        vec2 radial = normalize(normal.xz) * sign(normal.y);
        surface = vec3(dot(position.xz, vec2(radial.y, -radial.x)), dot(position.xz, radial), sign(normal.y));
      }`,
      )
    shader.fragmentShader =
      varying +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 width = max(fwidth(surface.xy), vec2(.0001));
      if (abs(surface.z) > .5) {
        float across = abs(surface.x);
        float seam = abs(fract(across / .46 + .5) - .5) * .46;
        float relief = 1. - smoothstep(.007, .015 + width.x, seam);
        float highlight = 1. - smoothstep(.002, .007 + width.x, seam);
        float hip = surface.y * .57735 - across;
        float joint = 1. - smoothstep(.06, .08 + width.x, hip);
        float fade = 1. - smoothstep(.035, .14, width.x);
        float rib = surface.z > 0. ? .45 : -.32;
        diffuseColor.rgb *= 1. + (rib * highlight - .19 * relief) * fade;
        diffuseColor.rgb *= 1. + joint * (surface.z > 0. ? .26 : -.38);
      } else {
        vec2 cut = abs(fract(surface.xy / 2.25 + .5) - .5) * 2.25;
        vec2 lines = (1. - smoothstep(vec2(.004), .009 + width, cut)) * (1. - smoothstep(.02, .1, width));
        diffuseColor.rgb *= 1. - .21 * max(lines.x, lines.y);
      }`,
      )
  }
  return material
}

// The canopy and paving share one indexed draw. Hard normals at the hips
// let the afternoon sun distinguish all six faces without a roof texture.
function shelter(root) {
  const points = [],
    colors = [],
    indices = [],
    barriers = []
  const tint = new Color()
  function panel(color, ...corners) {
    const start = points.length / 3
    tint.setHex(color)
    for (const p of corners) {
      points.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    for (let i = 2; i < corners.length; i++) indices.push(start, start + i - 1, start + i)
  }
  for (let i = 0; i < 6; i++) {
    const a = turn * i,
      b = a + turn,
      face = a + turn / 2
    const left = (y) => radial(a, radius, y)
    const right = (y) => radial(b, radius, y)
    panel(0x5d574f, [0, peak, 0], right(eave), left(eave))
    panel(0xc5ab87, [0, peak - 0.14, 0], left(eave - 0.14), right(eave - 0.14))
    panel(edge, left(eave), right(eave), right(eave - 0.14), left(eave - 0.14))

    // The bottom arris of each hip drops below the sloping deck.
    const cap = [0, peak - 0.14, 0]
    const ridge = [0, peak - 0.38, 0]
    const toe = radial(a, post, eave - 0.27)
    panel(bronze, ridge, toe, radial(a, post, eave, 0.105), cap)
    panel(edge, cap, radial(a, post, eave, -0.105), toe, ridge)

    panel(sandstone, [0, grade, 0], right(grade), left(grade))
    panel(0x968c7e, left(grade), right(grade), right(-0.06), left(-0.06))

    // The pitched soffit is above all pedestrian clearances. Sample its
    // planes in campus coordinates for walkingMap's 24 cm camera padding.
    const run = radius * Math.cos(turn / 2)
    for (let d = 0.18; d < run; d += 0.36) {
      const [x, , z] = radial(face + bearing, d, 0)
      const y = peak - ((peak - eave) * d) / run
      barriers.push([east + x, south + z, (radius * d) / run, Math.PI / 2 - face - bearing, y - 0.2, y])
    }
    const pier = group(root, ...radial(a, post, 0))
    pier.rotation.y = -a
    box(pier, bronze, 0, 1.66, 0, 0.3, 3.24, 0.3)
    box(pier, edge, 0, 0.095, 0, 0.39, 0.19, 0.39)
    const beam = box(root, bronze, ...radial(face, post * Math.cos(turn / 2), 3.18), 0.18, 0.25, post)
    beam.rotation.y = -face
  }
  // Continue the grounds' 2.25 m joint grid up the short spur. Its
  // shared end overlaps the shaded Y by 40 cm and sits 6 mm above it.
  const start = radial(-bearing, 1557 - east, 0, 466.6 - south)
  const heading = Math.atan2(4.35, 3.55) - bearing
  function spur(distance, offset, y) {
    const [x, , z] = radial(heading, distance, y, offset)
    return [start[0] + x, y, start[2] + z]
  }
  const a = spur(0, -0.75, -0.006),
    b = spur(0, 0.75, -0.006),
    c = spur(5.6, 0.75, 0.016),
    d = spur(5.6, -0.75, 0.016)
  panel(0xe6d9c6, a, b, c, d)
  for (const [from, to] of [
    [a, d],
    [c, b],
  ]) {
    const foot = ([x, , z]) => [x, -0.06, z]
    panel(0x968c7e, from, to, foot(to), foot(from))
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const shell = new Mesh(geometry, finish())
  shell.userData.staticPanels = true
  shell.userData.barriers = barriers
  shell.castShadow = shell.receiveShadow = true
  root.add(shell)
}

// Match the UA rose aggregate tables with paired slab seats. Keep the
// movable sets at alternate corners, outside all six through routes.
function picnic(root, angle) {
  const set = group(root, ...radial(angle, 5.3, grade))
  set.rotation.y = -angle
  const seat = 0xb57a70
  box(set, seat, 0, 0.735, 0, 0.86, 0.09, 1.92)
  for (const side of [-1, 1]) {
    box(set, seat, side * 0.78, 0.43, 0, 0.32, 0.08, 1.92)
    const foot = group(set, 0, 0, side * 0.63)
    box(foot, sandstone, 0, 0.35, 0, 0.32, 0.7, 0.18)
    for (const end of [-1, 1])
      box(foot, sandstone, 0.435 * end, 0.211, 0, 0.135, 0.77, 0.18).rotation.z = -end * 1.08
  }
}

export function apartmentGazebo(root) {
  const gazebo = group(root, east, 0, south)
  gazebo.rotation.y = -bearing
  shelter(gazebo)
  for (let i = 0; i < 6; i += 2) picnic(gazebo, i * turn)
}
