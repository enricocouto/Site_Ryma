import * as React from "react"
import { gsap, ScrollTrigger, Icon, Words, useIso, useReduced, useVisible, clamp, asset } from "./base"
import { Video } from "./Janela"
import { cenas, clientes } from "./dados"
import { createDrops } from "./gotas.js"
import { ScrollToPlugin } from "gsap/ScrollToPlugin"

gsap.registerPlugin(ScrollToPlugin)

type Ir = (href: string | undefined, e?: React.MouseEvent) => void

function Conversa({ ir }: { ir: Ir }) {
  const [i, setI] = React.useState(0)
  const [hover, setHover] = React.useState(false)
  const reduced = useReduced()
  const wrap = React.useRef<HTMLDivElement>(null)
  const alerta = React.useRef<HTMLDivElement>(null)
  const nos = React.useRef<HTMLDivElement>(null)
  const pontos = React.useRef<HTMLDivElement>(null)
  const corpo = React.useRef<HTMLDivElement>(null)
  const voz = React.useRef<HTMLDivElement>(null)
  const tl = React.useRef<gsap.core.Timeline | null>(null)
  const visible = useVisible(wrap, 0.15)
  const parado = React.useRef(false)
  parado.current = hover
  const c = cenas[i]

  useIso(() => {
    const [w, a, n, t, b, v] = [wrap, alerta, nos, pontos, corpo, voz].map((r) => r.current!)
    const ctx = gsap.context(() => {
      if (reduced) {
        w.style.setProperty("--cnl-cp", "1")
        return
      }
      const [nw, nh] = [n.offsetWidth, n.offsetHeight]
      const x = gsap.timeline({ onUpdate: () => w.style.setProperty("--cnl-cp", String(x.progress())), onComplete: () => setI((k) => (k + 1) % cenas.length) })
      x.set([a, n, v, b], { autoAlpha: 0 }).set(t, { autoAlpha: 1 })
      x.fromTo(a, { y: 26, scale: 0.92, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.85, ease: "expo.out" }, 0.25)
      x.fromTo(v, { y: 16, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, 1.1)
      x.fromTo(n, { width: 64, height: 40, y: 18, scale: 0.86 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, 1.9)
      x.to(t, { autoAlpha: 0, duration: 0.2 }, 3.1)
      x.to(n, { width: nw, height: nh, duration: 0.85, ease: "expo.inOut" }, 3.05)
      x.set(b, { autoAlpha: 1 }, 3.45)
      x.fromTo(b.querySelectorAll("[data-w],[data-link]"), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.024, ease: "power2.out" }, 3.45)
      x.add(() => { gsap.set(n, { clearProps: "width,height" }) }, 4.4)
      // com o mouse em cima, a conversa termina de aparecer e só então espera
      x.add(() => { if (parado.current) x.pause() }, 4.5)
      x.to({}, { duration: 4.6 })
      x.to([a, v, n], { autoAlpha: 0, y: -18, filter: "blur(8px)", duration: 0.5, stagger: 0.07, ease: "power2.in" })
      tl.current = x
    }, w)
    return () => { ctx.revert(); tl.current = null }
  }, [i, reduced])

  React.useEffect(() => {
    if (!visible || (hover && (tl.current?.time() || 0) > 4.4)) tl.current?.pause()
    else tl.current?.resume()
  }, [hover, visible, i, reduced])

  return (
    <div className="cnl-chat" ref={wrap} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)} data-chat="">
      <div className="cnl-b cnl-b-alert" ref={alerta} data-depth="1.4">
        <span className="cnl-b-dot" aria-hidden="true" />
        <p>{c.alerta}</p>
      </div>
      <div className="cnl-b cnl-b-alert duvida" ref={voz} data-depth="0.4">
        <p>{c.video}</p>
      </div>
      <div className="cnl-b cnl-b-agent" ref={nos} data-depth="0.8">
        <div className="cnl-typing" ref={pontos} aria-hidden="true"><i /><i /><i /></div>
        <div className="cnl-b-in" ref={corpo}>
          <span className="cnl-b-dot" aria-hidden="true" />
          <div>
            <p className="cnl-b-text"><Words text={c.resposta} /></p>
            <a className="cnl-b-link" data-link="" href={"#" + c.link} onClick={(e) => ir("#" + c.link, e)}>Ver o serviço</a>
          </div>
        </div>
      </div>
      <div className="cnl-scenes" role="group" aria-label="Situações">
        {cenas.map((s, k) => (
          <button key={s.label} className="cnl-scene" aria-pressed={k === i} onClick={() => setI(k)}>
            {s.label}
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  )
}

const FRASE = "Estudamos a vida que existe na água para dizer como ela está."

// A água sobe pela tela, com a borda ondulando, e as gotas batem no vidro.
function useMergulho(palco: React.RefObject<HTMLDivElement>, agua: React.RefObject<HTMLDivElement>, vidro: React.RefObject<HTMLCanvasElement>, cima: React.RefObject<HTMLVideoElement>, baixo: React.RefObject<HTMLVideoElement>) {
  const reduced = useReduced()
  useIso(() => {
    const p = palco.current
    const a = agua.current
    const canvas = vidro.current
    if (!p || !a || !canvas) return
    const palavras = gsap.utils.toArray<HTMLElement>("[data-frase] span", a)
    if (reduced) return
    const linha = a.querySelector("path")!
    const conversa = p.querySelector<HTMLElement>("[data-chat]")
    let nivel = 0
    const st = ScrollTrigger.create({ trigger: p, start: "top top", end: () => "+=" + innerHeight * 2.1, pin: true, anticipatePin: 1, refreshPriority: 1, onUpdate: (s) => { nivel = s.progress } })

    // a cena que as gotas refratam: uma cópia pequena do que está atrás do vidro
    const cena = document.createElement("canvas")
    cena.width = 384
    cena.height = 240
    const g = cena.getContext("2d")!
    const base = g.createLinearGradient(0, 0, 0, 240)
    base.addColorStop(0, "#e9dfc4"); base.addColorStop(0.45, "#5d8a86"); base.addColorStop(1, "#0d4450")
    g.fillStyle = base
    g.fillRect(0, 0, 384, 240)
    let pode: boolean | null = null
    const copiar = (v: HTMLVideoElement | null, corte: number) => {
      if (!v || v.readyState < 2 || pode === false) return
      if (pode === null) {
        // em página isolada o navegador pode proibir a leitura do vídeo; aí fica o degradê
        const t = document.createElement("canvas").getContext("2d")!
        try { t.drawImage(v, 0, 0, 2, 2); t.getImageData(0, 0, 1, 1); pode = true } catch { pode = false; return }
      }
      const r = Math.max(384 / v.videoWidth, 240 / v.videoHeight)
      g.save(); g.beginPath(); g.rect(0, corte, 384, 240); g.clip()
      g.drawImage(v, (384 - v.videoWidth * r) / 2, (240 - v.videoHeight * r) / 2, v.videoWidth * r, v.videoHeight * r)
      g.restore()
    }
    const gotas = createDrops(canvas, cena)
    let ultimo = scrollY
    let dentro = false
    let perto = true
    let n = 0
    const io = new IntersectionObserver(([e]) => { perto = e.isIntersecting })
    io.observe(p)
    const passo = (tempo: number, dtMs: number) => {
      if (!perto) { ultimo = scrollY; return }
      const h = p.clientHeight
      const w = p.clientWidth
      const sobe = clamp((nivel - 0.2) / 0.34, 0, 1)
      const y = h * (1.06 - sobe * 1.14)
      const amp = 13 + 26 * Math.sin(Math.PI * sobe)
      let d = ""
      for (let k = 0; k <= 24; k++) {
        const x = (w * k) / 24
        d += (k ? "L" : "M") + x.toFixed(1) + " " + (y + Math.sin(k * 0.62 + tempo * 1.7) * amp * 0.6 + Math.sin(k * 0.27 - tempo * 1.1) * amp).toFixed(1)
      }
      linha.setAttribute("d", d)
      a.style.clipPath = `path("${d}L${w} ${h + 60}L0 ${h + 60}Z")`
      // os cartões ficam na frente do vidro e somem quando a água chega
      if (conversa) { conversa.style.opacity = String(1 - clamp(sobe * 3.2, 0, 1)); conversa.style.visibility = sobe > 0.3 ? "hidden" : "" }
      a.style.visibility = sobe > 0 ? "visible" : "hidden"
      palavras.forEach((s, k) => { s.style.opacity = String(0.22 + 0.78 * clamp(((nivel - 0.4) / 0.38) * palavras.length - k, 0, 1)) })
      const agora = sobe > 0.55
      if (n++ % 3 === 0) { copiar(cima.current, 0); if (sobe > 0) copiar(baixo.current, (y / h) * 240) }
      if (gotas) {
        if (agora !== dentro) gotas.splash(agora)
        dentro = agora
        gotas.step(Math.min(dtMs, 50) / 1000, scrollY - ultimo, agora ? 0 : 0.8)
      }
      ultimo = scrollY
    }
    gsap.ticker.add(passo)
    const ro = new ResizeObserver(() => gotas?.resize())
    ro.observe(canvas)
    return () => { gsap.ticker.remove(passo); ro.disconnect(); io.disconnect(); st.kill(); a.removeAttribute("style"); conversa?.removeAttribute("style"); palavras.forEach((s) => s.removeAttribute("style")) }
  }, [reduced])
}

function Carrossel({ ir }: { ir: Ir }) {
  const [parado, setParado] = React.useState(false)
  const principais = clientes.slice(0, 11)
  return (
    <div className="carrossel" data-parado={parado}>
      <h2>Quem a Ryma atende</h2>
      <div className="carrossel-janela">
        <div className="carrossel-trilho">
          {[0, 1].map((k) => (
            <ul key={k} aria-hidden={k === 1}>
              {principais.map((c) => <li key={c.src}><img src={asset(c.src)} alt={k ? "" : c.nome} /></li>)}
            </ul>
          ))}
        </div>
      </div>
      <a href="#clientes" onClick={(e) => ir("#clientes", e)}>Ver os {clientes.length}</a>
      <button aria-label={parado ? "Continuar o carrossel" : "Parar o carrossel"} onClick={() => setParado(!parado)}><Icon name={parado ? "play" : "pause"} size={16} /></button>
    </div>
  )
}

export function Hero({ ir, falar }: { ir: Ir; falar: () => void }) {
  const palco = React.useRef<HTMLDivElement>(null)
  const agua = React.useRef<HTMLDivElement>(null)
  const vidro = React.useRef<HTMLCanvasElement>(null)
  const cima = React.useRef<HTMLVideoElement>(null)
  const baixo = React.useRef<HTMLVideoElement>(null)
  useMergulho(palco, agua, vidro, cima, baixo)
  const reduced = useReduced()
  // o botão leva a pessoa para dentro da água; qualquer toque dela interrompe a descida
  const mergulhar = () => {
    const p = palco.current!
    const caixa = p.parentElement!.classList.contains("pin-spacer") ? p.parentElement! : p
    const y = caixa.getBoundingClientRect().top + scrollY + innerHeight * (reduced ? 1 : 1.8)
    if (reduced) window.scrollTo(0, y)
    else gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 5, ease: "power1.inOut" })
  }
  return (
    <section className="cnl-hero" data-sec="top">
      <div className="abertura">
        <Video nome="superficie" av1 celular="superficie-celular" />
        <div className="abertura-in">
          <img className="abertura-logo" data-logo="" src={asset("logo-ryma-branca.svg")} alt="Ryma Recursos Hídricos" width="589" height="165" />
          <div className="abertura-texto">
            <h1 aria-label="O que esta água esconde?">
              {["O que esta água", "esconde?"].map((l) => (
                <span key={l} className="cnl-line" aria-hidden="true"><span className="cnl-line-in" data-line="">{l}</span></span>
              ))}
            </h1>
            <p data-intro="">A Ryma descobre. Somos uma consultoria que estuda rios, lagos e reservatórios para dizer como a água está, o que vive nela e o que fazer para recuperá-la.</p>
            <div className="abertura-acoes" data-intro="">
              <button className="cnl-pill is-lg is-light" onClick={mergulhar}>Ver o que há embaixo</button>
              <button className="cnl-pill is-lg vidro-btn" onClick={falar}>Falar com a Ryma</button>
            </div>
          </div>
        </div>
      </div>
      <Carrossel ir={ir} />
      <div className="cnl-hero-stage" data-hero-stage="">
        <div ref={palco} className="palco">
          <div className="cnl-vista cnl-hero-vista">
            <div className="cnl-vista-media" data-vista-media="">
              <div className="cnl-vista-drift" data-vista-drift=""><Video ref={cima} nome="barragem" celular="barragem-celular" /></div>
            </div>
            <div className="cnl-vista-shade" aria-hidden="true" />
            <Conversa ir={ir} />
            <div className="agua" ref={agua}>
              <Video ref={baixo} nome="fundo" />
              <p data-frase="">{FRASE.split(" ").map((w, k) => <React.Fragment key={k}><span>{w}</span> </React.Fragment>)}</p>
              <svg aria-hidden="true"><path /></svg>
            </div>
            <canvas ref={vidro} className="vidro" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
