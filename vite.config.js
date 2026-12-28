import { defineConfig } from 'vite'

const paginas = ['index', 'servicos', 'como-trabalhamos', 'clientes', 'rafael-resck', 'contato']
const menu = [
  ['servicos', 'Serviços'],
  ['como-trabalhamos', 'Como trabalhamos'],
  ['clientes', 'Clientes'],
  ['rafael-resck', 'Rafael Resck'],
  ['contato', 'Contato'],
]

// cabeçalho e rodapé ficam num lugar só; as páginas trazem apenas o marcador
const links = (atual) =>
  menu.map(([p, nome]) => `<a href="/${p}.html"${p === atual ? ' aria-current="page"' : ''}>${nome}</a>`).join('')

const topo = (atual) => `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
  <header class="topo">
    <a href="/" class="marca"><img src="/logo-ryma-branca.png" alt="Ryma Recursos Hídricos, página inicial" width="589" height="165"></a>
    <nav aria-label="Principal">${links(atual)}</nav>
    <a class="botao" href="https://wa.me/5531992950355" target="_blank" rel="noopener">WhatsApp</a>
    <details class="menu"><summary>Menu</summary><nav aria-label="Menu">${links(atual)}</nav></details>
  </header>`

const rodape = `<footer>
    <a href="/"><img src="/logo-ryma-branca.png" alt="Ryma Recursos Hídricos" width="589" height="165" loading="lazy"></a>
    <nav aria-label="Rodapé">${links()}</nav>
    <p><a href="tel:+5531992950355">(31) 99295-0355</a><br><a href="mailto:contato@rymaambiental.com.br">contato@rymaambiental.com.br</a><br>Nova Lima, MG</p>
  </footer>`

const partes = {
  name: 'partes',
  transformIndexHtml: {
    order: 'pre',
    handler: (html, { path }) =>
      html.replace('<!-- topo -->', topo(path.replace(/^\/|\.html$/g, ''))).replace('<!-- rodape -->', rodape),
  },
}

export default defineConfig({
  plugins: [partes],
  build: { rollupOptions: { input: paginas.map((p) => `${p}.html`) } },
})
