// Regras dos filtros criados no editor: valem para os projetos e para os troféus.
// O filtro é { nome, cor }, e cada projeto ou troféu guarda os nomes dos filtros dele.
import { corValida, limpar, nomeRepetido, textoValido } from './regrasGerais.js'

const MAXIMO_DE_FILTROS = 8

// "prontos" são os filtros que já vêm com o site; um novo não pode ter o mesmo nome
export function erroDoFiltro(filtro, prontos) {
  if (!textoValido(filtro?.nome, 20)) {
    return 'Escreva o nome do filtro, com até 20 letras.'
  }
  const nome = filtro.nome.trim().toLowerCase()
  if (nome === 'todos' || prontos.some((p) => p.id === nome || p.nome.toLowerCase() === nome)) {
    return `O filtro "${filtro.nome}" já existe.`
  }
  if (!corValida(filtro.cor)) {
    return 'Escolha a cor.'
  }
  return ''
}

// confere os filtros criados e se cada item só usa filtros que existem
export function erroDosFiltros({ filtros, lista }, prontos) {
  if (!Array.isArray(filtros) || filtros.length > MAXIMO_DE_FILTROS) {
    return `Dá para criar até ${MAXIMO_DE_FILTROS} filtros.`
  }
  for (const filtro of filtros) {
    const erro = erroDoFiltro(filtro, prontos)
    if (erro !== '') {
      return erro
    }
  }
  const repetido = nomeRepetido(filtros)
  if (repetido !== '') {
    return `O filtro "${repetido}" já existe.`
  }
  const nomes = filtros.map((f) => f.nome)
  for (const { filtros: usados } of lista) {
    if (!Array.isArray(usados) || new Set(usados).size !== usados.length || !usados.every((u) => nomes.includes(u))) {
      return 'Marque os filtros de novo.'
    }
  }
  return ''
}

export function limparFiltros(filtros) {
  return filtros.map((f) => ({ nome: limpar(f.nome), cor: f.cor }))
}
