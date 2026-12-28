import * as React from "react"
import { asset, useReduced } from "./base"
import { Video } from "./Janela"

const ETAPAS = [
  { nome: "Planejamento", texto: "Onde medir, quando e por quê.", video: "rio-alto" },
  { nome: "Campo", texto: "De barco, coletamos água, sedimento e organismos.", foto: "barco" },
  { nome: "Análise", texto: "No laboratório, a amostra é comparada com a norma.", video: "analise" },
  { nome: "Laudo", texto: "O que encontramos, o que significa e o que fazer.", foto: "relevo" },
]

export function Processo() {
  const [i, setI] = React.useState(0)
  const [solto, setSolto] = React.useState(true)
  const box = React.useRef<HTMLDivElement>(null)
  const reduced = useReduced()
  // avança sozinho enquanto está na tela e ninguém escolheu uma etapa
  React.useEffect(() => {
    if (reduced || !solto) return
    let t = 0
    const io = new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = window.setInterval(() => setI((k) => (k + 1) % ETAPAS.length), 3600) }, { threshold: 0.45 })
    io.observe(box.current!)
    return () => { io.disconnect(); clearInterval(t) }
  }, [reduced, solto])
  const abrir = (k: number) => { setSolto(false); setI(k) }
  return (
    <section className="processo" data-sec="processo">
      <h2 className="cnl-h2" data-reveal="">Da margem ao laudo</h2>
      <div className="etapas" ref={box}>
        {ETAPAS.map((e, k) => (
          <button key={e.nome} className="etapa" aria-pressed={k === i} onClick={() => abrir(k)} onPointerEnter={(ev) => ev.pointerType === "mouse" && abrir(k)}>
            {e.video ? <Video nome={e.video} ligado={k === i} className="sempre" /> : <img src={asset(`fotos/${e.foto}.webp`)} alt="" loading="lazy" />}
            <span className="etapa-in"><b>{e.nome}</b><span>{e.texto}</span></span>
          </button>
        ))}
      </div>
    </section>
  )
}
