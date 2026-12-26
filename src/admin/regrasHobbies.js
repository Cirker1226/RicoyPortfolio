// Regras de Fora das Pistas: usadas pela tela do editor e pelo servidor que salva
import { fotoValida, gerarJson, limpar, textoValido, textosValidos } from './regrasGerais.js'

export const MAXIMO_DE_CARDS = 6
export const MAXIMO_DE_FOTOS = 6

export function erroDoHobby(hobby) {
  if (!textoValido(hobby?.titulo, 30)) {
    return 'Escreva o título, com até 30 letras.'
  }
  if (!textoValido(hobby.descricao, 250)) {
    return 'Escreva a descrição, com até 250 letras.'
  }
  if (!Array.isArray(hobby.fotos) || hobby.fotos.length === 0 || hobby.fotos.length > MAXIMO_DE_FOTOS) {
    return `Coloque de 1 a ${MAXIMO_DE_FOTOS} fotos.`
  }
  return ''
}

export function erroDaLista(hobbies) {
  if (!textoValido(hobbies?.subtitulo, 300)) {
    return 'Escreva a frase do topo, com até 300 letras.'
  }
  if (!Array.isArray(hobbies.lista) || hobbies.lista.length === 0 || hobbies.lista.length > MAXIMO_DE_CARDS) {
    return `Precisa ter de 1 a ${MAXIMO_DE_CARDS} cards.`
  }
  for (const hobby of hobbies.lista) {
    const erro = erroDoHobby(hobby)
    if (erro !== '') {
      return erro
    }
    if (!textosValidos(hobby.fotos, MAXIMO_DE_FOTOS, 100) || !hobby.fotos.every((foto) => fotoValida(foto, 'hobbies'))) {
      return 'Escolha as fotos de novo.'
    }
  }
  return ''
}

export function fotosDaLista(hobbies) {
  return hobbies.lista.flatMap((hobby) => hobby.fotos)
}

export function textoDoArquivo(hobbies) {
  return gerarJson({
    subtitulo: limpar(hobbies.subtitulo),
    lista: hobbies.lista.map((h) => ({ titulo: limpar(h.titulo), descricao: limpar(h.descricao), fotos: h.fotos })),
  })
}
