import * as T from 'three'

// A short overlap around the equirectangular wrap keeps a hard vertical
// edge out of the western sky and lake reflections. Bake once at load.
export const sky = new T.TextureLoader().load('./sky.webp', (texture) => {
  const image = texture.image
  const overlap = Math.round(image.width * 0.065)
  const canvas = document.createElement('canvas')
  canvas.width = image.width - overlap
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, -overlap, 0)
  const fade = ctx.createLinearGradient(canvas.width - overlap, 0, canvas.width, 0)
  fade.addColorStop(0, '#000')
  fade.addColorStop(1, '#0000')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.globalCompositeOperation = 'destination-over'
  ctx.drawImage(image, canvas.width - overlap, 0)
  texture.image = canvas
})
sky.mapping = T.EquirectangularReflectionMapping
sky.colorSpace = T.SRGBColorSpace

// Draw the aluminum frames and interior shades in metres on the glass itself.
// Each window band shares one material and one instanced box per campus tile.
export const glazing = new T.MeshPhongMaterial({
  color: 0x183744,
  envMap: sky,
  reflectivity: 0.16,
  combine: T.MixOperation,
  specular: 0x52616a,
  shininess: 48,
})
glazing.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 vFacade;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        mat4 facade = modelMatrix * instanceMatrix;
      #else
        mat4 facade = modelMatrix;
      #endif
      float span = max(1., round(length(facade[0].xyz) / 1.62));
      vFacade = vec3(uv.x * span, uv.y, dot(floor(facade[3].xyz), vec3(.319,.61,.13)));
    `,
    )
  shader.fragmentShader =
    'varying vec3 vFacade;\n' +
    shader.fragmentShader.replace(
      '#include <envmap_fragment>',
      `
      #include <envmap_fragment>
      float cell = fract(sin(floor(vFacade.x)+vFacade.z)*423.89);
      float shade = smoothstep(.68, .72, vFacade.y + cell*.38) * step(.6,cell);
      vec2 frame = abs(fract(vFacade.xy)-.5);
      vec2 aa = max(fwidth(vFacade.xy),vec2(.002));
      vec2 trim = smoothstep(vec2(.485,.476)-aa,vec2(.485,.476)+aa,frame);
      outgoingLight *= (.42 + .45*cell) * (1.-.64*smoothstep(.76,1.,vFacade.y));
      outgoingLight += vec3(.065,.065,.052) * shade;
      outgoingLight = mix(outgoingLight,vec3(.1,.135,.145),max(trim.x,trim.y)*.84);
    `,
    )
}

// World-space panel joints continue round corners and across instanced pieces.
// Bake fine variations in the cement once, leaving the shader one texture lookup.
const textureSize = 128
const pixels = new Uint8Array(textureSize ** 2)
let seed = 17
for (let i = 0; i < pixels.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0
  pixels[i] = seed >>> 24
}
const grain = new T.DataTexture(pixels, textureSize, textureSize, T.RedFormat)
grain.wrapS = grain.wrapT = T.RepeatWrapping
grain.generateMipmaps = true
grain.minFilter = T.LinearMipMapLinearFilter
grain.magFilter = T.LinearFilter
grain.needsUpdate = true

export function masonry(vertexColors = false, frontFaces = false) {
  const mat = new T.MeshLambertMaterial({ vertexColors })
  if (frontFaces) mat.defines = { CAMERA_FACES: 1 }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.wallGrain = { value: grain }
    shader.vertexShader =
      'varying vec3 wallPosition;\n' +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
        #include <beginnormal_vertex>
        #ifdef CAMERA_FACES
          // Project the camera direction onto each of the box's local axes.
          mat4 frame = modelViewMatrix * instanceMatrix;
          vec3 viewVector = isOrthographic ? vec3(0.,0.,1.) : -frame[3].xyz;
          bool opposite = dot(mat3(frame)*normal, viewVector) < 0.;
          if (opposite) objectNormal = -objectNormal;
        #endif
      `,
        )
        .replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      #ifdef CAMERA_FACES
        // A half turn about a tangent preserves winding on the opposing face.
        if (opposite) {
          if (normal.y > 0.) transformed.yz *= -1.;
          else transformed.xz *= -1.;
        }
      #endif
      vec4 pointOnWall=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        pointOnWall=instanceMatrix*pointOnWall;
      #endif
      wallPosition=(modelMatrix*pointOnWall).xyz;
    `,
        )
    shader.fragmentShader =
      'varying vec3 wallPosition;\nuniform sampler2D wallGrain;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 wall=vec2(wallPosition.x+wallPosition.z,wallPosition.y);
      vec2 tile=wall/vec2(3.68,1.86);
      vec2 fw=max(fwidth(tile),vec2(.0001));
      vec2 joint=smoothstep(vec2(.498,.496)-fw,vec2(.498,.496)+fw,abs(fract(tile)-.5));
      float textureTone=texture2D(wallGrain,wall*.26).r;
      float seam=max(joint.x,joint.y)*(1.-smoothstep(.012,.08,max(fw.x,fw.y)));
      float contact=.64+.36*smoothstep(0.,1.65,wallPosition.y);
      diffuseColor.rgb*=contact*(.9+.2*textureTone)*(1.-.24*seam);
    `,
      )
  }
  return mat
}

// Rolled roofing visible over the low CASE wings. Extruded roof caps
// already have planar UVs in metres. Reuse the wall grain for wear.
export const membrane = new T.MeshLambertMaterial({ color: 0x978e86 })
membrane.onBeforeCompile = (shader) => {
  shader.uniforms.grain = { value: grain }
  shader.vertexShader =
    'varying vec2 roofUV;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n roofUV=uv;')
  shader.fragmentShader =
    'varying vec2 roofUV; uniform sampler2D grain;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      float broad = texture2D(grain, roofUV*.0023).r;
      float stain = texture2D(grain, roofUV*.012).r;
      float speckle = texture2D(grain, roofUV*.11).r;
      float join = 1. - smoothstep(.0, .045 + fwidth(roofUV.x), abs(fract(roofUV.x*.55) - .5));
      diffuseColor.rgb *= .47 + .54*broad + .29*stain + .25*speckle - .09*join;
    `,
    )
}

// Warm cast stone at the fountain and amphitheater. Reuse the same grain
// as the buildings, with expansion joints cut across the paving in plan.
export const courtStone = new T.MeshLambertMaterial({ vertexColors: true })
courtStone.onBeforeCompile = (shader) => {
  shader.uniforms.aggregate = { value: grain }
  shader.vertexShader =
    'varying vec3 sitePoint;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    sitePoint=(modelMatrix * vec4(position,1.)).xyz;
  `,
    )
  shader.fragmentShader =
    'varying vec3 sitePoint; uniform sampler2D aggregate;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
    #include <color_fragment>
    vec2 uvStone=sitePoint.xz + sitePoint.y;
    float stone=texture2D(aggregate,uvStone*.28).r;
    float mottle=texture2D(aggregate,uvStone*.016).r;
    vec2 joint=abs(fract(sitePoint.xz / 2.8)-.5);
    vec2 aa=max(fwidth(joint),vec2(.0001));
    vec2 cut=smoothstep(.495-aa,.495+aa,joint)*(1.-smoothstep(.012,.06,aa));
    float seam=max(cut.x,cut.y);
    diffuseColor.rgb*=(.83+.2*stone+.10*mottle)*(1.-.27*seam);
  `,
    )
}
