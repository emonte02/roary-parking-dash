import { MeshLambertMaterial } from 'three'
import { glazing } from '../../materials.js'

// The gallery has fine, nearly square granite courses. Project onto each
// local tangent so the diagonal and curved stretches keep their joint pitch.
export const granite = new MeshLambertMaterial({ vertexColors: true })
granite.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 course;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    course = vec3(dot(position.xz - vec2(1224.5,862.15), vec2(normal.z,-normal.x)),
                  position.y, abs(normal.y));
  `,
    )
  shader.fragmentShader =
    'varying vec3 course;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
    #include <color_fragment>
    vec2 tile = (course.xy - vec2(0.,3.88)) / vec2(.755,.92);
    vec2 aa = clamp(fwidth(tile),vec2(.001),vec2(.5));
    vec2 d = min(fract(tile), 1.-fract(tile));
    vec2 grout = (1.-smoothstep(vec2(.006)-aa,vec2(.006)+aa,d))*min(vec2(1.),.04/aa);
    float fleck = fract(sin(dot(floor(tile),vec2(73.3,41.7)))*735.9);
    float joint = max(grout.x,grout.y);
    float base = mix(.64,1.,smoothstep(.02,1.1,course.y));
    diffuseColor.rgb *= mix(base*(.977+.047*fleck-.32*joint),1.,course.z);
  `,
    )
}

// Let the same sky reflect in all four directions. The low glazing sits in
// shade behind the granite, while the tall curtain walls have a green tint.
export const glass = glazing.clone()
glass.color.setHex(0x193a32)
glass.reflectivity = 0.135
glass.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec2 opening;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      mat4 frame = modelMatrix * instanceMatrix;
    #else
      mat4 frame = modelMatrix;
    #endif
    opening = vec2(uv.x*round(length(frame[0].xyz)/1.53),uv.y);
  `,
    )
  shader.fragmentShader =
    'varying vec2 opening;\n' +
    shader.fragmentShader.replace(
      '#include <envmap_fragment>',
      `
    #include <envmap_fragment>
    float pane = fract(sin(floor(opening.x)*31.4)*431.8);
    float recess = 1.-.62*smoothstep(.72,1.,opening.y);
    outgoingLight *= vec3(.76,1.,.61)*(.54+.38*pane)*recess;
  `,
    )
}
