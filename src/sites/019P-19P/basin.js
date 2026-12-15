import {
  BufferGeometry,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  RepeatWrapping,
  ShapeUtils,
  Vector2,
} from 'three'
import { poolWater } from './plan.js'
import { at, deep, distance, frame, mix, shallow, tiles, warning } from './panels.js'

// A small tile of crossing ripples. Sample the same tile at two speeds to
// break the repeat without updating vertices or uploading frames on mobile.
const time = { value: 0 }
let finish
function waterFinish() {
  const bytes = new Uint8Array(128 * 128 * 4)
  for (let i = 0; i < 128 * 128; i++) {
    const x = ((i % 128) * Math.PI) / 64,
      z = ((i >> 7) * Math.PI) / 64
    const a = Math.sin(5 * x + 3 * z + 2 * Math.sin(x + 6 * z))
    const b = Math.cos(4 * z - 2 * x + 3 * Math.sin(4 * x + z))
    const wave = a + b + 0.5 * Math.cos(9 * z - 7 * x + 2 * a)
    bytes[4 * i] = 125 + 48 * wave
    bytes[4 * i + 1] = 255 * Math.exp(-12 * wave * wave)
    bytes[4 * i + 3] = 255
  }
  const map = new DataTexture(bytes, 128, 128)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  const m = new MeshBasicMaterial({ map })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.poolTime = time
    shader.fragmentShader =
      'uniform float poolTime;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec2 drift=vec2(.013,-.019)*poolTime;
      vec2 a=texture2D(map,vMapUv+drift).rg;
      vec2 b=texture2D(map,1.68*vMapUv.yx-drift+.035*a.r).rg;
      float crest=a.r*.65+b.r*.35;
      vec3 aqua=mix(vec3(.005,.29,.44),vec3(.07,.84,.93),crest);
      diffuseColor.rgb=aqua+vec3(.33,.32,.27)*a.g*b.g+.42*smoothstep(.76,.99,crest);
    `,
      )
  }
  return m
}

function surface(root) {
  const geo = new BufferGeometry()
  const points = poolWater.map(([x, z]) => new Vector2(x, z))
  geo.setAttribute(
    'position',
    new Float32BufferAttribute(
      poolWater.flatMap((p) => at(p, 0.038)),
      3,
    ),
  )
  geo.setAttribute(
    'uv',
    new Float32BufferAttribute(
      points.flatMap(({ x, y }) => [(x - 938) * 0.27, (y - 774) * 0.42]),
      2,
    ),
  )
  geo.setIndex(ShapeUtils.triangulateShape(points, []).flatMap(([a, b, c]) => [a, c, b]))
  const water = new Mesh(geo, (finish ??= waterFinish()))
  water.userData.ground = true
  water.onBeforeRender = () => {
    time.value = (performance.now() / 1000) % 1000
  }
  root.add(water)
}

// Miter the coping at both returns, including the concave neck of the steps.
function offset(p, i) {
  const n = poolWater.length
  const a = frame(poolWater[(i + n - 1) % n], p),
    b = frame(p, poolWater[(i + 1) % n])
  const [x, z] = mix(a(0, -1), b(0, -1), 0.5)
  const [u, v] = mix(poolWater[(i + n - 1) % n], p, 0.5)
  const scale = 0.4 / ((x - u) ** 2 + (z - v) ** 2)
  return [p[0] + (x - u) * scale, p[1] + (z - v) * scale]
}

export function basin(root, s, d) {
  surface(root)
  const rim = poolWater.map(offset)
  for (let i = 0; i < poolWater.length; i++) {
    const k = (i + 1) % poolWater.length
    const a = poolWater[i],
      b = poolWater[k]
    s.wall(0x102d52, a, b, 0.031, 0.112, tiles)
    s.wall(0xf1e9d5, a, b, 0.112, 0.137)
    s.face(0xf2e7d3, at(a, 0.137), at(b, 0.137), at(rim[k], 0.137), at(rim[i], 0.137))
    s.wall(0xc3b59f, rim[i], rim[k], 0.059, 0.137)
  }
  for (const [i, mark] of [
    [3, deep],
    [8, warning],
    [12, shallow],
    [18, warning],
    [19, shallow],
    [21, deep],
  ]) {
    const a = poolWater[i],
      b = poolWater[(i + 1) % poolWater.length]
    const f = frame(a, b),
      m = distance(a, b) * 0.5
    d.face(
      0xfffcf5,
      at(f(m - 0.41, -0.29), 0.14),
      at(f(m + 0.41, -0.29), 0.14),
      at(f(m + 0.41, -0.1), 0.14),
      at(f(m - 0.41, -0.1), 0.14),
      mark,
    )
  }

  // Pale submerged risers, rising southeast to the deck.
  const steps = frame(poolWater[18], poolWater[19])
  const length = distance(poolWater[18], poolWater[19])
  for (let i = 0; i < 5; i++) {
    const z = i * 0.31
    s.flat(
      [0xb7e5e6, 0x9bdbde, 0x79cdd8, 0x5fc3d2, 0x47b6c7][i],
      [steps(0.02, z), steps(length - 0.02, z), steps(length - 0.02, z + 0.27), steps(0.02, z + 0.27)],
      0.044,
    )
  }
  // The pairs at the deep end and the longer centre rail at the steps are
  // separate from the shoreline. Only their projecting feet impede movement.
  function rail(f, x, long) {
    const top = long ? 0.94 : 0.82,
      end = long ? 1.46 : 0.19
    const profile = [
      [-0.52, 0.07],
      [-0.52, top - 0.11],
      [-0.44, top],
      [-0.32, top],
      [end - 0.09, top - (long ? 0.74 : 0.25)],
      [end, top - (long ? 0.86 : 0.35)],
      [end, 0.04],
    ]
    for (let j = 1; j < profile.length; j++) {
      const [a, y] = profile[j - 1],
        [b, h] = profile[j]
      const w = 0.025
      for (const sign of [-1, 1]) {
        d.face(
          sign < 0 ? 0x627478 : 0xdadbd1,
          at(f(x + sign * w, a), y),
          at(f(x + sign * w, b), h),
          at(f(x, b + w), h + w),
          at(f(x, a + w), y + w),
        )
      }
    }
    d.barrier(f(x, -0.52), f(x, -0.1), 0.1, top)
  }
  rail(steps, length * 0.5, true)
  for (const i of [8, 21]) {
    const a = poolWater[i],
      b = poolWater[(i + 1) % poolWater.length]
    const f = frame(a, b),
      m = distance(a, b) * (i === 8 ? 0.48 : 0.54)
    for (const dx of [-0.28, 0.28]) rail(f, m + dx, false)
    d.wall(0x98acaa, f(m - 0.28, 0.18), f(m + 0.28, 0.18), 0.19, 0.24)
  }
}
