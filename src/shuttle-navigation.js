import * as T from 'three'

// A camera-facing shaft rooted in the drop-off circle. Only this mesh can
// project beyond the campus camera's far plane. Keep normal depth for
// nearby surfaces and show a softer trace through intervening buildings.
export function destinationBeam(root) {
  const plane = new T.PlaneGeometry(1, 3200).translate(0, 1600, 0)
  const time = { value: 0 }
  const shaft = new T.Group()
  root.add(shaft)
  for (const hidden of [true, false]) {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthFunc: hidden ? T.GreaterDepth : T.LessEqualDepth,
      uniforms: { time, strength: { value: hidden ? 0.45 : 1 } },
      vertexShader: `
        varying vec2 ray;
        void main(){
          ray = vec2(uv.x*2.0-1.0, position.y);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          gl_Position.z = min(gl_Position.z,gl_Position.w*0.999999);
        }
      `,
      fragmentShader: `
        varying vec2 ray;
        uniform float strength, time;
        void main(){
          float x = abs(ray.x);
          float base = exp(-ray.y*.22);
          float core = 1.0-smoothstep(.055,.14,x);
          float glow = exp(-4.7*x)*(1.0-smoothstep(.7,1.0,x));
          float streak = 1.0-smoothstep(.008,.03,abs(x-.29));
          float pulse = pow(.5+.5*cos(ray.y*.23-time*4.0),6.0)*exp(-ray.y*.04);
          float flare = exp(-ray.y*.015)*(1.0-smoothstep(0.0,.95,x));
          float alpha = .44*flare+.94*glow+.49*core+streak*(.14+.38*pulse)+base*(1.0-x)*.54;
          vec3 tint = mix(vec3(.005,.98,.36),vec3(.78,1.,.9),core*.86+base*.12);
          gl_FragColor = vec4(tint, min(.96,alpha)*strength);
          #include <colorspace_fragment>
        }
      `,
    })
    const rays = new T.Mesh(plane, material)
    rays.frustumCulled = false
    rays.renderOrder = hidden ? 4 : 5
    shaft.add(rays)
  }
  return (camera, t) => {
    const dx = camera.position.x - root.position.x,
      dz = camera.position.z - root.position.z
    shaft.rotation.y = Math.atan2(dx, dz)
    // Maintain a legible angular width even on a kilometre-long ride.
    shaft.scale.x = Math.max(7, Math.hypot(dx, dz) * 0.115)
    time.value = t
  }
}

// Three's chase camera looks down +Z at yaw zero, with +X to its left.
// Rotate the arrow on the road plane relative to the actual camera heading.
export function turnAngle(point, target, yaw) {
  const angle = Math.atan2(target.x - point.x, target.z - point.z) - yaw
  return Math.atan2(Math.sin(angle), Math.cos(angle))
}

function solid(points, depth, bevel) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  return new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
  }).rotateX(-Math.PI / 2)
}

export function directionArrow() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(17, 2, 0.1, 20)
  camera.position.set(0, 3.04, 5.72)
  camera.lookAt(0, 0.1, 0)
  const arrow = new T.Group()
  scene.add(arrow)
  const path = [
    [-0.31, -1.32],
    [0.31, -1.32],
    [0.31, 0.08],
    [0.79, -0.1],
    [0, 1.38],
    [-0.79, -0.1],
    [-0.31, 0.08],
  ]
  const paint = (color) => new T.MeshBasicMaterial({ color })
  const edge = new T.Mesh(solid(path, 0.12, 0.095), paint(0x042c36))
  edge.position.y = -0.06
  arrow.add(edge)
  const body = new T.Mesh(solid(path, 0.29, 0.055), [
    paint(0x88ff42),
    new T.MeshLambertMaterial({ color: 0x0be881, flatShading: true }),
  ])
  arrow.add(body)
  const sun = new T.DirectionalLight(0xffffff, 3)
  sun.position.set(-2, 4, 3)
  scene.add(sun, new T.HemisphereLight(0xe5ffff, 0x4f95ae, 1.3))
  const stripe = solid(
    [
      [-0.26, 0],
      [0, 0.12],
      [0.26, 0],
      [0.26, 0.12],
      [0, 0.24],
      [-0.26, 0.12],
    ],
    0.01,
    0.005,
  )
  for (const z of [0.81, 1.14]) {
    const mark = new T.Mesh(stripe, paint(0x007652))
    mark.position.set(0, 0.348, z)
    arrow.add(mark)
  }
  // Use a separate perspective pass so buildings never hide the arrow.
  // The empty layout slot follows the wrapping destination name on phones.
  const viewport = new T.Vector4()
  let bounds, previous, width, height
  return (renderer, slot, s) => {
    if (!s.target) {
      previous = null
      return
    }
    renderer.getViewport(viewport)
    if (previous !== s.target || width !== viewport.z || height !== viewport.w) {
      width = viewport.z
      height = viewport.w
      bounds = slot.getBoundingClientRect()
      previous = s.target
    }
    if (!bounds.width || !bounds.height) return
    arrow.rotation.y = turnAngle(s.point, s.target, s.yaw)
    const auto = renderer.autoClear
    renderer.autoClear = false
    renderer.setViewport(bounds.left, viewport.w - bounds.bottom, bounds.width, bounds.height)
    renderer.clearDepth()
    renderer.render(scene, camera)
    renderer.setViewport(viewport)
    renderer.autoClear = auto
  }
}
