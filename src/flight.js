import * as T from 'three'
import { extent } from './streets.js'

const { clamp, damp, lerp, smoothstep } = T.MathUtils
const [width, depth] = extent
const fov = 62

// Sample the rendered roofs once, on first flight. A metre per pixel keeps
// courtyards open without maintaining a second set of building footprints.
export function flightFloor(scene, renderer, walk) {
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
    // A neighbouring roof can be less than a metre from a clear alley.
    // Test the column directly above Roary and his actual shoulder clearance
    // before applying the wider safety margin used over roofs.
    if (heights[row * w + col] <= 1 && walk.floor(x, z) !== null) return 0
    let top = 0
    for (let i = -1; i <= 1; i++) {
      const k = (row + i) * w + col
      top = Math.max(top, heights[k - 1], heights[k], heights[k + 1])
    }
    return top / 2 + 1.6
  }
}

export function takeoff() {
  // Look north across the mall towards Green Library.
  return { x: 1152, y: 68, z: 624, angle: Math.PI - 0.16, grounded: false }
}

export function campusView(aspect) {
  // Leave the north and south edges clear of the flight controls.
  const span = Math.max(width / (aspect * 0.92), depth / 0.75)
  const y = span / (2 * Math.tan(T.MathUtils.degToRad(fov / 2)))
  return { x: width / 2, z: depth / 2, y, angle: Math.PI }
}

export function flyTo(p, { x, z, view, name }, floor, walk) {
  if (p.grounded) {
    const landing = walk.landing(x, z, null, name, view)
    if (landing) {
      Object.assign(p, landing)
      return
    }
  }
  // The numbered stops have a drive aisle and a separate landmark.
  // Fly to the landmark itself, keeping the current height where possible.
  p.x = clamp(view?.[3] ?? x, 0, width)
  p.z = clamp(view?.[5] ?? z, 0, depth)
  p.y = Math.max(p.y, floor(p.x, p.z))
  p.grounded = p.y === 0
}

export function groundBlend(p) {
  return p.grounded ? 1 : 1 - smoothstep(p.y, 0, 8)
}

export function fly(p, dt, forward, steer, climb, floor, walk) {
  const low = groundBlend(p)
  p.angle -= steer * lerp(1.85, 2.45, low) * dt
  if (climb > 0 || (climb < 0 && !p.grounded)) {
    const base = floor(p.x, p.z)
    if (!p.grounded || base <= p.y) {
      p.y = clamp(p.y + dt * climb * lerp(9 + p.y * 0.85, 4, low), base, 6000)
      p.grounded = p.y === 0
    }
  }
  if (!forward) return
  const distance = dt * forward * clamp(12 + p.y * 0.55, 90, 280)
  if (p.grounded) {
    // Keep the same 7.5 cm clearance checks through doors and on steps,
    // even when flying several times farther in a single frame.
    const steps = Math.ceil(Math.abs(distance) / 0.075)
    for (let i = 0; i < steps; i++) walk.move(p, null, distance / steps)
    return
  }
  // A frame can span several roof cells. Check along the path so Roary
  // slides along narrow walls even just after leaving the ground.
  const steps = Math.max(1, Math.ceil(Math.abs(distance) / 0.3))
  const dx = Math.sin(p.angle) * (distance / steps)
  const dz = Math.cos(p.angle) * (distance / steps)
  for (let i = 0; i < steps; i++) {
    const x = clamp(p.x + dx, 0, width)
    const z = clamp(p.z + dz, 0, depth)
    if (p.y >= floor(x, p.z)) p.x = x
    if (p.y >= floor(p.x, z)) p.z = z
  }
}

export function flightCamera(cam, s, dt, floor, walk) {
  const p = s.point
  const low = groundBlend(p)
  // Under cover the overhead camera would only see the roof.
  const view = s.view < 0.001 || (p.grounded && floor(p.x, p.z) > p.y) ? 0 : s.view
  const pitch = lerp(
    0.22 - low * 0.09 + 0.43 * smoothstep(p.y, 3, 95) + 0.8 * smoothstep(p.y, 95, 600),
    Math.PI / 2,
    view,
  )
  cam.rotation.set(-pitch, s.yaw + Math.PI, 0, 'YXZ')
  cam.position.copy(p)
  cam.fov = fov
  // Increase the near plane with altitude to keep stripes and roads from
  // flickering together. Scale the chase distance and mascot in proportion.
  const scale = Math.max(1, p.y / 150)
  const distance = lerp((cam.aspect < 0.8 ? 10.5 : 9) * scale, 5.7, low)
  cam.position.y += 1.3 * low
  cam.translateZ(lerp(distance, Math.max(0, 14 - p.y), view))
  cam.translateY(distance * (0.18 - 0.1 * low) * (1 - view))
  let clear = 1
  if (p.grounded && view === 0) {
    const back = Math.hypot(cam.position.x - p.x, cam.position.z - p.z)
    clear = walk.cameraDistance(p, s.yaw, back, cam.position.y - p.y) / back
  } else if (p.y < 128 && view < 1) {
    for (let i = 1; i <= 16; i++) {
      const t = i / 16
      const x = lerp(p.x, cam.position.x, t),
        z = lerp(p.z, cam.position.z, t)
      if (floor(x, z) > lerp(p.y + 1.3 * low, cam.position.y, t) + 1) {
        clear = (i - 1) / 16
        break
      }
    }
  }
  s.clear = Math.min(clear, damp(s.clear ?? clear, clear, 6, dt))
  cam.position.lerp(p, 1 - s.clear)
  cam.position.y += 1.3 * low * (1 - s.clear)
  const close = s.clear < lerp(0.7, cam.aspect < 0.8 ? 0.56 : 0.45, low)
  if (close && p.grounded && view === 0) {
    cam.position.set(p.x, p.y + 1.72, p.z)
    cam.rotation.x = -0.04
  }
  cam.near = Math.max(0.18, (p.y - 60) * 0.02)
  cam.far = 650 + p.y * 4
  cam.updateProjectionMatrix()
  return (view < 0.1 || p.y < 8) && !close ? scale : 0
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
