// Levantamento batimétrico da Lagoa da Pampulha (Resck, Bezerra Neto e Pinto-Coelho, 2007, CC BY 4.0).
// Margem, curvas e percurso do barco vetorizados das figuras 2 e 3 do estudo.
import data from './assets/pampulha.json'
import { clamp } from './util.js'

const W = 1800
const H = 1400
const TOTAL = 22183 // pontos medidos

const length = (s) => {
  let l = 0
  for (let i = 2; i < s.length; i += 2) l += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1])
  return l
}
const path = (s, close) => {
  const p = new Path2D()
  p.moveTo(s[0], s[1])
  for (let i = 2; i < s.length; i += 2) p.lineTo(s[i], s[i + 1])
  if (close) p.closePath()
  return p
}

const shore = { path: path(data.margem, true), len: length(data.margem) + 20 }
// da barragem (direita) para as enseadas
const curves = data.curvas.map((s) => ({ path: path(s), len: length(s), at: 1 - s[0] / W }))

// distribui os 22.183 pontos ao longo do percurso real
const points = (() => {
  const step = data.barco.reduce((a, s) => a + length(s), 0) / TOTAL
  const out = new Float32Array(TOTAL * 2)
  let n = 0
  let rest = 0
  for (const s of data.barco) {
    for (let i = 2; i < s.length; i += 2) {
      const dx = s[i] - s[i - 2]
      const dy = s[i + 1] - s[i - 1]
      const l = Math.hypot(dx, dy)
      for (; rest < l && n < TOTAL; rest += step, n++) {
        const j = ((n * 7919) % 13) / 13 - 0.5 // pequena dispersão, como na leitura do GPS
        out[n * 2] = s[i - 2] + (dx * rest) / l + j * 2.4
        out[n * 2 + 1] = s[i - 1] + (dy * rest) / l - j * 2.4
      }
      rest -= l
    }
  }
  return out
})()

export function createLake(canvas) {
  const ctx = canvas.getContext('2d')
  let k = 1
  const resize = () => {
    const w = canvas.clientWidth
    if (!w) return false
    canvas.width = Math.round(w * Math.min(devicePixelRatio || 1, 2))
    canvas.height = Math.round((canvas.width * H) / W)
    k = canvas.width / W
    return true
  }
  // margin, boat e lines vão de 0 a 1; fade apaga o percurso quando as curvas aparecem
  const draw = ({ margin, boat, lines, fade = 0 }) => {
    if (!canvas.width) return 0
    const css = W / (canvas.clientWidth || W) // 1px de tela em unidades do mapa
    ctx.setTransform(k, 0, 0, k, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = `rgb(14 126 146 / ${0.5 * clamp(margin * 2 - 1)})`
    ctx.fill(shore.path)
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.strokeStyle = '#d9fbf6'
    ctx.lineWidth = 1.6 * css
    ctx.setLineDash(margin < 1 ? [shore.len * margin, shore.len] : [])
    ctx.stroke(shore.path)

    const n = Math.floor(TOTAL * boat)
    if (n && fade < 1) {
      const r = 1.25 * css
      ctx.fillStyle = `rgb(255 196 120 / ${0.85 * (1 - fade)})`
      for (let i = 0; i < n; i++) ctx.fillRect(points[i * 2] - r / 2, points[i * 2 + 1] - r / 2, r, r)
      if (boat < 1) {
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(points[n * 2 - 2], points[n * 2 - 1], 5 * css, 0, 7)
        ctx.fill()
      }
    }
    if (lines > 0) {
      ctx.strokeStyle = 'rgb(190 247 238 / 0.82)'
      ctx.lineWidth = 1.05 * css
      for (const c of curves) {
        const t = clamp((lines * 1.5 - c.at) / 0.5)
        if (!t) continue
        ctx.setLineDash(t < 1 ? [c.len * t, c.len + 9] : [])
        ctx.stroke(c.path)
      }
      ctx.setLineDash([])
      ctx.fillStyle = `rgb(255 138 92 / ${clamp(lines * 4 - 3)})`
      ctx.beginPath()
      ctx.arc(1684, 598, 6 * css, 0, 7)
      ctx.fill()
    }
    ctx.setLineDash([])
    return n
  }
  return { resize, draw }
}
