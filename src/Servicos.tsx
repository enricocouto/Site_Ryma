import * as React from "react"
import { asset, nextIndex, useIso, useReduced, Icon, clamp } from "./base"
import { Video } from "./Janela"
import { servicos, seres, zap } from "./dados"
import { vida } from "./vida.js"

const todos = servicos.flatMap((g) => g.itens)
export type Painel = { pergunta: string; resposta: string; foto?: string; video?: string; ids: string[]; seres?: boolean }

export const PAINEIS: Painel[] = [
  { pergunta: "Esta água está saudável?", resposta: "A aparência engana. Medimos a química e a vida, da superfície ao fundo.", foto: "bequer", ids: ["diagnostico", "efluentes"] },
  { pergunta: "Quem mora numa gota d’água?", resposta: "Algas, animais e bactérias que denunciam o que aconteceu ali. Algumas produzem toxinas.", foto: "algas", ids: ["laudos", "fitoplancton", "zooplancton", "bentos"], seres: true },
  { pergunta: "Como um molusco de 3 cm trava uma usina?", resposta: "O mexilhão-dourado forma colônias e entope grades, tubulações e trocadores de calor.", foto: "mexilhao", ids: ["mexilhao"] },
  { pergunta: "E quando as plantas tomam a represa?", resposta: "O aguapé cobre a superfície, prende os barcos e chega às tomadas d’água.", foto: "plantas", ids: ["macrofitas"] },
  { pergunta: "Quanta água ainda cabe no reservatório?", resposta: "O sedimento ocupa o fundo ano após ano. Medimos o espaço que sobrou.", video: "represa", ids: ["batimetria", "modelagens", "pacuera"] },
  { pergunta: "Sua equipe sabe ler um laudo?", resposta: "Treinamos quem coleta e quem decide com o resultado na mão.", foto: "equipe", ids: ["treinamento"] },
]

