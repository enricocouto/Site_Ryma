// Água em tempo real (WebGL puro). Um único shader desenha a superfície, a
// linha d'água, o que se vê por baixo dela e o disco de Secchi.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uPitch, uDisc, uDiscX, uSeen;
uniform vec3 uCam;
uniform vec2 uPointer;

const vec3 SUN = normalize(vec3(.36, .17, -1.));
const float AMP = .62;

// ---- ondas: soma de cristas exponenciais que arrastam umas às outras
float waves(vec2 p, int n){
  p *= .42;
  float a = 0., f = 1., s = 2., w = 1., sum = 0., wsum = 0.;
  float shift = length(p) * .1;
  for (int i = 0; i < 24; i++){
    if (i >= n) break;
    vec2 d = vec2(sin(a), cos(a));
    float x = dot(d, p) * f + uTime * s * .55 + shift;
    float e = exp(sin(x) - 1.);
    p -= d * e * cos(x) * w * .34;
    sum += e * w; wsum += w;
    w *= .81; f *= 1.18; s *= 1.07; a += 1232.399963;
  }
  return sum / wsum;
}
float height(vec2 p, int n){ return (waves(p, n) - .5) * AMP; }

vec3 normalAt(vec2 p, float e){
  float h = height(p, 24);
  return normalize(vec3(h - height(p + vec2(e, 0.), 24), e, h - height(p + vec2(0., e), 24)));
}

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

// ---- céu
vec3 sky(vec3 d){
  float y = max(d.y, 0.);
  float s = max(dot(d, SUN), 0.);
  vec3 c = mix(vec3(.115, .33, .39), vec3(.004, .050, .078), 1. - exp(-y * 6.5));
  c += vec3(1., .80, .52) * pow(s, 14.) * .20;
  c += vec3(1., .90, .72) * pow(s, 160.) * .75;
  c += vec3(1., .84, .55) * pow(s, 1100.) * 3.;
  c += vec3(1., .95, .86) * smoothstep(.99935, .9997, s) * 14.;
  return c;
}

// ---- cáusticas
float caustic(vec2 p){
  float t = uTime * .55;
  vec2 i = p;
  float c = 0.;
  for (int n = 0; n < 4; n++){
    float k = t * (1. - 3.2 / float(n + 2));
    i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x));
    c += 1. / max(length(vec2(p.x / (sin(i.x + k) / .012), p.y / (cos(i.y + k) / .012))), .001);
  }
  c = 1.17 - pow(c / 4., 1.4);
  return pow(abs(c), 8.);
}

vec3 deepColor(float y){
  float k = exp(min(y, 0.) * .13);
  return mix(vec3(.002, .022, .034), vec3(.0, .115, .150), k);
}

vec3 above(vec3 ro, vec3 rd){
  if (rd.y > -.004) return sky(normalize(rd + vec3(0., .004, 0.)));
  // entre o topo e o vale das ondas
  float t = max((AMP * .5 - ro.y) / rd.y, 0.);
  float tEnd = (-AMP * .5 - ro.y) / rd.y;
  for (int i = 0; i < 18; i++){
    vec3 p = ro + rd * t;
    float d = p.y - height(p.xz, 9);
    if (d < .004 * (1. + t * .1) || t > tEnd) break;
    t += d * .85;
  }
  t = min(t, tEnd);
  vec3 p = ro + rd * t;
  float px = 1. / uRes.y;
  vec3 n = normalAt(p.xz, max(.012, t * px * 1.6));
  n = normalize(mix(n, vec3(0., 1., 0.), .75 * min(1., sqrt(t * .009))));

  // a onda circular que segue o ponteiro
  vec2 q = p.xz - uPointer;
  float r = length(q);
  n = normalize(n + vec3(q.x, 0., q.y) / (r + .05) * sin(r * 9. - uTime * 5.) * exp(-r * 1.15) * .16);

  float ndv = max(dot(n, -rd), 0.);
  float F = .02 + .98 * pow(1. - ndv, 5.);
  vec3 R = reflect(rd, n); R.y = abs(R.y);
  vec3 refl = sky(R);

  float h = (p.y + AMP * .5) / AMP;
  float toSun = pow(max(dot(rd, normalize(vec3(SUN.x, 0., SUN.z))), 0.), 5.);
  vec3 body = vec3(.0, .022, .034) + vec3(.0, .20, .215) * h * h * (.22 + 1.1 * toSun);
  vec3 c = mix(body, refl, F);

  // brilho do sol na água, com faíscas
  float s = max(dot(R, SUN), 0.);
  c += vec3(1., .90, .72) * (pow(s, 700.) * 14. + pow(s, 110.) * .55);
  vec2 g = p.xz * 9.;
  vec2 rip = vec2(sin(g.x * 1.9 + sin(g.y * 1.3 + uTime * 2.3) * 2.), sin(g.y * 2.3 + sin(g.x * 1.7 - uTime * 2.7) * 2.))
           + .8 * vec2(sin(g.y * 4.7 + g.x * 2.9 + uTime * 5.1), sin(g.x * 5.3 - g.y * 3.1 - uTime * 4.3));
  vec3 n2 = normalize(n + vec3(rip.x, 0., rip.y) * .085);
  vec3 R2 = reflect(rd, n2); R2.y = abs(R2.y);
  c += vec3(1., .95, .84) * pow(max(dot(R2, SUN), 0.), 900.) * 26. * exp(-t * .035);

  float haze = 1. - exp(-t * .006);
  return mix(c, sky(normalize(vec3(rd.x, .01, rd.z))), haze * .85);
}

