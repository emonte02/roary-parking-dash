import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import { center, halfLength, halfWidth, inset, service, shutter } from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const siding = 0xf4dfc9,
  blue = 0x6a91b0,
  metal = 0xcad1d0,
  shade = 0x4f5b65

// Use one filtered profile for the lap siding, shutter slats and folded roof.
// Fade the ribs below two pixels per course to avoid shimmer from the road.
finish.onBeforeCompile = (shader) => {
  const header = 'varying vec2 course;\n'
  shader.vertexShader =
    header + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncourse = uv;')
  shader.fragmentShader =
    header +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      float aa = max(fwidth(course.x), .002);
      float seam = abs(fract(course.x) - .5);
      float shade = smoothstep(.44 - aa, .44 + aa, seam);
      float relief = (seam * .3 - shade * .52) * (1. - smoothstep(.12, .5, aa));
      diffuseColor.rgb *= 1. + course.y * relief;
    `,
    )
}

// One opaque mesh, including the folded eaves and the two door returns.
export function softballStoreThree(root, plant) {
  const points = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new Color()
  function face(paint, a, b, c, d, spacing = 0) {
    const i = points.length / 3
    tint.setHex(paint)
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      points.push(...p)
      const light = p[1] <= 0 ? 0.62 : 1
      colors.push(tint.r * light, tint.g * light, tint.b * light)
      if (spacing < 0) uv.push(p[2] / spacing, 0.43)
      else if (spacing) uv.push(p[1] / spacing, 1)
      else uv.push(0, 0)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }

  const ridge = 3.02,
    pitch = 0.3,
    fold = 0.104
  const top = ridge - halfWidth * pitch - fold
  const run = 1.77,
    end = 4.66,
    eave = ridge - run * pitch
  const head = 2.16
  // u runs to the right as seen from outside, d points out from the wall.
  function elevation(at, span, door, width, rolling = false) {
    function panel(color, l, r, base, cap, d = 0, spacing = 0) {
      face(color, at(l, base, d), at(r, base, d), at(r, cap, d), at(l, cap, d), spacing)
    }
    const lap = 0.14
    if (span === halfWidth)
      face(siding, at(-span, top, 0), at(span, top, 0), at(0, ridge - fold, 0), null, lap)
    for (const s of [-1, 1]) {
      const u = s * (span - 0.04)
      panel(blue, u - 0.04, u + 0.04, 0, top, 0.009)
    }
    if (!width) {
      panel(siding, -span, span, -0.06, top, 0, lap)
      return panel
    }
    const l = door - width / 2,
      r = door + width / 2
    panel(siding, -span, l, -0.06, top, 0, lap)
    panel(siding, r, span, -0.06, top, 0, lap)
    panel(siding, l, r, head, top, 0, lap)
    panel(rolling ? 0xb9c4c7 : 0x6786a2, l, r, 0, head, -inset, rolling ? 0.075 : 0)
    panel(blue, l - 0.08, l, 0, head, 0.008)
    panel(blue, r, r + 0.08, 0, head, 0.008)
    panel(blue, l - 0.08, r + 0.08, head, head + 0.085, 0.008)
    face(blue, at(l, 0, 0.008), at(l, 0, -inset), at(l, head, -inset), at(l, head, 0.008))
    face(blue, at(r, 0, -inset), at(r, 0, 0.008), at(r, head, 0.008), at(r, head, -inset))
    face(shade, at(l, head, 0.008), at(l, head, -inset), at(r, head, -inset), at(r, head, 0.008))
    // Taper both sills to the lawn. The equipment shutter has the longer apron.
    const grass = -0.055
    const toe = rolling ? 1 : 0.52
    const a = at(l, grass, toe),
      b = at(r, grass, toe)
    const c = at(r, 0.065, -inset),
      d = at(l, 0.065, -inset)
    face(metal, a, b, c, d)
    face(shade, a, d, at(l, grass, -inset))
    face(shade, b, at(r, grass, -inset), c)
    if (rolling) panel(shade, l, r, 0.065, 0.145, -inset + 0.01)
    else panel(shade, l + 0.07, l + 0.25, 0.96, 1.02, -inset + 0.02)
  }
  elevation((u, y, d) => [-u, y, -halfLength - d], halfWidth, 0, shutter, true)
  elevation((u, y, d) => [-halfWidth - d, y, u], halfLength, service.offset - halfLength, service.width)
  elevation((u, y, d) => [u, y, halfLength + d], halfWidth)
  const field = elevation((u, y, d) => [halfWidth + d, y, -u], halfLength)
  // High square louver under the field-side eave, visible behind the stand.
  field(blue, -3.3, -2.83, 1.94, 2.41, 0.018)
  field(shade, -3.23, -2.9, 2.01, 2.34, 0.026)
  for (let i = 0; i < 5; i++) field(0x939a9b, -3.23, -2.9, 2.03 + i * 0.064, 2.05 + i * 0.064, 0.035)

  for (const s of [-1, 1]) {
    const x = s * run,
      a = -s * end,
      b = s * end
    face(metal, [0, ridge, a], [0, ridge, b], [x, eave, b], [x, eave, a], -0.39)
    face(shade, [0, ridge - fold, a], [x, eave - fold, a], [x, eave - fold, b], [0, ridge - fold, b])
    face(blue, [x, eave - fold, b], [x, eave - fold, a], [x, eave, a], [x, eave, b])
    face(blue, [0, ridge - fold, b], [x, eave - fold, b], [x, eave, b], [0, ridge, b])
    face(blue, [x, eave - fold, a], [0, ridge - fold, a], [0, ridge, a], [x, eave, a])
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  mesh(root, geometry, finish, center[0], 0, center[1]).userData.staticPanels = true
}
