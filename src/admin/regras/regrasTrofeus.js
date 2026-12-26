import { erroDosFiltros, limparFiltros } from './regrasFiltros.js'
import { gerarJson, limpar } from './regrasGerais.js'

export const MEDALHAS = [
  { id: 'ouro', nome: 'Ouro' },
  { id: 'prata', nome: 'Prata' },
  { id: 'bronze', nome: 'Bronze' },
  { id: 'futuro', nome: 'A conquistar' },
]

const ANO_MINIMO = 2000
const ANO_MAXIMO = 2100

export function erroDoTrofeu(trofeu) {
  if (typeof trofeu.tech !== 'string' || trofeu.tech.trim() === '') {
    return 'Escreva o nome da tecnologia.'
  }
  if (trofeu.tech.length > 30) {
    return 'O nome pode ter no máximo 30 letras.'
  }
  if (typeof trofeu.icone !== 'string' || !/^([a-z0-9]+(-[a-z]+)+)?$/.test(trofeu.icone)) {
    return 'Escolha um ícone da lista.'
  }
  if (!MEDALHAS.some((m) => m.id === trofeu.medalha)) {
    return 'Escolha uma medalha.'
  }
  if (!Number.isInteger(trofeu.ano) || trofeu.ano < ANO_MINIMO || trofeu.ano > ANO_MAXIMO) {
    return `O ano precisa estar entre ${ANO_MINIMO} e ${ANO_MAXIMO}.`
  }
  return ''
}

export function erroDaLista(dados) {
  const lista = dados?.lista
  if (!Array.isArray(lista) || lista.length === 0) {
    return 'A lista de troféus está vazia.'
  }
  const nomes = []
  for (const trofeu of lista) {
    const erro = trofeu ? erroDoTrofeu(trofeu) : 'Troféu inválido.'
    if (erro !== '') {
      return erro
    }
    const nome = trofeu.tech.trim().toLowerCase()
    if (nomes.includes(nome)) {
      return `"${trofeu.tech}" está repetido.`
    }
    nomes.push(nome)
  }
  return erroDosFiltros(dados, MEDALHAS)
}

export function ordenar(lista) {
  const ordenada = []
  for (const medalha of MEDALHAS) {
    for (const trofeu of lista) {
      if (trofeu.medalha === medalha.id) {
        ordenada.push(trofeu)
      }
    }
  }
  return ordenada
}

export function textoDoArquivo({ filtros, lista }) {
  const limpa = lista.map((t) => ({
    tech: t.tech.trim(),
    icone: t.icone,
    medalha: t.medalha,
    ano: t.ano,
    filtros: t.filtros.map(limpar),
  }))
  return gerarJson({ filtros: limparFiltros(filtros), lista: ordenar(limpa) })
}