vec3 below(vec3 ro, vec3 rd){
  vec3 fog = deepColor(ro.y + rd.y * 5.);
  vec3 sunW = refract(-SUN, vec3(0., 1., 0.), .752);
  vec3 L = -sunW;
  float facing = max(dot(rd, L), 0.);
  float dim = exp(min(ro.y, 0.) * .11);
  fog += vec3(.02, .30, .32) * pow(facing, 4.) * dim * .75;
  vec3 c = fog;

  // a superfície vista por baixo: janela de Snell
  if (rd.y > .02){
    float t = (0. - ro.y) / rd.y;
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p.xz, max(.03, t * .004));
    n = normalize(mix(n, vec3(0., 1., 0.), .35));
    vec3 T = refract(rd, -n, 1.33);
    vec3 s = fog * .9;
    if (dot(T, T) > .01){
      float ed = 1. - pow(1. - max(T.y, 0.), 4.);
      s = mix(s, sky(T) * vec3(.45, 1.35, 1.4) * .95, ed);
      s += vec3(1., .96, .85) * pow(max(dot(T, SUN), 0.), 60.) * 5.;
    }
    s += vec3(.45, .95, .90) * caustic(mod(p.xz * .9, 6.2831) - 250.) * .42;
    s = s / (1. + s * 1.6) * vec3(.62, .84, .84);
    c = mix(fog, s, exp(-max(t, 0.) * .13));
  }

  // disco de Secchi, com a corda
  vec3 dc = vec3(uDiscX, uDisc, -4.6);
  vec2 rel = rd.xz;
  float a = dot(rel, rel), b = dot(ro.xz - dc.xz, rel);
  float tr = -b / a;
  vec3 rp = ro + rd * tr;
  float rope = smoothstep(.014, .006, length(rp.xz - dc.xz)) * step(dc.y, rp.y) * smoothstep(.0, -.35, rp.y);
  float mark = step(.88, fract(rp.y * 1.));
  float seen = exp(-(tr * .10 + max(-rp.y - 1.5, 0.) * .20));
  seen *= uSeen;
  c = mix(c, mix(vec3(.75, .86, .84), vec3(1., .42, .12), mark), rope * seen);
  float td = (dc.y - ro.y) / rd.y;
  if (td > 0.){
    vec3 p = ro + rd * td; vec2 q = p.xz - dc.xz; float r = length(q);
    float m = smoothstep(.80, .785, r);
    float quad = smoothstep(-.012, .012, q.x) * 2. - 1.;
    quad *= smoothstep(-.012, .012, q.y) * 2. - 1.;
    vec3 col = mix(vec3(.012), vec3(.92, .97, .95), quad * .5 + .5);
    if (rd.y > 0.) col *= .25;
    col *= .75 + caustic(mod(p.xz * 2.2, 6.2831) - 250.) * .9;
    float vis = exp(-(td * .075 + max(-dc.y - 2.3, 0.) * .55));
    c = mix(c, col, m * vis * uSeen);
  }

  // feixes de luz
  float beam = 0.;
  float jit = hash(gl_FragCoord.xy + fract(uTime) * 61.);
  for (int i = 0; i < 9; i++){
    vec3 p = ro + rd * (float(i) + jit) * 1.15;
    if (p.y > 0.) break;
    vec2 s = p.xz + L.xz / L.y * (-p.y);
    float k = sin(s.x * 1.7 + sin(s.y * .9 + uTime * .35) * 1.4 + uTime * .22) * sin(s.y * 1.3 - s.x * .6 + uTime * .28);
    beam += smoothstep(.25, 1., k) * exp(p.y * .17) * exp(-float(i) * .16);
  }
  c += vec3(.16, .62, .62) * beam * .13 * (.35 + facing);

  // plâncton em suspensão
  for (int l = 1; l < 4; l++){
    float z = float(l) * 1.4;
    vec2 g = (rd.xy / -rd.z * z + vec2(uCam.x, uCam.y) + vec2(uTime * .03, uTime * -.045)) * 2.6;
    vec2 id = floor(g); vec2 f = fract(g) - .5;
    float h = hash(id + float(l) * 17.);
    vec2 o = vec2(h - .5, fract(h * 37.) - .5) * .7;
    float d = length(f - o);
    float size = .012 + .03 * fract(h * 91.);
    c += vec3(.55, .95, .85) * smoothstep(size, 0., d) * step(.55, h) * (.42 / float(l)) * (.35 + dim);
  }
  return c;
}

