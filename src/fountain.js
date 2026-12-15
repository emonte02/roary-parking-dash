import * as T from 'three'
import { group, mesh, combine } from './art.js'
import { sky, courtStone } from './materials.js'
import { fountain } from './court-site.js'

// Droplets follow ballistic arcs on the GPU. One point batch, no per-frame
// geometry uploads, and a fixed clock when rendering the offline survey.
function spray(time) {
  const position = [],
    phase = []
  for (let i = 0; i < 5200; i++) {
    const n = i % 16,
      a = (n * Math.PI) / 8 + Math.sin(i * 3.1) * 0.019
    const reach = (i % 3 ? 3.64 : 1.5) + 0.25 * Math.cos(i * 3.49)
    const height = (i % 3 ? 3.36 : 3.85) + 0.21 * Math.sin(i * 1.36)
    position.push(Math.cos(a) * reach, height, Math.sin(a) * reach)
    phase.push((i * 0.618034) % 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geo.setAttribute('phase', new T.Float32BufferAttribute(phase, 1))
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 5)
  const material = new T.PointsMaterial({
    color: 0xf4ffff,
    transparent: true,
    opacity: 0.52,
    size: 0.194,
    depthWrite: false,
  })
  material.onBeforeCompile = (s) => {
    s.uniforms.seconds = time
    s.vertexShader =
      'uniform float seconds; attribute float phase;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      float t = fract(phase + seconds * sqrt(1.226 / position.y));
      vec3 transformed = vec3(position.x * t, position.y * 4.0*t*(1.0-t), position.z * t);
    `,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `
      float r = length(gl_PointCoord - 0.5);
      diffuseColor.a *= 1.0-smoothstep(0.05,0.5,r);
    `,
    )
  }
  return new T.Points(geo, material)
}

export function buildFountain(root) {
  const { x, z, radius } = fountain
  const base = group(root, x, 0, z)
  function layer(r, y, h, color) {
    mesh(base, new T.CylinderGeometry(r, r, h, 64), color, 0, y + h / 2, 0)
  }
  // Coral paving, concentric joints, a broad pale bench and a recessed basin.
  layer(12.44, -0.06, 0.078, 0xd4b3a6)
  layer(11.65, 0.018, 0.003, 0x967a71)
  layer(11.57, 0.021, 0.003, 0xdcb8a6)
  layer(radius - 0.08, 0.024, 0.22, 0xa26f62)
  layer(radius, 0.244, 0.11, 0xfbf6e9)
  function rim(profile, color) {
    const points = profile.map(([r, y]) => new T.Vector2(r, y))
    mesh(base, new T.LatheGeometry(points, 64), color, 0, 0, 0)
  }
  rim(
    [
      [5.65, 0.354],
      [5.65, 0.564],
    ],
    0x9d7e74,
  )
  rim(
    [
      [5.69, 0.564],
      [5.69, 0.67],
      [5.66, 0.695],
      [5.3, 0.695],
      [5.27, 0.665],
      [5.27, 0.564],
    ],
    0xf6f3e9,
  )
  rim(
    [
      [5.27, 0.564],
      [5.27, 0.36],
    ],
    0x518385,
  )
  combine(base, courtStone)

  const time = { value: 0 }
  const water = new T.MeshPhongMaterial({
    color: 0x72c8c7,
    envMap: sky,
    reflectivity: 0.24,
    combine: T.MixOperation,
    shininess: 55,
  })
  water.onBeforeCompile = (s) => {
    s.uniforms.seconds = time
    s.vertexShader =
      'varying vec2 basin;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      basin=position.xy;
    `,
      )
    s.fragmentShader =
      'varying vec2 basin; uniform float seconds;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      float d=length(basin);
      float a=sin(basin.x*8.0+seconds*1.9)+sin(basin.y*11.0+seconds*2.0);
      float wave=sin(d*19.0-6.0*seconds+a*1.5);
      float foam=1.0-smoothstep(.0,.64, min(abs(d-1.5),abs(d-3.64)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,1.,1.),(.1+.24*foam)*(.78+.36*wave+.2*a));
      diffuseColor.rgb*=1.0-.27*smoothstep(4.92,5.32,d);
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      normal=normalize(normal+vec3(wave*.055,a*.055,0.0));
    `,
        )
  }
  const surface = mesh(root, new T.CircleGeometry(5.27, 64), water, x, 0.526, z)
  surface.rotation.x = -Math.PI / 2
  const jets = spray(time)
  jets.position.set(x, 0.53, z)
  root.add(jets)
  return (camera, t) => {
    time.value = t
    jets.visible = (camera.x - x) ** 2 + (camera.z - z) ** 2 < 110 ** 2
  }
}
