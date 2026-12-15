import * as T from 'three'
import { extent } from './streets.js'

const { clamp, damp, lerp, smoothstep } = T.MathUtils
const [width, depth] = extent
const fov = 62

// Sample the rendered roofs once, on first flight. A metre per pixel keeps
// courtyards open without maintaining a second set of building footprints.
export function flightFloor(scene, renderer) {
  const w = Math.ceil(width),
    h = Math.ceil(depth)
  const camera = new T.OrthographicCamera(0, w, 0, -h, 1, 128.5)
  camera.position.y = camera.far
  camera.rotation.x = -Math.PI / 2
  const target = new T.WebGLRenderTarget(w, h)
  const depthMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide })
  const pixels = new Uint8Array(w * h * 4)
  const background = scene.background
  const shadows = renderer.shadowMap.enabled
  try {
    renderer.shadowMap.enabled = false
    scene.background = null
    scene.overrideMaterial = depthMaterial
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels)
  } finally {
    renderer.setRenderTarget(null)
    scene.overrideMaterial = null
    scene.background = background
    renderer.shadowMap.enabled = shadows
    depthMaterial.dispose()
    target.dispose()
  }
  // BasicDepthPacking gives 0.5 m per byte over the orthographic range.
  // WebGL starts at the bottom left. Campus Z increases towards the south.
  const heights = new Uint8Array(w * h)
  for (let i = 0; i < heights.length; i++) heights[i] = pixels[4 * i]
  return (x, z) => {
    const col = clamp(Math.floor(x), 1, w - 2)
    const row = clamp(h - 1 - Math.floor(z), 1, h - 2)
    let top = 0
    for (let i = -1; i <= 1; i++) {
      const k = (row + i) * w + col
      top = Math.max(top, heights[k - 1], heights[k], heights[k + 1])
    }
    return Math.max(3, top / 2 + 1.6)
  }
}

export function takeoff() {
  // Look north across the mall towards Green Library.
  return { x: 1152, y: 68, z: 624, angle: Math.PI - 0.16 }
}

export function campusView(aspect) {
  // Leave the north and south edges clear of the flight controls.
  const span = Math.max(width / (aspect * 0.92), depth / 0.75)
  const y = span / (2 * Math.tan(T.MathUtils.degToRad(fov / 2)))
  return { x: width / 2, z: depth / 2, y, angle: Math.PI }
}

export function flyTo(p, { x, z, view }, floor) {
  // The numbered stops have a drive aisle and a separate landmark.
  // Fly to the landmark itself, keeping the current height where possible.
  p.x = clamp(view?.[3] ?? x, 0, width)
  p.z = clamp(view?.[5] ?? z, 0, depth)
  p.y = Math.max(p.y, floor(p.x, p.z))
}

export function fly(p, dt, forward, steer, climb, floor) {
  p.angle -= steer * 1.85 * dt
  // Speed grows with altitude. A short press near the ground still moves
  // just a few centimetres, and releasing the controls holds an exact hover.
  const distance = dt * forward * Math.min(280, 12 + p.y * 0.55)
  const x = clamp(p.x + Math.sin(p.angle) * distance, 0, width)
  const z = clamp(p.z + Math.cos(p.angle) * distance, 0, depth)
  p.y = clamp(p.y + dt * climb * (9 + p.y * 0.85), floor(p.x, p.z), 6000)
  // Slide along walls instead of snapping to the top of a tall building.
  if (p.y >= floor(x, p.z)) p.x = x
  if (p.y >= floor(p.x, z)) p.z = z
}

export function flightCamera(cam, s, dt, floor) {
  const p = s.point
  const overhead = s.overhead
  const pitch = lerp(
    0.22 + 0.43 * smoothstep(p.y, 3, 95) + 0.8 * smoothstep(p.y, 95, 600),
    Math.PI / 2,
    s.view,
  )
  cam.rotation.set(-pitch, s.yaw + Math.PI, 0, 'YXZ')
  cam.position.copy(p)
  cam.fov = fov
  // Increase the near plane with altitude to keep stripes and roads from
  // flickering together. Scale the chase distance and mascot in proportion.
  const scale = Math.max(1, p.y / 150)
  const distance = (cam.aspect < 0.8 ? 10.5 : 9) * scale
  cam.translateZ(distance * (1 - s.view))
  cam.translateY(distance * 0.18 * (1 - s.view))
  let clear = 1
  if (p.y < 128 && s.view < 1) {
    for (let i = 1; i <= 16; i++) {
      const t = i / 16
      const x = lerp(p.x, cam.position.x, t),
        z = lerp(p.z, cam.position.z, t)
      if (floor(x, z) > lerp(p.y, cam.position.y, t) + 1) {
        clear = (i - 1) / 16
        break
      }
    }
  }
  s.clear = Math.min(clear, damp(s.clear ?? clear, clear, 6, dt))
  cam.position.lerp(p, 1 - s.clear)
  cam.near = Math.max(0.18, (p.y - 60) * 0.02)
  cam.far = 650 + p.y * 4
  cam.updateProjectionMatrix()
  return !overhead && s.view < 0.1 && s.clear > 0.7 ? scale : 0
}

// Fade the blank margins of the finite game world into the sky. The same
// camera can look almost horizontally or straight down from kilometres up.
export function flightHaze(scene) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { halfSize: { value: new T.Vector2(width / 2, depth / 2) } },
    vertexShader: `
      varying vec2 offset;
      void main() {
        offset = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 offset;
      uniform vec2 halfSize;
      void main() {
        float d = length(max(abs(offset) - halfSize, 0.));
        vec3 sky = mix(vec3(.59,.8,.87), vec3(.23,.6,.91), smoothstep(0., 2400., d));
        gl_FragColor = vec4(sky, smoothstep(0., 270., d));
        #include <colorspace_fragment>
      }`,
  })
  const haze = new T.Mesh(new T.PlaneGeometry(50000, 50000), material)
  haze.userData.ground = true
  haze.position.set(width / 2, 0, depth / 2)
  haze.rotation.x = -Math.PI / 2
  scene.add(haze)
  return haze
}
