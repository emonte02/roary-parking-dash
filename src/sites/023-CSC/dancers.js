import * as T from 'three'

// The four dancers share wrists. Lay out each figure in a moving frame
// (tangent, height, distance from the pool centre), facing into the circle.
export function dancers() {
  const positions = [],
    edges = [],
    index = [],
    fine = []
  const vertex = (point, axis, side) => {
    positions.push(...point)
    edges.push(...axis, side)
    return positions.length / 3 - 1
  }
  function plate(a, b, c) {
    const n = new T.Triangle(a, b, c).getNormal(new T.Vector3())
    index.push(vertex(a, n, 0), vertex(b, n, 0), vertex(c, n, 0))
  }
  // Each round bar uses a pair of triangles. Expand perpendicular to
  // the eye in the shader so even the thin rods have a curved highlight.
  function bar(a, b, radius = 0.007, detail = false) {
    const axis = b.clone().sub(a).normalize()
    const start = a.clone().addScaledVector(axis, -radius * 0.65)
    const end = b.clone().addScaledVector(axis, radius * 0.65)
    const i = vertex(start, axis, -radius)
    vertex(start, axis, radius)
    vertex(end, axis, -radius)
    vertex(end, axis, radius)
    const triangles = detail ? fine : index
    triangles.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  }
  function hoop(points, radius) {
    points.forEach((a, j) => bar(a, points[(j + 1) % points.length], radius, true))
    return points
  }
  function ribs(a, b) {
    a.forEach((p, j) => bar(p, b[j], 0.007, j % 3 !== 0))
  }
  function around(n, fn) {
    return Array.from({ length: n }, (_, i) =>
      fn(Math.cos((i * 2 * Math.PI) / n), Math.sin((i * 2 * Math.PI) / n)),
    )
  }
  const angles = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2 + 0.205)
  function frame(a) {
    const c = Math.cos(a),
      s = Math.sin(a)
    return (t, y, r) => new T.Vector3(t * c + r * s, y, t * s - r * c)
  }
  const wrists = angles.map((a, i) => frame(a + Math.PI / 4)(0, [2.6, 2.37, 2.33, 2.63][i], 1.2))
  for (const [i, angle] of angles.entries()) {
    const at = frame(angle)
    const lean = [0.116, -0.06, -0.13, 0.035][i]
    const rise = [0, -0.025, -0.11, -0.065][i]
    // A narrow open waist between a bowed hip cage and the fan of
    // ribs across the back. Alternate the tilt of the shoulder yokes.
    const hip = hoop(
      around(12, (c, s) => at(0.205 * c, 1.54 + 0.04 * s - c * 0.028, 1.34 + 0.13 * s)),
      0.011,
    )
    const waist = hoop(
      around(12, (c, s) => at(0.1 * c + lean * 0.36, 1.79, 1.27 + 0.076 * s)),
      0.01,
    )
    const chest = hoop(
      around(12, (c, s) => at(0.223 * c + lean, 2.23 + rise + 0.045 * c, 1.25 + 0.132 * s)),
      0.009,
    )
    const shoulders = hoop(
      around(12, (c, s) => at(0.238 * c + lean, 2.34 + rise + 0.055 * c, 1.29 + 0.08 * s)),
      0.009,
    )
    ribs(waist, chest)
    ribs(chest, shoulders)
    // Closer-set vertical ribs at the back, a short folded plate in front.
    for (let j = 0; j < 6; j++)
      bar(waist[j].clone().lerp(waist[j + 1], 0.5), chest[j].clone().lerp(chest[j + 1], 0.5), 0.007, true)
    plate(shoulders[8], shoulders[10], chest[9])
    for (let j = 0; j < 12; j += 3) bar(waist[j], hip[j], 0.009)
    for (const side of [-1, 1]) {
      const corner = side > 0 ? 0 : 6
      const elbow = 2.18 + rise + 0.054 * side
      const hand = wrists[(i + (side > 0 ? 0 : 3)) % 4]
      const upper = hoop(
        around(6, (c, s) =>
          at(lean + side * 0.211, 2.246 + rise + 0.052 * side + 0.072 * c, 1.26 + 0.079 * s),
        ),
      )
      const joint = hoop(
        around(6, (c, s) => at(lean + side * (0.53 + 0.026 * c), elbow + 0.041 * c, 1.16 + 0.045 * s)),
      )
      ribs(upper, joint)
      joint.forEach((p, j) => bar(p, hand, 0.007, j % 3 !== 0))
      bar(shoulders[corner], joint[0], 0.01)
      // One foot is welded just inside the rim. The other knee comes
      // forward and the free leg sweeps back, clear of the spray ring.
      const planted = side > 0
      const knee = planted ? at(0.15, 1.02, 1.43) : at(-0.135, 1.085, 0.95)
      const foot = planted ? at(0.058, 0.362, 1.746) : at(-0.47, 0.681, 1.51)
      const thigh = hoop(
        around(8, (c, s) => at(side * 0.103 + 0.092 * c, 1.528 + 0.047 * s, 1.34 + 0.121 * s)),
        0.009,
      )
      const kneecap = hoop(
        around(8, (c, s) => knee.clone().add(at(0.056 * c, planted ? 0 : 0.034 * s, 0.054 * s))),
      )
      // Bow the upper leg out behind the hip before tapering to the knee.
      const haunch = around(8, (c, s) => at(side * 0.106 + 0.112 * c, 1.415, 1.31 + 0.161 * s))
      ribs(thigh, haunch)
      ribs(haunch, kneecap)
      kneecap.forEach((p, j) => bar(p, foot, 0.009, j % 3 !== 0))
      plate(thigh[1], thigh[3], kneecap[2])
      plate(thigh[1], kneecap[2], kneecap[1])
      plate(thigh[4], thigh[6], kneecap[5])
      bar(hip[corner], thigh[planted ? 0 : 4], 0.011)
    }
    const neck = at(lean + 0.025, 2.445 + rise, 1.265)
    for (const j of [0, 3, 6, 9]) bar(shoulders[j], neck, 0.009)
    const head = [
      at(lean - 0.095, 2.465 + rise, 1.36),
      at(lean + 0.111, 2.44 + rise, 1.34),
      at(lean + 0.023, 2.478 + rise, 1.14),
    ]
    const peak = at(lean + 0.08, 2.81 + rise, 1.397)
    const chin = at(lean + 0.031, 2.37 + rise, 1.217)
    for (const [j, p] of head.entries()) {
      const next = head[(j + 1) % 3]
      plate(p, next, peak)
      plate(p, chin, next)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('edge', new T.Float32BufferAttribute(edges, 4))
  geometry.setIndex(index.concat(fine))
  const metal = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `
      attribute vec4 edge;
      varying vec3 n, light, eye, local;
      varying float across;
      void main(){
        vec3 p = (modelViewMatrix * vec4(position,1.)).xyz;
        vec3 axis = normalMatrix * edge.xyz;
        eye = -p;
        local = position;
        light = mat3(viewMatrix) * normalize(vec3(-45.,57.,-36.));
        across = sign(edge.w);
        n = axis;
        if(edge.w != 0.){
          vec3 side = normalize(cross(axis,eye));
          p += side * across * max(abs(edge.w),min(.024,-p.z*.00065));
          n = cross(side,axis) + side * across;
        }
        gl_Position = projectionMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: `
      varying vec3 n, light, eye, local;
      varying float across;
      void main(){
        vec3 N = normalize(n), V = normalize(eye);
        float lambert = max(0.,dot(N * sign(dot(N,V)),light));
        float shine = pow(abs(dot(N,normalize(light+V))),18.);
        float edge = 1.-0.56*across*across;
        vec3 bronze = vec3(.121,.074,.057) * (.38 + lambert) * edge;
        vec3 grain = fract(floor(local*213.)*vec3(.131,.113,.109));
        grain += dot(grain,grain.yzx+17.32);
        float speck = fract((grain.x+grain.z)*grain.y);
        bronze += vec3(.65,.49,.36) * (shine + .16*pow(lambert,6.)+.34*pow(speck,11.));
        gl_FragColor = vec4(bronze,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const sculpture = new T.Mesh(geometry, metal)
  sculpture.name = 'CSC • dancers'
  sculpture.userData.ground = true
  return { sculpture, silhouette: index.length }
}
