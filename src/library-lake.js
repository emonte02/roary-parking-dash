import * as T from 'three'
import { group, box, mesh } from './art.js'
import { sky } from './materials.js'
import { water } from './court-site.js'
import { bench, lamp } from './grounds.js'
import { isMuseumLake, museumJet } from './arts-site.js'
import { isLibraryLake, jets } from './north-site.js'

// Independent plumes in one draw per lake. Phase encodes age within
// a complete ballistic flight. Short outer streams fall back more quickly.
function plumes(seconds, outlets) {
  const position = [],
    velocity = []
  for (const [x, z, peak] of outlets) {
    for (let i = 0; i < (peak > 5 ? 4900 : 2800); i++) {
      const a = i * 2.399963
      const u = ((i * 0.754877666) % 1) ** 1.65
      const h = (0.13 + 0.87 * (i % 4 === 0 ? 0.94 : u)) * peak * (0.95 + 0.1 * Math.sin(i * 18.028))
      const d = (0.34 + 2.22 * (i % 4 === 0 ? 0.025 : 1 - u)) * (0.85 + 0.23 * Math.sin(i * 0.7))
      position.push(x, 0.075, z)
      velocity.push(d * Math.cos(a), h, d * Math.sin(a), (i * 0.569840296) % 1)
    }
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geom.setAttribute('flight', new T.Float32BufferAttribute(velocity, 4))
  geom.computeBoundingSphere()
  geom.boundingSphere.radius += 9
  const mat = new T.PointsMaterial({
    color: 0xe6faff,
    size: 0.184,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.seconds = seconds
    s.vertexShader =
      'attribute vec4 flight; uniform float seconds;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      float t = fract(flight.w + seconds * sqrt(1.22625/flight.y));
      vec3 transformed = position + vec3(flight.x*t,4.0*t*(1.0-t)*flight.y,flight.z*t);
      transformed.xz += vec2(.26,.11) * t*t*flight.y*.5;
    `,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `
      diffuseColor.a *= 1.-smoothstep(.04,.49,length(gl_PointCoord-.5));
    `,
    )
  }
  return new T.Points(geom, mat)
}

// A narrow sloped bank joins the grass plane to the waterline. The inner
// vertices use the exact same ring as the lake, the minimap and walking.
function bank(root, shore) {
  const positions = [],
    colors = [],
    index = []
  const wet = new T.Color(0x524e36),
    edge = new T.Color(0x717c42),
    // The untextured rim meets the average lawn color after the grain darkens it.
    grass = new T.Color(0x6c8745)
  const n = shore.length
  for (const [i, [x, z]] of shore.entries()) {
    const [a, b] = shore[(i + n - 1) % n],
      [u, v] = shore[(i + 1) % n]
    const len = Math.hypot(v - b, u - a)
    const dx = (b - v) / len,
      dz = (u - a) / len
    for (const [dist, h, c] of [
      [0, 0.019, wet],
      [0.18, 0.084, edge],
      [0.51, 0.115, grass],
      [0.97, -0.059, grass],
    ]) {
      positions.push(x + dist * dx, h, z + dist * dz)
      colors.push(c.r, c.g, c.b)
    }
    for (let j = 0; j < 3; j++) {
      const p = i * 4 + j,
        q = ((i + 1) % n) * 4 + j
      index.push(p, q, p + 1, p + 1, q, q + 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const rim = mesh(root, geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, 0)
  rim.userData.ground = true
  rim.receiveShadow = true
}

function lakeSurface(root, seconds, shore, outlets) {
  bank(root, shore)
  const path = new T.Shape(shore.map(([x, z]) => new T.Vector2(x, -z)))
  const material = new T.MeshPhongMaterial({
    color: 0x355e51,
    envMap: sky,
    reflectivity: 0.205,
    combine: T.MixOperation,
    shininess: 75,
    specular: 0x4c625a,
  })
  material.onBeforeCompile = (s) => {
    s.uniforms.seconds = seconds
    // One shader program for both sites. The single outlet at the museum
    // fills all three slots so there is only one source of radial waves.
    s.uniforms.outlets = {
      value: Array.from({ length: 3 }, (_, i) => new T.Vector2(...(outlets[i] ?? outlets[0]))),
    }
    s.vertexShader =
      'varying vec2 lake;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      lake=position.xz;
    `,
      )
    s.fragmentShader =
      'varying vec2 lake; uniform float seconds; uniform vec2 outlets[3];\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      float r=min(distance(lake,outlets[0]),min(distance(lake,outlets[1]),distance(lake,outlets[2])));
      vec2 p=lake-outlets[1];
      float wind=sin(p.x*1.4+seconds*1.7)+sin(p.y*2.5-seconds*1.45);
      float grain=sin(p.x*4.7+p.y*3.9+wind+seconds*1.3);
      float a=sin(p.y*8.2+p.x*3.2+wind*2.4+grain*1.95+seconds*2.44);
      float b=sin(p.y*11.1-p.x*3.7+wind*1.8+grain*1.75-seconds*2.93);
      float crest=sin(r*9.5-5.6*seconds+wind*.55);
      float spray=(1.0-smoothstep(1.65,3.55,r))*(.41+.12*a+.15*b);
      float ripples=(1.0-smoothstep(2.,9.,r))*(.5+.5*crest);
      diffuseColor.rgb*=.9+.08*wind+.08*a*b;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.93,.98),clamp(spray+.13*ripples,0.,.83));
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      vec3 disturbance=vec3(.021*a,.0,.021*b+.014*wind+.035*ripples);
      normal=normalize(normal+mat3(viewMatrix)*disturbance);
    `,
        )
  }
  const surface = mesh(root, new T.ShapeGeometry(path).rotateX(-Math.PI / 2), material, 0, 0.02, 0)
  surface.receiveShadow = true
  surface.userData.ground = true
}

function wellnessWalk(root, plant) {
  // Low poured-concrete walls flank the entries off the OE / GL corner.
  for (const [x, w] of [
    [1221.5, 6.9],
    [1228.8, 2.68],
  ]) {
    box(root, 0xd6d2c7, x, 0.46, 427.32, w, 0.92, 0.38)
    box(root, 0xe6e3d5, x, 0.927, 427.32, w + 0.05, 0.07, 0.43)
    for (let i = 0; i < w - 0.41; i += 0.86) plant(2, x - w / 2 + 0.36 + i, 426.36, 0.94)
  }
  for (const [x, z] of [
    [1168.2, 351.1],
    [1159.4, 368.6],
    [1157, 388.2],
    [1164.8, 415],
    [1211, 429.3],
    [1232.4, 425.1],
    [1233.9, 400.7],
    [1231.6, 378],
    [1224.3, 354.5],
    [1188, 339.8],
    [1259.7, 471.5],
    [1265.6, 505.3],
    [1120, 504.1],
  ])
    lamp(root, x, z)
  for (const [x, z, yaw] of [
    [1149.7, 388, 1.56],
    [1151.9, 405.4, 1.88],
    [1136.3, 356.9, 1.9],
    [1247.5, 473, -1.31],
    [1291, 495, -1.83],
  ]) {
    const b = group(root, x, 0, z)
    b.rotation.y = yaw
    bench(b)
  }
  // Royal palms along the south walk, with a clear axis up to the stair.
  for (let i = 0; i < 8; i++) {
    const x = 1179.6 + 6.34 * i
    plant(0, x, i ? 429.1 : 427.6, 10.36 + 0.79 * Math.sin(i * 1.65))
  }
  for (const [x, z, h] of [
    [1166.7, 416, 8.8],
    [1161.7, 410.5, 9.26],
    [1157.3, 398, 8.56],
    [1157.4, 381, 8.94],
    [1162, 361.8, 9.4],
    [1174.1, 343.5, 8.6],
    [1229.7, 363.1, 9.66],
    [1232.2, 384, 8.78],
    [1233.4, 397, 9.52],
    [1128.8, 410.8, 8.7],
    [1137.6, 419, 9.47],
    [1144, 425, 9.45],
    [1152.5, 430.1, 10.45],
  ])
    plant(0, x, z, h)
  // Dense canopy to the west, open lawn east of the library.
  for (const [x, z, h] of [
    [1136.6, 342.4, 11],
    [1147.2, 344.35, 11.6],
    [1143.3, 360, 10],
    [1128.8, 370.4, 10],
    [1136, 398.1, 9.88],
    [1130.34, 417, 10.44],
    [1219.7, 333.3, 11.8],
    [1233, 344.4, 12.5],
    [1250, 465.9, 11.4],
    [1289, 484.3, 9.7],
    [1296.9, 461.2, 10.6],
    [1114.2, 493, 12.3],
    [1096.3, 522.9, 11.9],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [1136, 346],
    [1144.6, 356],
    [1131.5, 400],
    [1138.3, 415],
    [1232.3, 346.8],
    [1246.4, 461.4],
  ]) {
    for (let i = 0; i < 8; i++)
      plant(
        i % 4 ? 2 : 3,
        x + 1.32 * Math.cos(i * 1.86),
        z + 1.67 * Math.sin(i * 1.86),
        1.14 + 0.32 * Math.sin(i),
      )
  }
  for (const side of [-1, 1]) {
    for (const x of [1103, 1108.55, 1116.1, 1123.65, 1230.8, 1237.1, 1245.9, 1253.45]) {
      const z = 509.6 + side * 6.87
      plant(0, x, z, 11.4 + 0.55 * Math.sin(x))
    }
  }
}

function fountainLake(root, match, outlets) {
  const seconds = { value: 0 }
  const [shore] = water.find(match)
  lakeSurface(root, seconds, shore, outlets)
  const spray = plumes(seconds, outlets)
  root.add(spray)
  const [x, z] = outlets[Math.floor(outlets.length / 2)]
  return (camera, time) => {
    seconds.value = time
    spray.visible = (camera.x - x) ** 2 + (camera.z - z) ** 2 < 176 ** 2
  }
}

export function libraryLake(root, plant) {
  const update = fountainLake(root, isLibraryLake, jets)
  wellnessWalk(root, plant)
  return update
}

export function museumLake(root) {
  return fountainLake(root, isMuseumLake, [museumJet])
}
