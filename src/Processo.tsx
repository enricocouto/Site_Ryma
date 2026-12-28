import * as React from "react"
import { gsap, ScrollTrigger, Icon, useIso, useReduced, stepAt, stepLocal, clamp } from "./base"
import { Janela } from "./Janela"
import { createLake } from "./lagoa.js"

const ETAPAS = [
  { titulo: "Planejamento", cabeca: "Monte o plano", texto: "Definimos onde medir, com que frequência e quais parâmetros, conforme o empreendimento e a licença." },
  { titulo: "Campo", cabeca: "Lagoa da Pampulha, 2007", texto: "A equipe vai ao local medir e coletar água, sedimento e organismos. Aqui, o percurso real do barco no mapa que Rafael Resck fez da Lagoa da Pampulha." },
  { titulo: "Análise", cabeca: "Compare com a norma", texto: "Os resultados são conferidos e comparados aos limites da Resolução CONAMA 357/2005. Mexa nos valores e veja o que muda." },
  { titulo: "Laudo", cabeca: "O resultado da Pampulha", texto: "O relatório explica o que foi encontrado, o que significa e o que fazer. Este é o resumo do levantamento da Pampulha." },
]
const VIDEOS = ["represa", "rio", "analise", "rio-alto"]

const MOTIVOS = [
  { nome: "Licença ambiental", itens: ["Qualidade da água da superfície ao fundo", "Laudo das comunidades hidrobiológicas", "Campanhas na seca e na chuva"] },
  { nome: "Algas", itens: ["Contagem de cianobactérias", "Nutrientes, como o fósforo", "Zooplâncton, que se alimenta das algas"] },
  { nome: "Plantas e mexilhão", itens: ["Mapa das áreas ocupadas", "Vistoria de grades e tubulações", "Treinamento da equipe local"] },
  { nome: "Assoreamento", itens: ["Batimetria com ecobatímetro e GPS", "Volume por camada de profundidade", "Comparação com mapas anteriores"] },
  { nome: "Efluentes", itens: ["Pontos acima e abaixo do lançamento", "Matéria orgânica e oxigênio", "Organismos do fundo do rio"] },
]

function Plano() {
  const [on, setOn] = React.useState([0])
  const itens = on.flatMap((k) => MOTIVOS[k].itens)
  return (
    <>
      <div className="cnl-lbl" data-st=""><b>O que levou ao estudo?</b></div>
      <div className="cnl-chips" data-st="">
        {MOTIVOS.map((m, k) => (
          <button key={m.nome} className="cnl-chip" aria-pressed={on.includes(k)} onClick={() => setOn((o) => (o.includes(k) ? (o.length > 1 ? o.filter((x) => x !== k) : o) : [k, ...o].slice(0, 2)))}>{m.nome}</button>
        ))}
      </div>
      <ul className="plano" data-st="" aria-live="polite">
        {itens.map((t) => <li key={t}><i><Icon name="check" size={12} stroke={2.6} /></i>{t}</li>)}
      </ul>
    </>
  )
}

export function Mapa({ curvas = false }: { curvas?: boolean }) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const num = React.useRef<HTMLElement>(null)
  const reduced = useReduced()
  React.useEffect(() => {
    const c = ref.current!
    const lago = createLake(c)
    let t = reduced ? 1 : 0
    const pintar = () => {
      const n = lago.draw({ margin: clamp(t / 0.2, 0, 1), boat: clamp((t - 0.15) / (curvas ? 0.5 : 0.85), 0, 1), lines: curvas ? clamp((t - 0.6) / 0.4, 0, 1) : 0, fade: curvas ? clamp((t - 0.62) / 0.3, 0, 1) * 0.72 : 0 })
      if (num.current) num.current.textContent = n.toLocaleString("pt-BR")
    }
    const ro = new ResizeObserver(() => { if (lago.resize()) pintar() })
    ro.observe(c)
    let tw: gsap.core.Tween | undefined
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || tw || reduced) return
      const o = { t: 0 }
      tw = gsap.to(o, { t: 1, duration: curvas ? 6.5 : 5, ease: "none", onUpdate: () => { t = o.t; pintar() } })
    }, { threshold: 0.4 })
    io.observe(c)
    return () => { ro.disconnect(); io.disconnect(); tw?.kill() }
  }, [reduced, curvas])
  return (
    <figure className="mapa">
      <canvas ref={ref} role="img" aria-label="Mapa da Lagoa da Pampulha com o percurso do barco" />
      <figcaption><b ref={num}>22.183</b> pontos de profundidade medidos</figcaption>
    </figure>
  )
}

