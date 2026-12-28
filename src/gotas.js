// Gotas no vidro: uma camada transparente por cima da página. Cada gota é uma
// pequena lente que mostra a cena da água invertida, como numa janela molhada.

const VERT = `
attribute vec4 a; // x, y, raio, alongamento
attribute vec3 b; // semente, tipo (0 gota, 1 bolha), opacidade
uniform vec2 uView; uniform float uDpr;
varying vec4 vA; varying vec3 vB; varying float vSpan;
void main(){
  vA = a; vB = b;
  vSpan = 1.25 * (1. + a.w);
  gl_Position = vec4(a.x / uView.x * 2. - 1., 1. - a.y / uView.y * 2., 0., 1.);
  gl_PointSize = 2. * a.z * vSpan * uDpr;
}`

const FRAG = `
precision highp float;
uniform sampler2D uScene; uniform vec2 uView; uniform vec2 uLight[3];
varying vec4 vA; varying vec3 vB; varying float vSpan;
void main(){
  vec2 q = (gl_PointCoord * 2. - 1.) * vSpan;
  vec2 at = vA.xy + q * vA.z;
  float light = 0.;
  for (int i = 0; i < 3; i++) light = max(light, step(uLight[i].x, at.y) * step(at.y, uLight[i].y));
  if (vB.y > .5){ // bolha
    if (light > .5) discard;
    float d = length(q);
    float ring = smoothstep(1., .93, d) * smoothstep(.62, 1., d);
    float glint = smoothstep(.30, .0, length(q - vec2(-.38, -.42)));
    float al = (ring * .75 + glint * .95 + smoothstep(1., .9, d) * .06) * vB.z;
    gl_FragColor = vec4(vec3(.82, 1., .98) * al, al);
    return;
  }
  // corpo da gota: cheia embaixo, afinando em cima quando escorre
  float up = clamp(-q.y / (1. + vA.w), 0., 1.);
  q.x /= mix(1., .56, up * min(vA.w * 1.4, 1.));
  q.y /= 1. + vA.w;
  float an = atan(q.y, q.x);
  float d = length(q) * (1. + .055 * sin(an * 2. + vB.x) + .035 * sin(an * 3. + vB.x * 2.3));
  float aa = 1.6 / vA.z;
  float body = smoothstep(1., 1. - aa, d);

  // a lente inverte a cena
  vec2 uv = vec2(vA.x / uView.x, 1. - vA.y / uView.y) + vec2(-q.x, q.y) * vec2(.16, .24) * (.6 + d * d);
  vec3 c = texture2D(uScene, clamp(uv, .01, .99)).rgb;
  c = c * 1.12 + .02;
  c *= mix(1., .38, smoothstep(.62, 1., d));              // borda escura
  c += vec3(.20, .30, .30) * smoothstep(.35, .95, d) * smoothstep(.0, .9, q.y); // luz que junta embaixo
  float spec = smoothstep(.26, .06, length((q - vec2(-.34, -.46)) * vec2(1., 1.5)));
  float al = mix(.26, .94, smoothstep(.30, .95, d));

  // sobre as seções claras a gota é quase transparente
  vec3 cl = mix(vec3(.92, .98, .98), vec3(.12, .32, .37), smoothstep(.55, 1., d) * (1. - .55 * smoothstep(-.2, .9, q.y)));
  float all = mix(.10, .50, smoothstep(.45, 1., d));
  c = mix(c, cl, light); al = mix(al, all, light);

  c = mix(c, vec3(1.), spec); al = max(al, spec * .95);
  al *= body * vB.z;
  // sombra fina logo abaixo
  float sh = smoothstep(1.22, .9, length(q - vec2(.0, .10))) * .20 * vB.z * (1. - body);
  gl_FragColor = vec4(c * al, al + sh);
}`

const MAX = innerWidth < 700 ? 90 : 160
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))

