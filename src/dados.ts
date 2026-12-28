import json from "./dados.json"

export const { clientes, setores, servicos, seres } = json

export const zap = (texto = "") => "https://wa.me/5531992950355" + (texto ? "?text=" + encodeURIComponent(texto) : "")
export const EMAIL = "contato@rymaambiental.com.br"

// a primeira tela: situações que levam alguém a procurar a Ryma
export const cenas = [
  { label: "Algas", video: "Preciso saber se há risco.", alerta: "As algas tomaram conta do reservatório.", resposta: "Identificamos as espécies e contamos as cianobactérias, para saber se há risco e o que fazer.", link: "fitoplancton" },
  { label: "Licença", video: "E o prazo da condicionante?", alerta: "A licença pede monitoramento da água.", resposta: "Fazemos as campanhas de coleta, as análises e o relatório para o órgão ambiental.", link: "diagnostico" },
  { label: "Mexilhão", video: "Dá para conter o avanço?", alerta: "Apareceu mexilhão-dourado nas grades da usina.", resposta: "Monitoramos a presença e treinamos a equipe local para controlar o molusco.", link: "mexilhao" },
  { label: "Assoreamento", video: "Quanto volume ainda resta?", alerta: "O reservatório está perdendo volume.", resposta: "Medimos o fundo de barco, com ecobatímetro e GPS, e calculamos o volume que resta.", link: "batimetria" },
]
