// Regras da Ficha do Piloto: usadas pela tela do editor e pelo servidor que salva
import { fotoValida, gerarJson, limpar, nomeRepetido, textoValido } from './regrasGerais.js'

// a foto que veio com o site, fora das pastas do editor
const FOTO_ORIGINAL = 'image.png'

// os campos de texto, na ordem da tela
export const CAMPOS = [
  { id: 'subtitulo', nome: 'Frase do topo', maximo: 200 },
  { id: 'equipe', nome: 'Equipe', maximo: 40 },
  { id: 'categoria', nome: 'Categoria', maximo: 40 },
  { id: 'tecnico', nome: 'Técnico', maximo: 50 },
  { id: 'cidade', nome: 'Cidade', maximo: 40 },
  { id: 'estado', nome: 'Estado', maximo: 2 },
  { id: 'status', nome: 'Status', maximo: 50 },
  { id: 'bio', nome: 'Sobre você', maximo: 1200, linhas: 9 },
]

// de onde vem cada número da ficha: escrito à mão ou contado pelo site
export const CONTAGENS = [
  { id: '', nome: 'Eu escrevo' },
  { id: 'equipes', nome: 'Contar as equipes' },
  { id: 'projetos', nome: 'Contar os projetos' },
]

export const MAXIMO_DE_NUMEROS = 6

export function erroDoNumero(numero) {
  if (!textoValido(numero?.nome, 40)) {
    return 'Escreva o texto que aparece embaixo do número, com até 40 letras.'
  }
  if (!CONTAGENS.some((c) => c.id === numero.conta)) {
    return 'Escolha de onde vem o número.'
  }
  if (numero.conta === '' && !textoValido(numero.valor, 8)) {
    return 'Escreva o número, com até 8 letras.'
  }
  return ''
}

// a lista pode ficar vazia: aí a ficha não mostra nenhum
function erroDosNumeros(numeros) {
  if (!Array.isArray(numeros) || numeros.length > MAXIMO_DE_NUMEROS) {
    return `Dá para ter até ${MAXIMO_DE_NUMEROS} números.`
  }
  for (const numero of numeros) {
    const erro = erroDoNumero(numero)
    if (erro !== '') {
      return erro
    }
  }
  const repetido = nomeRepetido(numeros)
  return repetido === '' ? '' : `O número "${repetido}" está repetido.`
}

export function erroDaLista(piloto) {
  for (const campo of CAMPOS) {
    if (!textoValido(piloto?.[campo.id], campo.maximo)) {
      return `Preencha "${campo.nome}", com até ${campo.maximo} letras.`
    }
  }
  if (piloto.foto !== FOTO_ORIGINAL && !fotoValida(piloto.foto, 'piloto')) {
    return 'Escolha a foto de novo.'
  }
  return erroDosNumeros(piloto.numeros)
}

// a foto original não entra: ela nunca é enviada nem apagada pelo editor
export function fotosDaLista(piloto) {
  return piloto.foto === FOTO_ORIGINAL ? [] : [piloto.foto]
}

export function textoDoArquivo(piloto) {
  const limpo = {
    foto: piloto.foto,
    numeros: piloto.numeros.map((n) => ({
      nome: limpar(n.nome),
      conta: n.conta,
      valor: n.conta === '' ? limpar(n.valor) : '',
    })),
  }
  for (const campo of CAMPOS) {
    limpo[campo.id] = limpar(piloto[campo.id])
  }
  return gerarJson(limpo)
}
