import * as React from "react"
import { gsap, asset, useReduced, clamp } from "./base"

const MIN = 0.005, MAX = 0.1, LIMITE = 0.03
const MW = 256, MH = 144

// ruído suave: decide por onde a mancha de algas começa e como ela se espalha
const ruido = (() => {
  const out = new Float32Array(MW * MH)
  let semente = 11
  const sorte = () => ((semente = (semente * 16807) % 2147483647) / 2147483647)
  let soma = 0
  for (const [passo, peso] of [[64, 0.5], [28, 0.28], [11, 0.15], [4, 0.07]]) {
    const gw = Math.ceil(MW / passo) + 2, gh = Math.ceil(MH / passo) + 2
    const g = Array.from({ length: gw * gh }, sorte)
    soma += peso
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const fx = x / passo, fy = y / passo, ix = fx | 0, iy = fy | 0
      const s = (t: number) => t * t * (3 - 2 * t), tx = s(fx - ix), ty = s(fy - iy)
      const a = g[iy * gw + ix] * (1 - tx) + g[iy * gw + ix + 1] * tx, b = g[(iy + 1) * gw + ix] * (1 - tx) + g[(iy + 1) * gw + ix + 1] * tx
      out[y * MW + x] += (a * (1 - ty) + b * ty) * peso
    }
  }
  let mi = 1, ma = 0
  for (const v of out) { mi = Math.min(mi, v / soma); ma = Math.max(ma, v / soma) }
  return out.map((v) => (v / soma - mi) / (ma - mi))
})()

export function Fosforo() {
  const [v, setV] = React.useState(MIN + 0.007)
  const tela = React.useRef<HTMLCanvasElement>(null)
  const sec = React.useRef<HTMLElement>(null)
  const img = React.useRef<HTMLImageElement | null>(null)
  const mexeu = React.useRef(false)
  const reduced = useReduced()
  const atual = React.useRef(v)
  atual.current = v

  const pintar = React.useCallback(() => {
    const c = tela.current, im = img.current
    if (!c || !im) return
    const t = clamp((atual.current - 0.016) / (0.088 - 0.016), 0, 1)
    const masc = document.createElement("canvas")
    masc.width = MW; masc.height = MH
    const mx = masc.getContext("2d")!, d = mx.createImageData(MW, MH)
    for (let i = 0; i < ruido.length; i++) d.data[i * 4 + 3] = clamp((ruido[i] - (1 - t * 1.25)) / 0.22, 0, 1) * 255
    mx.putImageData(d, 0, 0)
    const x = c.getContext("2d")!
    x.globalCompositeOperation = "source-over"
    x.clearRect(0, 0, c.width, c.height)
    x.drawImage(masc, 0, 0, c.width, c.height)
    x.globalCompositeOperation = "source-in"
    x.drawImage(im, 0, 0, c.width, c.height)
  }, [])

  React.useEffect(() => {
    let tw: gsap.core.Tween | undefined
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      if (!img.current) { const im = new Image(); im.onload = () => { img.current = im; pintar() }; im.src = asset("fotos/lagoa-algas.webp") }
      // mostra sozinha o que o controle faz, uma vez, se a pessoa ainda não mexeu
      if (e.intersectionRatio > 0.55 && !tw && !mexeu.current && !reduced) {
        const o = { v: atual.current }
        tw = gsap.to(o, { v: 0.062, duration: 3.6, delay: 0.5, ease: "sine.inOut", onUpdate: () => { if (mexeu.current) tw!.kill(); else setV(o.v) } })
      }
    }, { threshold: [0, 0.6], rootMargin: "0px" })
    io.observe(sec.current!)
    return () => { io.disconnect(); tw?.kill() }
  }, [reduced, pintar])
  React.useEffect(pintar, [v, pintar])

  const fora = v > LIMITE
  const n = v.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })
  return (
    <section className="fosforo" ref={sec}>
      <img src={asset("fotos/lagoa.webp")} alt="Lagoa vista de cima, ao lado da mata" width="1920" height="1080" loading="lazy" />
      <canvas ref={tela} width="1600" height="900" aria-hidden="true" />
      <div className="fosforo-in">
        <h2>Arraste e veja a lagoa mudar</h2>
        <label className={fora ? "fora" : ""}>
          <span>Fósforo na água <output>{n} mg/L</output></span>
          <span className="trilho" style={{ "--v": ((v - MIN) / (MAX - MIN)) * 100 + "%", "--l": ((LIMITE - MIN) / (MAX - MIN)) * 100 + "%" } as React.CSSProperties}>
            <input type="range" min={MIN} max={MAX} step={0.001} value={v} aria-valuetext={`${n} miligramas por litro, ${fora ? "acima" : "dentro"} do limite`} onPointerDown={() => (mexeu.current = true)} onKeyDown={() => (mexeu.current = true)} onChange={(e) => { mexeu.current = true; setV(Number(e.target.value)) }} />
          </span>
        </label>
        <p aria-live="polite"><b>{fora ? "Acima do limite." : "Dentro do limite."}</b> {fora ? "O fósforo vira alimento e as algas tomam conta." : "A água segue limpa."}</p>
        <small>Simulação ilustrativa. Limite de 0,030 mg/L para lagos e reservatórios de classe 2, CONAMA 357/2005.</small>
      </div>
    </section>
  )
}
