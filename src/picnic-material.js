import { MeshLambertMaterial } from 'three'

// Model the folded metal as four planes. Fade the finer seams before
// they reach pixel spacing, keeping the rolled hips visible from above.
export function picnicMaterial(halfWidth, halfLength, eave, peak, lip, ridge) {
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => {
    const varying = 'varying vec3 localPoint;\n'
    shader.vertexShader =
      'attribute vec3 shelterPoint;\n' +
      varying +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocalPoint = shelterPoint;',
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
