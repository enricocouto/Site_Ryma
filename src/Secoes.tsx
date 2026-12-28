import * as React from "react"
import { gsap, asset, Icon, useIso, useReduced, isEmail } from "./base"
import { Janela } from "./Janela"
import { clientes, setores, servicos, zap, EMAIL } from "./dados"
import type { Item } from "./Nav"

type Ir = (href: string | undefined, e?: React.MouseEvent) => void

export function Clientes() {
  const [aberto, setAberto] = React.useState(false)
  const [f, setF] = React.useState("todos")
  const grade = React.useRef<HTMLUListElement>(null)
  const reduced = useReduced()
  const antes = React.useRef<Map<string, DOMRect>>(new Map())
  const medir = () => new Map([...(grade.current?.children || [])].map((el) => [(el as HTMLElement).dataset.k!, el.getBoundingClientRect()]))
  const trocar = (id: string) => { antes.current = medir(); setF(id) }
  // as logos deslizam para o novo lugar
  useIso(() => {
    if (reduced || !antes.current.size) return
    for (const el of [...grade.current!.children] as HTMLElement[]) {
      const a = antes.current.get(el.dataset.k!)
      const b = el.getBoundingClientRect()
      if (a) gsap.fromTo(el, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: 0.6, ease: "expo.out" })
      else gsap.fromTo(el, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, ease: "expo.out" })
    }
  }, [f])
  return (
    <section className="clientes" data-sec="clientes">
      <h2 className="cnl-h2" data-reveal="">{clientes.length} clientes em cinco setores</h2>
      <div className="correnteza" aria-hidden={aberto}>
        {[0, 1, 2].map((k) => {
          const linha = clientes.filter((_, n) => n % 3 === k)
          return (
            <div className="corrente" key={k} style={{ "--n": linha.length } as React.CSSProperties}>
              {[0, 1].map((c) => <ul key={c} aria-hidden={c === 1}>{linha.map((x) => <li key={x.src}><img src={asset(x.src)} alt={c ? "" : x.nome} loading="lazy" /></li>)}</ul>)}
            </div>
          )
        })}
      </div>
      <button className="cnl-pill is-lg ver-todos" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>{aberto ? "Fechar a lista" : "Ver a lista por setor"}</button>
      {aberto ? (
        <>
          <div className="filtros" role="group" aria-label="Filtrar clientes por setor">
            {setores.map((s) => <button key={s.id} className="cnl-chip" aria-pressed={s.id === f} onClick={() => trocar(s.id)}>{s.nome} <small>{s.n}</small></button>)}
          </div>
          <ul className="quadro" ref={grade}>
            {clientes.filter((c) => f === "todos" || c.setor === f).map((c) => <li key={c.src} data-k={c.src}><img src={asset(c.src)} alt={c.nome} loading="lazy" /></li>)}
          </ul>
        </>
      ) : null}
    </section>
  )
}

export function Contato({ escrever }: { escrever: () => void }) {
  return (
    <section className="cnl-cta" data-sec="contato">
      <Janela className="cnl-cta-vista" videos={["entardecer"]}>
        <div className="cnl-cta-in">
          <h2 className="cnl-h2" data-reveal="">O que a sua água<br />está escondendo?</h2>
          <div className="acoes" data-reveal="">
            <a className="cnl-pill is-lg is-light" href={zap("Olá, gostaria de falar com a Ryma sobre um projeto.")} target="_blank" rel="noopener">Chamar no WhatsApp</a>
            <button className="cnl-pill is-lg vidro-btn" onClick={escrever}>Escrever uma mensagem</button>
          </div>
          <address>
            <a href={zap()} target="_blank" rel="noopener"><span>WhatsApp</span>(31) 99295-0355</a>
            <a href="tel:+553135820353"><span>Telefone</span>(31) 3582-0353</a>
            <a href={"mailto:" + EMAIL}><span>Email</span>{EMAIL}</a>
            <p><span>Endereço</span>Rua Mares de Montanhas, 2445, Vale dos Cristais, Nova Lima, MG</p>
          </address>
        </div>
      </Janela>
    </section>
  )
}