export function Servicos() {
  const sec = React.useRef<HTMLElement>(null)
  const trilho = React.useRef<HTMLDivElement>(null)
  const barra = React.useRef<HTMLElement>(null)
  const reduced = useReduced()
  const [lado, setLado] = React.useState(false)
  const [ficha, setFicha] = React.useState<{ id: string; foto: string } | null>(null)

  // no computador, descer a página anda para o lado; no celular, a fileira é arrastada com o dedo
  useIso(() => {
    const mq = window.matchMedia("(min-width: 900px) and (min-height: 560px)")
    const ver = () => setLado(mq.matches && !reduced)
    ver()
    mq.addEventListener("change", ver)
    return () => mq.removeEventListener("change", ver)
  }, [reduced])

  useIso(() => {
    const s = sec.current!, t = trilho.current!
    const fotos = [...t.querySelectorAll<HTMLElement>("[data-anda]")]
    const mexer = () => {
      const w = innerWidth
      for (const f of fotos) {
        const r = f.parentElement!.getBoundingClientRect()
        if (r.right > -w * 0.2 && r.left < w * 1.2) f.style.transform = `translate3d(${(-(r.left + r.width / 2 - w / 2) / w) * 7}%, 0, 0)`
      }
    }
    if (!lado) {
      s.style.height = ""; t.style.transform = ""
      const on = () => { barra.current!.style.transform = `scaleX(${clamp(t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth), 0, 1)})`; if (!reduced) mexer() }
      on()
      t.addEventListener("scroll", on, { passive: true })
      return () => t.removeEventListener("scroll", on)
    }
    let sobra = 0, x = -1, raf = 0
    const medir = () => { sobra = t.scrollWidth - innerWidth; s.style.height = `calc(100svh + ${sobra}px)`; x = -1; ir() }
    const passo = () => {
      raf = 0
      const a = clamp(-s.getBoundingClientRect().top, 0, sobra)
      x = x < 0 ? a : x + (a - x) * 0.18
      if (Math.abs(a - x) < 0.3) x = a
      t.style.transform = `translate3d(${-x}px, 0, 0)`
      barra.current!.style.transform = `scaleX(${sobra ? x / sobra : 0})`
      mexer()
      if (x !== a) ir()
    }
    const ir = () => { if (!raf) raf = requestAnimationFrame(passo) }
    // quem navega pelo teclado leva a página até o painel do botão em foco
    const foco = (e: FocusEvent) => {
      const p = (e.target as HTMLElement).closest<HTMLElement>(".painel")
      if (!p || !(e.target as HTMLElement).matches(":focus-visible")) return
      s.querySelector(".lado")!.scrollLeft = 0
      window.scrollTo({ top: s.getBoundingClientRect().top + scrollY + clamp(p.offsetLeft - (innerWidth - p.offsetWidth) / 2, 0, sobra) })
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(t)
    addEventListener("scroll", ir, { passive: true })
    addEventListener("resize", medir)
    t.addEventListener("focusin", foco)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("scroll", ir); removeEventListener("resize", medir); t.removeEventListener("focusin", foco) }
  }, [lado, reduced])

  return (
    <section className={"perguntas" + (lado ? " de-lado" : "")} data-sec="servicos" ref={sec}>
      <div className="lado">
        <div className="trilho-paineis" ref={trilho} tabIndex={lado ? -1 : 0} role="group" aria-label="Serviços da Ryma">
          <header className="painel painel-titulo">
            <div className="painel-foto"><div data-anda=""><img src={asset("fotos/chuva.webp")} alt="" loading="lazy" /></div></div>
            <h2>Seis perguntas que a Ryma responde</h2>
            <Icon name="arrow" size={34} />
          </header>
          {PAINEIS.map((p) => (
            <article className="painel" key={p.pergunta}>
              <div className="painel-foto"><div data-anda="">{p.video ? <Video nome={p.video} /> : <img src={asset(`fotos/${p.foto}.webp`)} alt="" loading="lazy" />}</div></div>
              <div className="painel-in">
                <h3>{p.pergunta}</h3>
                <p>{p.resposta}</p>
                <div className="painel-botoes">
                  {p.ids.map((id) => <button key={id} onClick={() => setFicha({ id, foto: p.foto || p.video! })}>{todos.find((s) => s.id === id)!.nome}</button>)}
                  {p.seres ? <button onClick={() => setFicha({ id: "seres", foto: p.foto! })}>Conhecer os organismos</button> : null}
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="perguntas-barra" aria-hidden="true"><i ref={barra} /></div>
      </div>
      {ficha ? <Ficha {...ficha} fechar={() => setFicha(null)} /> : null}
    </section>
  )
}

function Ficha({ id, foto, fechar }: { id: string; foto: string; fechar: () => void }) {
  const box = React.useRef<HTMLDialogElement>(null)
  React.useEffect(() => { box.current!.showModal() }, [])
  const s = todos.find((x) => x.id === id)
  return (
    <dialog className="cnl-dialog-box ficha-servico" ref={box} aria-labelledby="ficha-t" onClose={fechar} onMouseDown={(e) => e.target === box.current && box.current.close()}>
      <button type="button" className="cnl-dialog-close" aria-label="Fechar" onClick={() => box.current!.close()}><Icon name="x" size={18} /></button>
      {s ? (
        <>
          <img className="ficha-foto" src={asset((foto === "represa" ? "video/" : "fotos/") + foto + ".webp")} alt="" />
          <div className="ficha-in">
            <h2 id="ficha-t">{s.nome}</h2>
            <p>{s.texto}</p>
            <dl><dt>Quando é preciso</dt><dd>{s.quando}</dd><dt>O que você recebe</dt><dd>{s.recebe}</dd></dl>
            <a className="cnl-pill is-lg" href={zap(`Olá, gostaria de falar sobre ${s.nome}.`)} target="_blank" rel="noopener">Perguntar no WhatsApp</a>
          </div>
        </>
      ) : <Organismos />}
    </dialog>
  )
}

function Organismos() {
  const [i, setI] = React.useState(0)
  return (
    <div className="organismos">
      <h2 id="ficha-t">Os organismos que analisamos</h2>
      <div className="figura" key={i} dangerouslySetInnerHTML={{ __html: (vida as Record<string, string>)[seres[i].id] }} />
      <div className="cnl-chips" role="tablist" aria-label="Organismos">
        {seres.map((s, k) => (
          <button
            key={s.id} role="tab" id={"aba-" + s.id} aria-selected={k === i} aria-controls="ser" tabIndex={k === i ? 0 : -1} className="cnl-chip" onClick={() => setI(k)}
            onKeyDown={(e) => {
              const j = nextIndex(i, e.key, seres.length)
              if (j === i) return
              e.preventDefault()
              setI(j)
              ;(e.currentTarget.parentElement!.children[j] as HTMLElement).focus()
            }}
          >{s.nome}</button>
        ))}
      </div>
      <p id="ser" role="tabpanel" aria-labelledby={"aba-" + seres[i].id}>{seres[i].texto}</p>
    </div>
  )
}
