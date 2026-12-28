import * as React from "react"
import { Icon, nextIndex } from "./base"
import { Janela } from "./Janela"
import { servicos, seres, zap } from "./dados"
import { vida } from "./vida.js"

const VIDEOS = ["tubos", "microscopio", "vertedouro", "represa", "laboratorio"]
const todos = servicos.flatMap((g, gi) => g.itens.map((s) => ({ ...s, grupo: gi })))

export function Servicos({ aberto, abrir }: { aberto: string; abrir: (id: string) => void }) {
  const s = todos.find((x) => x.id === aberto) || todos[0]
  return (
    <section className="servicos" data-sec="servicos">
      <header className="cabeca">
        <h2 className="cnl-h2" data-reveal="">Do primeiro diagnóstico ao plano de manejo</h2>
        <p className="cnl-sec-text" data-reveal="">Doze serviços para quem precisa conhecer, licenciar ou recuperar um rio, lago ou reservatório.</p>
      </header>
      <div className="servicos-grade">
        <div className="servicos-lista">
          {servicos.map((g) => (
            <div key={g.id} data-reveal="">
              <h3>{g.nome}</h3>
              <ol className="cnl-steps">
                {g.itens.map((i) => {
                  const on = i.id === s.id
                  return (
                    <li key={i.id} data-sec={i.id} className={on ? "is-on" : ""}>
                      <span className="cnl-step-bar" aria-hidden="true"><i /></span>
                      <button className="cnl-step-btn" aria-expanded={on} onClick={() => abrir(i.id)}>{i.nome}<Icon name="chev" size={15} /></button>
                      <div className="cnl-step-body" {...(on ? {} : { inert: "" })}>
                        <div>
                          <p>{i.texto}</p>
                          <dl className="so-celular"><dt>Quando é preciso</dt><dd>{i.quando}</dd><dt>O que você recebe</dt><dd>{i.recebe}</dd></dl>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </div>
        <div className="servicos-janela">
          <Janela className="cnl-canvas-vista" videos={VIDEOS} ativo={s.grupo}>
            <div className="cnl-app ficha" key={s.id} aria-live="polite">
              <h4>{s.nome}</h4>
              <dl><dt>Quando é preciso</dt><dd>{s.quando}</dd><dt>O que você recebe</dt><dd>{s.recebe}</dd></dl>
              <a className="cnl-run" href={zap(`Olá, gostaria de falar sobre ${s.nome}.`)} target="_blank" rel="noopener">Perguntar sobre este serviço</a>
            </div>
          </Janela>
        </div>
      </div>
      <Organismos />
    </section>
  )
}

function Organismos() {
  const [i, setI] = React.useState(0)
  return (
    <aside className="organismos" data-reveal="">
      <div className="figura" key={i} dangerouslySetInnerHTML={{ __html: (vida as Record<string, string>)[seres[i].id] }} />
      <div>
        <h3>Os organismos que analisamos</h3>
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
    </aside>
  )
}