export function createDrops(canvas, scene) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const prog = gl.createProgram()
  for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(t)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null }
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const U = Object.fromEntries(['uView', 'uDpr', 'uLight'].map((n) => [n, gl.getUniformLocation(prog, n)]))
  const data = new Float32Array(MAX * 7)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
  const A = gl.getAttribLocation(prog, 'a')
  const B = gl.getAttribLocation(prog, 'b')
  gl.enableVertexAttribArray(A)
  gl.enableVertexAttribArray(B)
  gl.vertexAttribPointer(A, 4, gl.FLOAT, false, 28, 0)
  gl.vertexAttribPointer(B, 3, gl.FLOAT, false, 28, 16)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  let W, H, dpr
  const resize = () => {
    W = canvas.clientWidth
    H = canvas.clientHeight
    dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  resize()

  let drops = []
  let budget = 0
  let clean = true
  const add = (o) => { if (drops.length < MAX) drops.push({ grow: 0, st: 0, v: 0, age: 0, seed: rnd(20), kind: 0, next: rnd(16, 44), ...o }) }
  const fall = () => {
    const r = 2.2 + Math.pow(Math.random(), 2.6) * 13
    add({ x: rnd(W), y: rnd(-0.02, 0.86) * H, r, life: rnd(7, 13), wait: r > 7 ? rnd(0.1, 1.3) : Infinity })
  }

  return {
    resize,
    // ao cruzar a linha d'água: respingo grande e bolhas subindo
    splash(down) {
      for (let i = 0; i < 22; i++) fall()
      if (down) for (let i = 0; i < 46; i++) add({ kind: 1, x: rnd(W), y: H + rnd(H * 0.7), r: 2 + Math.pow(Math.random(), 2) * 13, v: rnd(260, 620), life: 6 })
    },
    clear() {
      drops = []
      gl.clear(gl.COLOR_BUFFER_BIT)
    },
    step(dt, scrolled, drizzle, lights) {
      // rolar a página é o que faz pingar
      budget = Math.min(budget + Math.abs(scrolled) / 70 + drizzle * dt, 9)
      while (budget >= 1) { budget--; fall() }

      for (const d of drops) {
        d.age += dt
        d.grow = Math.min(1, d.grow + dt * 9)
        if (d.kind) {
          d.y -= d.v * dt
          d.x += Math.sin(d.age * 7 + d.seed) * 26 * dt
          continue
        }
        if (d.wait < Infinity && (d.wait -= dt) <= 0) {
          // escorre aos trancos, como água presa no vidro
          const grip = 0.5 + 0.5 * Math.sin(d.age * 2.7 + d.seed) * Math.sin(d.age * 1.1 + d.seed * 3)
          const target = Math.max(0, d.r - 5.2) * 34 * (0.12 + grip * 1.25)
          d.v += (target - d.v) * Math.min(1, dt * 5)
          const go = d.v * dt
          d.y += go
          d.x += Math.sin(d.y * 0.021 + d.seed) * go * 0.16
          d.st += (Math.min(d.v / 210, 0.95) - d.st) * Math.min(1, dt * 6)
          d.age = Math.min(d.age, d.life - 1.5)
          if ((d.next -= go) <= 0) {
            d.next = rnd(12, 46)
            const r = d.r * rnd(0.14, 0.36)
            add({ x: d.x + rnd(-1.5, 1.5), y: d.y - d.r * (1.2 + d.st), r, life: rnd(2.5, 6), wait: Infinity })
            d.r = Math.sqrt(Math.max(9, d.r * d.r - r * r * 0.55))
          }
          for (const o of drops) {
            if (o === d || o.kind || o.dead || o.r > d.r) continue
            const dx = o.x - d.x
            const dy = o.y - d.y
            if (dy > -d.r * 0.4 && dx * dx + dy * dy < (d.r + o.r) ** 2 * 0.72) {
              d.r = Math.min(17, Math.sqrt(d.r * d.r + o.r * o.r * 0.8))
              o.dead = true
            }
          }
        }
      }
      drops = drops.filter((d) => !d.dead && d.age < d.life && (d.kind ? d.y > -30 : d.y < H + 40))
      if (!drops.length) {
        if (!clean) gl.clear(gl.COLOR_BUFFER_BIT)
        clean = true
        return
      }
      clean = false
      let i = 0
      for (const d of drops) {
        const fade = Math.min(1, (d.life - d.age) / 1.4)
        data.set([d.x, d.y, d.r * (0.4 + 0.6 * d.grow) * (0.75 + 0.25 * fade), d.st, d.seed, d.kind, Math.min(d.grow, fade)], i)
        i += 7
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scene)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, i))
      gl.uniform2f(U.uView, W, H)
      gl.uniform1f(U.uDpr, dpr)
      gl.uniform2fv(U.uLight, lights)
      gl.drawArrays(gl.POINTS, 0, drops.length)
    },
  }
}
