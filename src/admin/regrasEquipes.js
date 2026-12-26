// Regras das equipes: usadas pela tela do editor e pelo servidor que salva
import { corValida, gerarJson, limpar, nomeRepetido, textoValido, textosValidos } from './regrasGerais.js'

// na ordem em que aparecem no site
export const TIPOS_DE_EQUIPE = [
  { id: 'trabalho', nome: 'Equipes' },
  { id: 'academia', nome: 'Academia' },
]

const CAMPOS = [
  { id: 'nome', nome: 'Nome', maximo: 50 },
  { id: 'sigla', nome: 'Sigla', maximo: 4 },
  { id: 'cargo', nome: 'Cargo ou curso', maximo: 70 },
  { id: 'local', nome: 'Local', maximo: 40 },
  { id: 'modelo', nome: 'Modelo', maximo: 30 },
  { id: 'periodo', nome: 'Quando', maximo: 80 },
]

export function erroDaEquipe(equipe) {
  if (!TIPOS_DE_EQUIPE.some((t) => t.id === equipe?.tipo)) {
    return 'Escolha se é equipe ou academia.'
  }
  for (const campo of CAMPOS) {
    if (!textoValido(equipe[campo.id], campo.maximo)) {
      return `Preencha "${campo.nome}", com até ${campo.maximo} letras.`
    }
  }
  if (!corValida(equipe.cor)) {
    return 'Escolha a cor.'
  }
  if (typeof equipe.atual !== 'boolean' || typeof equipe.mostrarPeriodo !== 'boolean') {
    return 'Marque a situação de novo.'
  }
  if (!textosValidos(equipe.feitos, 8, 120)) {
    return 'Escreva de 1 a 8 atividades, uma por linha, sem repetir, com até 120 letras cada.'
  }
  return ''
}

export function erroDaLista(lista) {
  if (!Array.isArray(lista) || lista.length === 0) {
    return 'A lista de equipes está vazia.'
  }
  for (const equipe of lista) {
    const erro = erroDaEquipe(equipe)
    if (erro !== '') {
      return erro
    }
  }
  const repetido = nomeRepetido(lista)
  return repetido === '' ? '' : `"${repetido}" está repetido.`
}

export function textoDoArquivo(lista) {
  return gerarJson(
    lista.map((e) => ({
      tipo: e.tipo,
      nome: limpar(e.nome),
      sigla: limpar(e.sigla),
      cor: e.cor,
      local: limpar(e.local),
      modelo: limpar(e.modelo),
      cargo: limpar(e.cargo),
      periodo: limpar(e.periodo),
      mostrarPeriodo: e.mostrarPeriodo,
      atual: e.atual,
      feitos: e.feitos.map(limpar),
    }))
  )
}