export function Rodape({ nav, ir }: { nav: Item[]; ir: Ir }) {
  return (
    <footer className="cnl-foot">
      <div className="cnl-foot-top">
        <div className="cnl-foot-brand"><img src={asset("logo-ryma.png")} alt="Ryma Recursos Hídricos" width="589" height="165" /><p>Limnologia e qualidade das águas para os setores elétrico, de mineração e sucroenergético.</p></div>
        <div className="cnl-foot-col"><h3>Site</h3><ul>{nav.map((l) => <li key={l.label}><a href={l.href} onClick={(e) => ir(l.href, e)}>{l.label}</a></li>)}</ul></div>
        <div className="cnl-foot-col"><h3>Serviços</h3><ul>{servicos.map((g) => <li key={g.id}><a href="#servicos" onClick={(e) => ir("#servicos", e)}>{g.nome}</a></li>)}</ul></div>
        <div className="cnl-foot-col"><h3>Contato</h3><ul><li><a href={zap()} target="_blank" rel="noopener">(31) 99295-0355</a></li><li><a href="tel:+553135820353">(31) 3582-0353</a></li><li><a href={"mailto:" + EMAIL}>{EMAIL}</a></li><li>Nova Lima, MG</li></ul></div>
      </div>
      <div className="cnl-foot-word" aria-hidden="true"><span data-foot-word="">Ryma</span></div>
      <div className="cnl-foot-bottom"><span>© {new Date().getFullYear()} Ryma Recursos Hídricos</span><span>Mapa da Pampulha: Resck, Bezerra Neto e Pinto-Coelho, 2007, CC BY 4.0. Algas, mexilhões e plantas: imagens em 3D.</span></div>
    </footer>
  )
}

export function Mensagem({ fechar }: { fechar: () => void }) {
  const [f, setF] = React.useState({ nome: "", empresa: "", email: "", telefone: "", servico: "", mensagem: "" })
  const [tentou, setTentou] = React.useState(false)
  const box = React.useRef<HTMLDialogElement>(null)
  React.useEffect(() => { box.current!.showModal() }, [])
  const ruim = { nome: !f.nome.trim(), email: !!f.email && !isEmail(f.email), mensagem: !f.mensagem.trim() && !f.servico }
  const invalido = ruim.nome || ruim.email || ruim.mensagem
  const texto = `Olá, sou ${f.nome.trim()}${f.empresa.trim() ? `, da ${f.empresa.trim()}` : ""}.${f.servico ? ` Tenho interesse em: ${f.servico}.` : ""}${f.mensagem.trim() ? `\n${f.mensagem.trim()}` : ""}${f.email.trim() ? `\nEmail: ${f.email.trim()}` : ""}${f.telefone.trim() ? `\nTelefone: ${f.telefone.trim()}` : ""}`
  const barrar = (e: React.MouseEvent) => { if (invalido) { e.preventDefault(); setTentou(true); requestAnimationFrame(() => (box.current?.querySelector("[aria-invalid=true]") as HTMLElement | null)?.focus()) } }
  const campo = (k: keyof typeof f) => ({ id: "m-" + k, name: k, value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value })) })
  return (
    <dialog className="cnl-dialog-box" ref={box} aria-labelledby="m-t" onClose={fechar} onMouseDown={(e) => e.target === box.current && box.current.close()}>
      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <button type="button" className="cnl-dialog-close" aria-label="Fechar" onClick={() => box.current!.close()}><Icon name="x" size={18} /></button>
        <h2 id="m-t">Escreva para a Ryma</h2>
        <div className="cnl-fields">
          <label className={"cnl-field" + (tentou && ruim.nome ? " is-bad" : "")}>Nome<input {...campo("nome")} autoComplete="name" aria-invalid={tentou && ruim.nome} />{tentou && ruim.nome ? <em>Escreva seu nome</em> : null}</label>
          <label className="cnl-field">Empresa<input {...campo("empresa")} autoComplete="organization" /></label>
          <label className={"cnl-field" + (tentou && ruim.email ? " is-bad" : "")}>Email<input type="email" {...campo("email")} autoComplete="email" aria-invalid={tentou && ruim.email} />{tentou && ruim.email ? <em>Confira o email</em> : null}</label>
          <label className="cnl-field">Telefone<input type="tel" {...campo("telefone")} autoComplete="tel" /></label>
          <label className="cnl-field is-wide">Serviço<select {...campo("servico")}><option value="">Ainda não sei</option>{servicos.map((g) => <optgroup key={g.id} label={g.nome}>{g.itens.map((i) => <option key={i.id}>{i.nome}</option>)}</optgroup>)}</select></label>
          <label className={"cnl-field is-wide" + (tentou && ruim.mensagem ? " is-bad" : "")}>Mensagem<textarea {...campo("mensagem")} rows={4} placeholder="O que está acontecendo, onde e para quando" aria-invalid={tentou && ruim.mensagem} />{tentou && ruim.mensagem ? <em>Escreva a mensagem ou escolha um serviço</em> : null}</label>
        </div>
        <div className="cnl-dialog-foot">
          <a className="cnl-pill is-lg" href={zap(texto)} target="_blank" rel="noopener" onClick={barrar}>Enviar pelo WhatsApp</a>
          <a className="por-email" href={`mailto:${EMAIL}?subject=${encodeURIComponent("Contato pelo site")}&body=${encodeURIComponent(texto)}`} onClick={barrar}>Enviar por email</a>
        </div>
      </form>
    </dialog>
  )
}
