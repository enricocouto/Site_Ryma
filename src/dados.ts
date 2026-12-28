import json from "./dados.json"

export const { clientes, setores, servicos, seres } = json

export const zap = (texto = "") => "https://wa.me/5531992950355" + (texto ? "?text=" + encodeURIComponent(texto) : "")
export const EMAIL = "contato@rymaambiental.com.br"

const url = import.meta.glob<string>("./assets/empresas/*.webp", { eager: true, query: "?url", import: "default" })
// dentro de uma página isolada o navegador pode negar a imagem ao WebGL; aí ela vem embutida
const embutida = import.meta.glob<string>("./assets/empresas/*.webp", { query: "?inline", import: "default" })
const foto = (n: string) => ({ image: url[`./assets/empresas/${n}.webp`], reserva: embutida[`./assets/empresas/${n}.webp`] })

// o carrossel da primeira tela: uma informação principal por empresa
export const empresas = [
  { ...foto("vale"), kicker: "Mineração", title: "Vale", caption: "A maior mineradora do Brasil e líder mundial em minério de ferro." },
  { ...foto("cemig"), kicker: "Energia", title: "Cemig", caption: "A maior distribuidora de energia do Brasil, com 9,5 milhões de clientes em Minas." },
  { ...foto("renova"), kicker: "Reparação ambiental", title: "Fundação Renova", caption: "Conduziu a reparação da bacia do Rio Doce depois do rompimento em Mariana." },
  { ...foto("prefeitura-bh"), kicker: "Poder público", title: "Prefeitura de Belo Horizonte", caption: "Administra a capital mineira, a cidade da Lagoa da Pampulha, com 2,4 milhões de habitantes." },
  { ...foto("governo-de-minas"), kicker: "Poder público", title: "Governo de Minas", caption: "Administra o segundo estado mais populoso do Brasil, com 21 milhões de habitantes." },
  { ...foto("biosev"), kicker: "Sucroenergético", title: "Biosev", caption: "Era a segunda maior empresa de cana e etanol do país quando a Raízen a comprou, em 2021." },
  { ...foto("queiroz-galvao"), kicker: "Energia", title: "Queiroz Galvão Energia", caption: "Geradora de energia renovável que deu origem à atual Ibitu Energia." },
  { ...foto("biodiversitas"), kicker: "Conservação", title: "Biodiversitas", caption: "A fundação que publicou o livro vermelho da fauna ameaçada de Minas Gerais." },
  { ...foto("afluente"), kicker: "Energia", title: "Afluente", caption: "Gera energia em usinas hidrelétricas nos rios do oeste da Bahia." },
  { ...foto("goias-sul"), kicker: "Energia", title: "Goiás Sul", caption: "Gera 48 MW em usinas hidrelétricas no rio Veríssimo, em Goiás." },
  { ...foto("labfert"), kicker: "Laboratório", title: "Labfert Análises", caption: "Laboratório de Uberaba que analisa água e fertilizantes." },
]
