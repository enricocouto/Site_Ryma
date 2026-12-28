// Desenhos dos organismos, gerados por código para ter detalhe de microscópio.
const f = (n) => n.toFixed(1)
const range = (n) => Array.from({ length: n }, (_, i) => i)
const circle = (x, y, r, c = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" class="${c}"/>`
const line = (x1, y1, x2, y2, c = '') => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" class="${c}"/>`

function diatomacea(L, W) {
  const w = (t) => W * Math.pow(Math.cos((t * Math.PI) / 2), 0.72)
  const pts = range(41).map((i) => i / 20 - 1)
  const side = (s) => pts.map((t) => `${f(t * L)} ${f(s * w(t))}`)
  const d = `M${side(1).join('L')}L${side(-1).reverse().join('L')}Z`
  const inner = pts.map((t) => `${f(t * L * 0.86)} ${f(w(t) * 0.42)}`).join('L') + 'L' + pts.map((t) => `${f(-t * L * 0.86)} ${f(-w(t) * 0.42)}`).join('L')
  const striae = range(64).map((i) => {
    const t = (i / 63) * 1.84 - 0.92
    const a = w(t) * 0.93
    const b = Math.max(3, a * 0.22)
    const k = -t * 7
    return line(t * L, -a, t * L + k, -b, 'fino') + line(t * L, a, t * L + k, b, 'fino')
  }).join('')
  return `<path d="${d}" class="corpo"/><path d="M${inner}Z" class="miolo"/>${striae}${line(-L * 0.9, 0, -7, 0)}${line(7, 0, L * 0.9, 0)}${circle(0, 0, 4)}`
}

function centrica(r) {
  const rays = range(56).map((i) => {
    const a = (i / 56) * Math.PI * 2
    return line(Math.cos(a) * r * (i % 2 ? 0.5 : 0.36), Math.sin(a) * r * (i % 2 ? 0.5 : 0.36), Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 'fino')
  }).join('')
  return `${circle(0, 0, r, 'corpo')}${circle(0, 0, r * 0.9)}${rays}${range(9).map((i) => circle(Math.cos(i * 2.4) * r * 0.075 * Math.sqrt(i) * 1.3, Math.sin(i * 2.4) * r * 0.075 * Math.sqrt(i) * 1.3, 2.4, 'miolo')).join('')}`
}

const fito = `<g class="deriva a"><g transform="rotate(-24 0 0) translate(-10 -30)">${diatomacea(170, 44)}</g></g>
<g class="deriva b"><g transform="translate(108 112)">${centrica(62)}</g></g>
<g class="deriva c"><g transform="translate(-112 122) rotate(14)">${range(4).map((i) => `<ellipse cx="${i * 21 - 32}" cy="${i % 2 ? 4 : -4}" rx="10.5" ry="29" class="corpo"/><ellipse cx="${i * 21 - 32}" cy="${i % 2 ? 4 : -4}" rx="5" ry="15" class="miolo"/>`).join('')}<path d="M-40 -31q-14 -14 -24 -8M-40 24q-14 14 -24 8M41 -23q14 -14 24 -8M41 32q14 14 24 8"/></g></g>`

function colar(n, fn, r) {
  return range(n).map((i) => {
    const [x, y] = fn(i)
    const het = i % 13 === 7
    return `<g style="--i:${i}" class="conta">${circle(x, y, het ? r * 1.32 : r, het ? 'claro' : 'corpo')}${het ? '' : circle(x - r * 0.2, y - r * 0.2, r * 0.42, 'miolo')}</g>`
  }).join('')
}
// passo constante ao longo da espiral
const helix = (() => {
  const out = []
  let t = 0
  for (let i = 0; i < 74; i++) {
    const x = -176 + t * 15.4
    out.push([x + Math.sin(t) * 40, 30 + Math.cos(t) * 74 - x * 0.24])
    t += 17.5 / Math.hypot(15.4 + 40 * Math.cos(t), 74 * Math.sin(t) + 3.7)
  }
  return out
})()
const ciano = `<g class="deriva a">${colar(74, (i) => helix[i], 9.4)}</g><g class="deriva c" opacity=".55">${colar(17, (i) => [-150 + i * 11.4, -128 + Math.sin(i * 0.42) * 15], 6)}</g>`

const zoo = `<g class="deriva a"><g transform="rotate(-62)">
<path d="M-6 -118C-60 -150 -150 -130 -186 -58M6 -118C60 -150 150 -130 186 -58" class="antena"/>
${range(15).map((i) => { const t = i / 14; const x = 42 + t * 142; const y = -136 + Math.pow(t, 2.1) * 74; return line(x, y, x + 7, y - 17, 'fino') + line(-x, y, -x - 7, y - 17, 'fino') }).join('')}
<path d="M0 -132C40 -126 50 -76 46 -36C43 6 28 38 15 50L-15 50C-28 38 -43 6 -46 -36C-50 -76 -40 -126 0 -132Z" class="corpo"/>
<path d="M-47 -48Q0 -34 47 -48M-45 -20Q0 -6 45 -20M-37 8Q0 20 37 8M-26 32Q0 42 26 32"/>
<path d="M0 -92C16 -60 15 -10 4 40" class="miolo"/>${circle(0, -112, 7, 'olho')}
<path d="M-12 50L-9 104L9 104L12 50" class="corpo"/><path d="M-11 68H11M-10 86H10"/>
<path d="M-7 104L-15 134M7 104L15 134"/>${range(5).map((i) => line(-15, 134, -36 + i * 7, 176 - Math.abs(i - 2) * 3, 'fino') + line(15, 134, 36 - i * 7, 176 - Math.abs(i - 2) * 3, 'fino')).join('')}
${[-1, 1].map((s) => range(17).map((i) => circle(s * (32 + (i % 3) * 11 - (i > 13 ? 5 : 0)), 62 + Math.floor(i / 3) * 10.5, 6.6, 'corpo')).join('')).join('')}
${range(4).map((i) => `<path d="M${-40 + i * 5} ${-26 + i * 18}q-26 8 -30 30M${40 - i * 5} ${-26 + i * 18}q26 8 30 30" class="perna"/>`).join('')}</g></g>`

const macro = `<g class="deriva a"><g transform="rotate(28)">
<path d="M-12 -140C-22 -166 -44 -182 -66 -186M12 -140C22 -166 44 -182 66 -186" class="antena"/>
${[[-88, -74, -46], [-62, -26, 10], [-38, 26, 66]].map(([y, a, b]) => `<path d="M-28 ${y}L-76 ${y - 22}L-104 ${a}L-116 ${a + 12}M28 ${y}L76 ${y - 22}L104 ${a}L116 ${a + 12}" class="perna grossa"/>`).join('')}
<path d="M-28 -116C-30 -146 30 -146 28 -116L24 -98H-24Z" class="corpo"/>${circle(-22, -124, 7, 'olho')}${circle(22, -124, 7, 'olho')}
<path d="M-32 -96H32C40 -70 36 -34 27 -20H-27C-36 -34 -40 -70 -32 -96Z" class="corpo"/>
<path d="M-26 -66C-32 -40 -24 -8 -11 6L-4 -62ZM26 -66C32 -40 24 -8 11 6L4 -62Z" class="miolo"/>
${range(10).map((i) => { const y = -18 + i * 13.5; const w = 26 - i * 1.75; return `<path d="M${f(-w)} ${f(y)}H${f(w)}L${f(w - 1)} ${f(y + 12.5)}H${f(1 - w)}Z" class="corpo"/>` + (i < 7 ? [-1, 1].map((s) => `<g class="guelra" style="--i:${i}"><path d="M${f(s * w)} ${f(y + 5)}q${s * 15} -13 ${s * 33} 2q${s * -12} 13 ${s * -33} 3Z" class="miolo"/><path d="M${f(s * w)} ${f(y + 5)}q${s * 15} -4 ${s * 28} -1" class="fino"/></g>`).join('') : '') }).join('')}
<path d="M-7 118C-14 150 -34 178 -58 194M0 118V206M7 118C14 150 34 178 58 194" class="antena"/>${range(10).map((i) => line(0, 132 + i * 7, -7, 138 + i * 7, 'fino') + line(0, 132 + i * 7, 7, 138 + i * 7, 'fino')).join('')}</g></g>`

const folha = (x, y, s, rot, by) => `<g class="folha"><path d="M${x} ${y}C${x * 0.72} ${y + 44} ${x * 0.42} ${by - 34} ${x * 0.1} ${by}" class="haste"/><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 8C-44 6 -62 -30 -50 -62C-38 -92 38 -92 50 -62C62 -30 44 6 0 8Z" class="corpo"/>${range(9).map((i) => `<path d="M0 6C${(i - 4) * 9} -14 ${(i - 4) * 13.5} -48 ${(i - 4) * 7.5} ${-82 + Math.abs(i - 4) * 3}" class="fino"/>`).join('')}</g></g>`
const planta = `<g class="deriva b">${folha(-128, -48, 0.86, -40, 34)}${folha(128, -52, 0.86, 40, 34)}${folha(-66, -96, 0.98, -16, 34)}${folha(70, -100, 0.98, 17, 34)}
${[-1, 1].map((s) => `<path d="M${s * 5} 34C${s * 34} 26 ${s * 40} -8 ${s * 26} -22C${s * 12} -8 ${s * 2} 10 ${s * 5} 34Z" class="corpo"/>`).join('')}
<path d="M0 32C-2 -20 2 -90 0 -132" class="haste"/>${range(3).map((k) => `<g transform="translate(${[0, -17, 17][k]} ${[-150, -122, -124][k]}) scale(${[1, 0.8, 0.8][k]})">${range(6).map((i) => `<ellipse cx="0" cy="-15" rx="8.5" ry="16" transform="rotate(${i * 60})" class="flor"/>`).join('')}${circle(0, 0, 4, 'olho')}</g>`).join('')}
${range(23).map((i) => { const x = (i - 11) * 5.6; const l = 150 - Math.abs(i - 11) * 6.4 + (i % 3) * 9; return `<g class="raiz" style="--i:${i}"><path d="M${f(x * 0.5)} 36C${f(x)} 80 ${f(x * 1.5 + (i % 2 ? 9 : -9))} ${f(l * 0.75)} ${f(x * 1.6)} ${f(36 + l)}" class="fino"/>${range(5).map((j) => line(x * (0.9 + j * 0.13), 74 + j * l * 0.155, x * (0.9 + j * 0.13) + (j % 2 ? 7 : -7), 80 + j * l * 0.155, 'fino')).join('')}</g>` }).join('')}</g>`

const concha = (x, y, s, rot, o = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${o}"><path d="M-92 26C-78 -34 -14 -66 44 -54C88 -45 104 -8 92 18C74 50 -34 56 -92 26Z" class="corpo cheio"/>${range(9).map((i) => { const k = 0.9 - i * 0.092; return `<path transform="translate(${f(-92 * (1 - k))} ${f(24 * (1 - k))}) scale(${f(k * 100) / 100})" d="M-92 26C-78 -34 -14 -66 44 -54C88 -45 104 -8 92 18C74 50 -34 56 -92 26Z" class="${i % 3 ? 'fino' : ''}"/>` }).join('')}<path d="M-88 22C-40 -8 30 -20 90 -14" class="miolo"/></g>`
const mexilhao = `<g class="deriva b">${concha(-70, -96, 0.74, -58, 0.75)}${concha(74, -84, 0.8, -112, 0.8)}${concha(-86, 26, 0.92, -18)}${concha(88, 34, 0.94, -152)}${concha(2, 82, 1.12, -64)}
${range(16).map((i) => `<path d="M${f(-22 + i * 3)} 128q${f((i - 8) * 3)} 30 ${f((i - 8) * 8)} ${f(58 + (i % 4) * 6)}" class="fino"/>`).join('')}</g>`

const svg = (g) => `<svg viewBox="-215 -215 430 430" aria-hidden="true">${g}</svg>`
export const vida = Object.fromEntries(Object.entries({ fito, ciano, zoo, macro, planta, mexilhao }).map(([k, v]) => [k, svg(v)]))