vec3 aces(vec3 x){ return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }

void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  vec3 rd = normalize(vec3(uv * .62, -1.));
  float cp = cos(uPitch), sp = sin(uPitch);
  rd = vec3(rd.x, rd.y * cp - rd.z * sp, rd.y * sp + rd.z * cp);
  // a lente fica um pouco à frente da câmera: é ela que corta a linha d'água
  vec3 ro = uCam + rd * .55;
  float line = 1.;
  bool under = ro.y < -AMP;
  if (abs(ro.y) <= AMP){
    float h = height(ro.xz, 14);
    under = ro.y < h;
    line = smoothstep(0., .02, abs(ro.y - h));
  }
  vec3 c = under ? below(ro, rd) : above(ro, rd);
  if (line < 1.) c = mix(c * .35 + vec3(.25, .55, .56), c, line);
  c = pow(aces(c * 1.12), vec3(1. / 2.2));
  c += (hash(gl_FragCoord.xy) - .5) / 255.;
  gl_FragColor = vec4(c, 1.);
}`

export function createWater(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null

  let U
  const setup = () => {
    const prog = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s))
        return false
      }
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    U = Object.fromEntries(
      ['uRes', 'uTime', 'uPitch', 'uDisc', 'uDiscX', 'uSeen', 'uCam', 'uPointer'].map((n) => [n, gl.getUniformLocation(prog, n)]),
    )
    return true
  }
  if (!setup()) return null

  // resolução interna: começa moderada e desce se o aparelho não acompanhar
  let scale = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.1 : 1.25) * 0.8
  const resize = () => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale))
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  resize()
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
  canvas.addEventListener('webglcontextrestored', () => { if (setup()) resize() })

  return {
    resize,
    get scale() { return scale },
    lower() {
      if (scale <= 0.36) return false
      scale *= 0.8
      resize()
      return true
    },
    draw(s) {
      if (gl.isContextLost()) return
      gl.uniform2f(U.uRes, canvas.width, canvas.height)
      gl.uniform1f(U.uTime, s.time)
      gl.uniform1f(U.uPitch, s.pitch)
      gl.uniform1f(U.uDisc, s.disc)
      gl.uniform1f(U.uDiscX, s.discX)
      gl.uniform1f(U.uSeen, s.seen)
      gl.uniform3f(U.uCam, 0, s.y, 0)
      gl.uniform2f(U.uPointer, s.px, s.pz)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
