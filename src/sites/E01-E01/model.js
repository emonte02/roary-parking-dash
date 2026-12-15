import { Box3, BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial, Ray, Vector3 } from 'three'
import { mesh } from '../../art.js'
import { end, entry, ground, halfWidth, loading, origin, rear, returnWall, store, wing, yaw } from './plan.js'

// Filter fine relief when a course projects to less than a pixel. All
// surfaces use local metres, so the joints stay continuous around the doors.
const finish = new MeshLambertMaterial({ vertexColors: true })
finish.onBeforeCompile = (shader) => {
  const profile = 'varying vec3 localPoint;\nvarying float surfaceKind;\n'
  shader.vertexShader =
    profile +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nlocalPoint = position; surfaceKind = uv.x;',
    )
  shader.fragmentShader =
    profile +
    `
    float lineAt(float course, float width) {
      float aa = max(.001, fwidth(course) * .5);
      return (1. - smoothstep(width - aa, width + aa, abs(fract(course + .5) - .5)))
        * (1. - smoothstep(.12, .45, aa));
    }
    ` +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      vec3 p = localPoint;
      float y = p.y;
      float u = p.x + p.z;
      float relief = 1.;
      if (surfaceKind > 2.5) {
        // Weathered roofing felts running across the short dimension.
        relief -= .088 * lineAt(p.z / .94, .015);
        relief += .025 * sin(floor(p.z / .94) * 7.9);
      } else if (surfaceKind > 1.5) {
        float joint = max(lineAt((p.x + ${halfWidth}) / 2.27, .004), lineAt((p.z - .2) / 3.2, .004));
        relief -= .25 * joint;
        relief -= .28 * (1. - smoothstep(.0, .48, abs(p.x) - ${halfWidth}));
      } else if (surfaceKind > .5) {
        relief -= .14 * lineAt(u / .305, .024) + .09 * lineAt(u / 1.22, .015);
        relief += .07 * lineAt(u / .305 + .07, .035);
        relief -= .34 * smoothstep(3.38, 3.96, y);
        relief -= .32 * (1. - step(.23, y));
      } else if (surfaceKind < -1.5) {
        // Molded feet, reflective bands and the dimples across the top.
        float strip = abs(fract(p.x / 1.56 + .78) - .5);
        float tape = (1. - smoothstep(.108, .12, strip)) * step(.48, y);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .87, .78), tape);
        if (y < .16) diffuseColor.rgb = vec3(.093, .085, .074);
        relief -= .22 * lineAt(p.x / .52, .04);
      } else if (surfaceKind < -.5) {
        float rib = y / .082;
        relief -= .35 * lineAt(rib, .11);
        relief += .19 * lineAt(rib + .2, .11);
        relief -= .18 * lineAt(rib / 5., .024);
      }
      diffuseColor.rgb *= relief;
      `,
    )
}
const stone = 0xe1d8c4,
  roof = 0x56554e,
  drip = 0x888a84,
  shadow = 0x494b4b,
  steel = 0x84949a,
  trim = 0xcbd0c8

// The apartment drive passes the stacked orange and white traffic barriers
// just north of the turn-in. Keep them on the island, outside the vehicle mask.
function storedBarriers(face) {
  const bounds = []
  for (let i = 0; i < 6; i++) {
    const z = -8.15 + 0.97 * i,
      x = -11.36 + (i % 2) * 0.08,
      h = i < 4 ? 1.02 : 0.84
    const corners = [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ]
    const base = corners.map(([u, v]) => [x + 1.56 * u, -0.05, z + 0.44 * v])
    const top = corners.map(([u, v]) => [x + 1.51 * u, h, z + 0.23 * v])
    const orange = i % 2 ? 0xcb5c29 : 0xd5672d
    face(orange, ...top, -2)
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4
      face(orange, base[j], base[k], top[k], top[j], -2)
    }
    // Two physical rails per row, low enough for the walking camera.
    for (const sign of [-1, 1]) bounds.push([...ground(x, z + sign * 0.39), 3.08, yaw, 0, h])
  }
  return bounds
}

function planting(plant) {
  // The shaded north end, screen toward 107th, and crowns just above
  // the south lot. Leave a clear sight line into the concrete throat.
  for (const [x, z, height] of [
    [1683.7, 383.75, 5.45],
    [1688.3, 381.6, 5.15],
    [1694.8, 381.6, 4.9],
    [1700, 382.4, 5.1],
    [1702.05, 409.12, 8.05],
    [1701.8, 414.5, 6.5],
    [1695.1, 417.35, 6.1],
    [1689.6, 416.7, 6.6],
  ])
    plant(1, x, z, height)
  for (const [x, z] of [
    [1682.9, 382.8],
    [1697.2, 381.7],
    [1701.9, 385.8],
  ])
    plant(0, x, z, 7.35)
  for (let i = 0; i < 6; i++) {
    plant(2, 1685.4 + 2.94 * i, 381.95 + 0.23 * Math.cos(i), 1.28)
    plant(2, 1702.25, 400.3 + 2.55 * i, 1.36)
    plant(2, 1689.3 + 2.34 * i, 416.4 + 0.4 * Math.sin(i), 1.13)
  }
}

// One opaque draw for the building. Keep the shadowed reveals as real returns, with separate
// faces for the rolled steel, sill and soffit. The camera can cull each side.
export function eastOne(root, plant) {
  planting(plant)
  const position = [],
    colors = [],
    uv = [],
    indices = []
  const color = new Color()
  function face(paint, a, b, c, d, kind = paint === stone ? 1 : 0) {
    const i = position.length / 3
    color.setHex(paint)
    for (const point of d ? [a, b, c, d] : [a, b, c]) {
      position.push(...point)
      uv.push(kind, 0)
      const light = point[1] <= 0 ? 0.63 : 1
      colors.push(color.r * light, color.g * light, color.b * light)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }

  const w = halfWidth
  const west = (u, y, d = 0) => [-w - d, y, u]
  const east = (u, y, d = 0) => [w + d, y, -u]
  const bay = (u, y, d = 0) => [u, y, returnWall + d]
  const eave = 3.95
  const slope = (x) => 3.52 + (x + w) * 0.214

  function elevation(at, start, stop, cap, doors) {
    function panel(paint, a, b, y, top, d = 0, kind = 0) {
      face(paint, at(a, y, d), at(b, y, d), at(b, top, d), at(a, top, d), kind)
    }
    function wall(a, b, y) {
      face(stone, at(a, y), at(b, y), at(b, cap(b)), at(a, cap(a)))
    }
    let last = start
    for (const door of doors) {
      const { center, width, height, inset } = door
      const a = center - width / 2,
        b = center + width / 2
      wall(last, a, -0.06)
      wall(a, b, height)
      last = b
      const shutter = door === loading || door === store
      panel(shutter ? steel : 0x496675, a, b, 0, height, -inset, shutter ? -1 : 0)
      panel(shadow, a, b, height - 0.07, height, 0.004 - inset)
      panel(shadow, a, b, 0.08, 0.145, 0.004 - inset)
      face(shadow, at(a, 0), at(a, 0, -inset), at(a, height, -inset), at(a, height))
      face(drip, at(b, 0, -inset), at(b, 0), at(b, height), at(b, height, -inset))
      face(shadow, at(a, height), at(a, height, -inset), at(b, height, -inset), at(b, height))
      face(trim, at(a, 0.065, 0.07), at(b, 0.065, 0.07), at(b, 0.08, -inset), at(a, 0.08, -inset))
      panel(shadow, a - 0.07, a, 0, height, 0.008)
      panel(shadow, b, b + 0.07, 0, height, 0.008)
      panel(drip, a - 0.07, b + 0.07, height, height + 0.09, 0.008)
      if (shutter) {
        // Folded hood over the tracks with a shaded underside.
        const l = a - 0.12,
          r = b + 0.12,
          y = height + 0.04
        panel(trim, l, r, y, y + 0.14, 0.24)
        face(drip, at(l, y + 0.14, 0.24), at(r, y + 0.14, 0.24), at(r, y + 0.19), at(l, y + 0.19))
        face(shadow, at(l, y), at(r, y), at(r, y, 0.24), at(l, y, 0.24))
        face(drip, at(l, y), at(l, y, 0.24), at(l, y + 0.14, 0.24), at(l, y + 0.19))
        face(drip, at(r, y, 0.24), at(r, y), at(r, y + 0.19), at(r, y + 0.14, 0.24))
      } else {
        panel(steel, a + 0.04, b - 0.04, 0.14, 0.36, 0.01 - inset)
        panel(shadow, b - 0.21, b - 0.07, 0.88, 1.16, 0.012 - inset)
        panel(trim, b - 0.29, b - 0.1, 1, 1.05, 0.052 - inset)
        panel(0x384249, center - 0.24, center + 0.24, height + 0.18, height + 0.35, 0.12)
        panel(0xffefcb, center - 0.18, center + 0.18, height + 0.2, height + 0.29, 0.126)
      }
    }
    wall(last, stop, -0.06)
    return panel
  }
  const front = elevation(west, returnWall, end, () => eave, [entry, loading])
  const back = elevation(east, -end, end, () => eave, [rear])
  elevation(bay, wing, -w, (x) => slope(x) - 0.13, [store])
  // High screened openings on the 107th Avenue side.
  for (const u of [12.7, 6.65, 0.95]) {
    back(drip, u - 0.45, u + 0.45, 2.4, 3.18, 0.035)
    back(0x586060, u - 0.39, u + 0.39, 2.46, 3.12, 0.044, -1)
    back(trim, u - 0.48, u + 0.48, 2.35, 2.42, 0.09)
  }
  // A small building number by the west leaf, drawn in the same batch.
  const tag = entry.center - 1.24
  front(0x243e55, tag - 0.48, tag + 0.48, 1.29, 1.79, 0.025)
  front(0xe8b756, tag - 0.48, tag + 0.48, 1.28, 1.33, 0.027)
  function ink(u, v, dx, dy) {
    front(0xfff7e0, tag + u, tag + u + dx, 1.43 + v, 1.43 + v + dy, 0.031)
  }
  for (const u of [-0.33, -0.064, 0.079, 0.266]) ink(u, 0, 0.045, 0.26)
  for (const y of [0, 0.216]) {
    ink(-0.3, y, 0.15, 0.044)
    ink(-0.04, y, 0.14, 0.044)
  }
  ink(-0.3, 0.108, 0.135, 0.044)
  ink(0.21, 0.19, 0.065, 0.049)
  face(stone, west(-end, slope(-w)), west(returnWall, slope(-w)), west(returnWall, eave), west(-end, eave))
  for (const s of [-1, 1]) {
    const a = -s * w,
      b = s * w
    face(stone, [a, -0.06, s * end], [b, -0.06, s * end], [b, eave, s * end], [a, eave, s * end])
  }
  face(
    stone,
    [-w, -0.06, -end],
    [wing, -0.06, -end],
    [wing, slope(wing) - 0.13, -end],
    [-w, slope(-w) - 0.13, -end],
  )
  face(
    stone,
    [wing, -0.06, -end],
    [wing, -0.06, returnWall],
    [wing, slope(wing) - 0.13, returnWall],
    [wing, slope(wing) - 0.13, -end],
  )

  // A broad nearly level membrane, with a much lower west-falling lean-to.
  function lid(l, r, n, s, height, thickness, paint) {
    const top = [
      [l, n],
      [l, s],
      [r, s],
      [r, n],
    ].map(([x, z]) => [x, height(x), z])
    const under = top.map(([x, y, z]) => [x, y - thickness, z])
    face(paint, ...top, 3)
    face(shadow, ...under.toReversed())
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      face(drip, under[i], under[j], top[j], top[i])
    }
  }
  lid(-5.06, 5.24, -15.38, 15.38, () => 4.2, 0.25, roof)
  lid(-9.48, -w, -15.38, returnWall + 0.33, slope, 0.13, 0x777567)

  const yardStart = indices.length
  // Meet road 4 at x = 1681. The two strips beyond its throat are
  // pedestrian paving even when the shared vehicle mask ends sooner.
  function paving(tint, ...corners) {
    const [a, b, c, d] = corners.map(([x, z]) => [x, 0.052, z])
    face(tint, a, b, c, d, 2)
  }
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const join = (z) => [
    (1681 - origin[0]) * c - (z - origin[1]) * s,
    (1681 - origin[0]) * s + (z - origin[1]) * c,
  ]
  const left = -9.2
  paving(0xb3ac9e, [left, returnWall], [left, 13.4], [-w, 13.4], [-w, returnWall])
  const a = join(399.22),
    b = join(404.62)
  paving(0xb8b3a6, a, b, [left, b[1]], [left, a[1]])
  paving(0xb8b3a6, [left - 1.75, a[1]], [left, a[1]], [left, -2.14])
  paving(0xb8b3a6, [left - 1.36, b[1]], [left, 6.1], [left, b[1]])
  paving(0xada99d, [w, -3.87], [w, -2.17], [w + 1.4, -2.17], [w + 1.4, -3.87])

  const stored = storedBarriers(face)
  const yardEnd = indices.length
  // When the camera swings behind the roof, leave the footprint and
  // forecourt in place. Only the index differs between the two views.
  paving(0x7b7970, [-w, -end], [-w, end], [w, end], [w, -end])
  paving(0x7b7970, [wing, -end], [wing, returnWall], [-w, returnWall], [-w, -end])
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.setIndex(indices.slice(0, yardEnd))
  const shell = mesh(root, geometry, finish, origin[0], 0, origin[1])
  shell.rotation.y = yaw
  shell.userData.barriers = stored
  shell.userData.staticPanels = true

  const section = new BufferGeometry()
  for (const [key, attribute] of Object.entries(geometry.attributes)) section.setAttribute(key, attribute)
  section.setIndex(indices.slice(yardStart))
  const yard = mesh(root, section, finish, origin[0], 0, origin[1])
  yard.rotation.y = yaw
  yard.visible = false
  return (camera, player) => {
    yard.visible = obstructs(camera, player)
    shell.visible = !yard.visible
  }
}

// A westbound car leaving the apron puts the chase camera inside the shell.
// Test the finite sight line in building coordinates, including the short bay.
const roofs = [
  new Box3(new Vector3(-5.06, 0, -15.38), new Vector3(5.24, 4.2, 15.38)),
  new Box3(new Vector3(-9.48, 0, -15.38), new Vector3(-halfWidth, 3.52, returnWall + 0.33)),
]
const arm = new Ray(),
  hit = new Vector3(),
  up = new Vector3(0, 1, 0)
function obstructs(camera, player) {
  if (Math.abs(player.x - origin[0]) > 36 || Math.abs(player.z - origin[1]) > 42) return false
  const y = (player.y ?? 0) + 0.35
  arm.origin.set(player.x - origin[0], y, player.z - origin[1]).applyAxisAngle(up, -yaw)
  arm.direction.set(camera.x - player.x, camera.y - y, camera.z - player.z).applyAxisAngle(up, -yaw)
  const distance = arm.direction.lengthSq()
  if (distance < 0.01) return false
  arm.direction.normalize()
  return roofs.some((roof) => arm.intersectBox(roof, hit) && arm.origin.distanceToSquared(hit) < distance)
}
