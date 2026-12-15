import { MeshLambertMaterial } from 'three'
import { surfaces } from './surfaces.js'

const east = 507.36,
  south = 333.25,
  bearing = 0.0053
const halfWidth = 2.59,
  halfLength = 3.81,
  ridge = halfLength - halfWidth
const eave = 2.72,
  peak = 3.54,
  lip = eave - 0.14
const navy = 0x25435b

// Model the folded metal as four planes. Fade the finer seams before
// they reach pixel spacing, keeping the rolled hips visible from above.
function finishMaterial() {
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    const varying = 'varying vec3 localPoint;\n'
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocalPoint = position;',
      )
    shader.fragmentShader =
      varying +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 p = abs(localPoint.xz);
      vec2 span = vec2(${halfWidth},${halfLength}) - p;
      float edge = min(span.x,span.y);
      float y = localPoint.y;
      float across = span.x < span.y ? p.y : p.x;
      float pixel = max(.001, fwidth(across));
      vec2 footprint = fwidth(localPoint.xz);
      if (y >= ${lip} + edge * ${(peak - eave) / halfWidth} - .001) {
        float seam = abs(fract(across / .305 + .5) - .5) * .305;
        float fine = 1. - smoothstep(.025,.12,pixel);
        float rib = (1. - smoothstep(.004,.012+pixel,seam)) * fine;
        float gloss = (1. - smoothstep(.002,.009+pixel,abs(seam-.016))) * fine;
        float hip = min(abs(span.x-span.y),max(p.x,p.y-${ridge}));
        float cap = 1. - smoothstep(.035,.055+pixel,hip);
        float top = step(${eave - 0.07} + edge * ${(peak - eave) / halfWidth},y);
        diffuseColor.rgb *= 1. - .36*rib + .16*gloss + mix(-.59,.17,top)*cap;
        if(edge < .002) diffuseColor.rgb *= y>2.685 ? 1.75 : .85;
      } else if (y < .016) {
        vec2 joint = abs(fract(p / vec2(2.59,1.905) + .5)-.5) * vec2(2.59,1.905);
        vec2 cuts = (1.-smoothstep(vec2(.003),.009+footprint,joint)) *
                    (1.-smoothstep(.018,.085,footprint));
        float foot = length(p - vec2(2.13,3.35));
        float table = length(max(abs(p-vec2(0.,1.7))-vec2(.74,.76),vec2(0.)));
        diffuseColor.rgb *= (1.-.34*max(cuts.x,cuts.y)) *
                            mix(.5,1.,smoothstep(.11,.36,foot)) *
                            mix(.8,1.,smoothstep(.0,.42,table));
      } else if (p.x > 1.9) {
        diffuseColor.rgb *= (y<.14 || y>2.46) ? .72 : 1.;
      } else if (y > .415 && y < .79) {
        float joint = abs(fract((p.y-1.70) / .156)-.5)*.156;
        diffuseColor.rgb *= 1.-.42*(1.-smoothstep(.002,.006+footprint.y,joint)) *
                            (1.-smoothstep(.012,.06,footprint.y));
      }`,
      )
  }
  return material
}

export function gazeboTen(root) {
  const { panel, block, finish } = surfaces()
  const barriers = []
  const c = Math.cos(bearing),
    s = Math.sin(bearing)
  function barrier(x, z, width, low, top, angle = 0) {
    barriers.push([east + c * x - s * z, south + s * x + c * z, width, angle - bearing, low, top])
  }
  // WalkingMap expands each strip by the player's shoulder or the camera
  // radius. Include both outer faces and fill any gap between them.
  function solid(tint, x, y, z, w, h, d) {
    block(tint, x, y, z, w, h, d)
    const depth = d - 0.072,
      steps = Math.ceil(depth / 0.45)
    for (let k = 0; k <= steps; k++) barrier(x, z + depth * (k / steps - 0.5), w, y - h / 2, y + h / 2)
  }

  const corners = [
    [-halfWidth, eave, -halfLength],
    [-halfWidth, eave, halfLength],
    [halfWidth, eave, halfLength],
    [halfWidth, eave, -halfLength],
  ]
  const under = ([x, , z]) => [x, lip, z]
  const high = ([, , z]) => [0, peak, Math.sign(z) * ridge]
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4]
    const slope = [a, b, high(b)]
    if (i % 2 === 0) slope.push(high(a))
    panel(0x8ea9b9, slope)
    panel(0xc2cdd0, slope.map(([x, y, z]) => [x, y - 0.14, z]).reverse())
    panel(navy, [a, under(a), under(b), b])
  }
  for (let i = -10; i <= 10; i++) {
    const z = i * 0.36
    const top = peak - ((peak - eave) * Math.max(0, Math.abs(z) - ridge)) / halfWidth
    barrier(0, z, 2 * halfWidth, lip, top)
  }

  block(0xc6bfb1, 0, -0.035, 0, 2 * halfWidth, 0.1, 2 * halfLength)
  for (const sign of [-1, 1]) {
    const x = sign * 2.13
    for (const z of [-3.35, 3.35]) solid(navy, x, 1.38, z, 0.19, 2.76, 0.19)
    solid(navy, 0, 2.62, sign * 3.35, 4.08, 0.22, 0.16)
    block(navy, x, 2.62, 0, 0.16, 0.22, 6.88)
    for (const edge of [-0.044, 0.044]) barrier(x + edge, 0, 6.88, 2.51, 2.73, Math.PI / 2)
  }

  // Crosswise tables leave two continuous side aisles and a clear
  // east-west passage between the backless seats.
  for (const z of [-1.7, 1.7]) {
    solid(0x547383, 0, 0.745, z, 1.8, 0.085, 0.76)
    for (const sign of [-1, 1]) {
      solid(0x44647b, 0, 0.455, z + sign * 0.78, 1.8, 0.075, 0.31)
      block(navy, sign * 0.62, 0.36, z, 0.105, 0.69, 0.14)
      block(navy, sign * 0.62, 0.38, z, 0.1, 0.085, 1.47)
    }
  }
  const shelter = finish(finishMaterial(), halfWidth, halfLength, lip, peak)
  shelter.position.set(east, 0, south)
  shelter.rotation.y = -bearing
  shelter.userData.barriers = barriers
  root.add(shelter)
}