const LIMITES = [
  { nome: "Oxigênio dissolvido", un: "mg/L", min: 0, max: 10, passo: 0.1, casas: 1, limite: 5, minimo: true, inicio: 6.8, ruim: "Com pouco oxigênio, os peixes ficam em risco." },
  { nome: "Fósforo total", un: "mg/L", min: 0, max: 0.1, passo: 0.001, casas: 3, limite: 0.03, inicio: 0.052, ruim: "Fósforo alto alimenta a floração de algas." },
  { nome: "Cianobactérias", un: "células/mL", min: 0, max: 100000, passo: 1000, casas: 0, limite: 50000, inicio: 32000, ruim: "Acima do limite, há risco de toxinas." },
]

function Analise() {
  const [v, setV] = React.useState(LIMITES.map((l) => l.inicio))
  const fora = LIMITES.filter((l, k) => (l.minimo ? v[k] < l.limite : v[k] > l.limite))
  const f = (x: number, c: number) => x.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c })
  return (
    <>
      {LIMITES.map((l, k) => {
        const ruim = fora.includes(l)
        return (
          <label key={l.nome} className={"medida" + (ruim ? " fora" : "")} data-st="">
            <span><b>{l.nome}</b><output>{f(v[k], l.casas)} {l.un}</output></span>
            <span className="trilho" style={{ "--v": ((v[k] - l.min) / (l.max - l.min)) * 100 + "%", "--l": ((l.limite - l.min) / (l.max - l.min)) * 100 + "%" } as React.CSSProperties}>
              <input type="range" min={l.min} max={l.max} step={l.passo} value={v[k]} onChange={(e) => setV((a) => a.map((x, j) => (j === k ? Number(e.target.value) : x)))} />
            </span>
            <small>{l.minimo ? "No mínimo" : "Até"} {f(l.limite, l.casas)}</small>
          </label>
        )
      })}
      <p className={"veredito" + (fora.length ? " fora" : "")} data-st="" aria-live="polite"><b>{fora.length ? "Fora do limite. " : "Dentro dos limites. "}</b>{fora.length ? fora[0].ruim : "Estes três parâmetros atendem à classe 2."}</p>
      <p className="nota" data-st="">Valores de exemplo. Limites para lagos e reservatórios de água doce, classe 2.</p>
    </>
  )
}

const CAMADAS = [["0 a 2 m", 100, 31.8], ["2 a 4 m", 62.5, 21.2], ["4 a 6 m", 49.1, 17.5], ["6 a 8 m", 40.1, 14.1], ["8 a 10 m", 30.8, 9.7], ["10 a 12 m", 17.7, 4.4], ["12 a 14 m", 6.4, 1.3], ["14 a 16 m", 0.8, 0.04]] as const

function Laudo() {
  return (
    <>
      <div className="cnl-tiles" data-st="">
        <div className="cnl-tile"><b>9,99 mi</b><span>m³ de água</span></div>
        <div className="cnl-tile"><b>16,17 m</b><span>ponto mais fundo</span></div>
        <div className="cnl-tile"><b>5,08 m</b><span>média</span></div>
      </div>
      <ol className="camadas" data-st="" aria-label="Volume de água em cada camada de profundidade">
        {CAMADAS.map(([n, w, p], k) => <li key={n}><span>{n}</span><i style={{ width: w + "%", animationDelay: 150 + k * 60 + "ms" }} /><b>{p.toLocaleString("pt-BR")}%</b></li>)}
      </ol>
      <p className="nota" data-st="">Largura: área da lagoa naquela profundidade. Número: parte do volume. Metade da água está nos primeiros 4 metros.</p>
    </>
  )
}

const PAINEIS = [Plano, Mapa, Analise, Laudo]

export function Processo() {
  const reduced = useReduced()
  const [ativo, setAtivo] = React.useState(0)
  const [preso, setPreso] = React.useState(false)
  const sec = React.useRef<HTMLElement>(null)
  const pin = React.useRef<HTMLDivElement>(null)
  const corpo = React.useRef<HTMLDivElement>(null)
  const trig = React.useRef<ScrollTrigger | null>(null)
  const antes = React.useRef(0)
  const n = ETAPAS.length

  useIso(() => {
    const s = sec.current!
    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px) and (min-height: 640px)", () => {
      setPreso(true)
      trig.current = ScrollTrigger.create({
        trigger: s, start: "top top", end: () => "+=" + Math.round(innerHeight * n * 0.75), pin: pin.current, anticipatePin: 1,
        onUpdate: (self) => {
          const k = stepAt(self.progress, n)
          setAtivo((a) => (a === k ? a : k))
          s.style.setProperty("--cnl-sp", String(stepLocal(self.progress, n, k)))
        },
      })
      return () => { trig.current = null; setPreso(false); s.style.removeProperty("--cnl-sp") }
    })
    return () => mm.revert()
  }, [n])

  // o cartão muda de altura entre as etapas
  useIso(() => {
    const b = corpo.current!
    const h = b.offsetHeight
    const de = antes.current
    antes.current = h
    if (reduced || !de) return
    const ctx = gsap.context(() => {
      if (Math.abs(de - h) > 1) gsap.fromTo(b, { height: de }, { height: h, duration: 0.7, ease: "expo.inOut", clearProps: "height" })
      gsap.fromTo(b.querySelectorAll("[data-st]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.045, delay: 0.1, ease: "power3.out", clearProps: "transform,opacity,visibility" })
    }, b)
    return () => ctx.revert()
  }, [ativo])

  const escolher = (k: number) => {
    const t = trig.current
    if (t) window.scrollTo({ top: t.start + (t.end - t.start) * ((k + 0.12) / n), behavior: reduced ? "auto" : "smooth" })
    else setAtivo(k)
  }
  const Painel = PAINEIS[ativo]
  return (
    <section ref={sec} className={"cnl-canvas" + (preso ? " is-pinned" : "")} data-sec="processo">
      <div ref={pin} className="cnl-canvas-pin">
        <div className="cnl-canvas-copy">
          <h2 className="cnl-h2" data-reveal="">Como trabalhamos</h2>
          <ol className="cnl-steps" data-reveal="">
            {ETAPAS.map((e, k) => (
              <li key={e.titulo} className={k === ativo ? "is-on" : ""}>
                <span className="cnl-step-bar" aria-hidden="true"><i /></span>
                <button className="cnl-step-btn" aria-expanded={k === ativo} aria-controls="painel" onClick={() => escolher(k)}><span className="cnl-step-num">{k + 1}</span>{e.titulo}</button>
                <div className="cnl-step-body"><div><p>{e.texto}</p></div></div>
              </li>
            ))}
          </ol>
        </div>
        <Janela className="cnl-canvas-vista" videos={VIDEOS} ativo={ativo}>
          <div className="cnl-app" id="painel" role="region" aria-label={ETAPAS[ativo].cabeca}>
            <div className="cnl-app-head"><span className="cnl-app-title" key={ativo}>{ETAPAS[ativo].cabeca}</span></div>
            <div className="cnl-app-body" ref={corpo}><Painel key={ativo} /></div>
          </div>
        </Janela>
      </div>
    </section>
  )
}
