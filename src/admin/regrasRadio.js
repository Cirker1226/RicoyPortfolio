// Regras do Rádio: usadas pela tela do editor e pelo servidor que salva
import { gerarJson, limpar, linkValido, nomeRepetido, textoValido } from './regrasGerais.js'

// nomes do Bootstrap Icons (https://icons.getbootstrap.com)
export const ICONES = [
  'linkedin', 'github', 'envelope', 'discord', 'instagram', 'whatsapp', 'telegram', 'youtube',
  'tiktok', 'twitch', 'twitter-x', 'steam', 'medium', 'stack-overflow', 'telephone', 'globe',
]

export const ACOES = [
  { id: 'abrir', nome: 'Abrir um link' },
  { id: 'copiar', nome: 'Copiar o texto' },
]

export const MAXIMO_DE_CANAIS = 9

export function erroDoCanal(canal) {
  if (!textoValido(canal?.nome, 20)) {
    return 'Escreva o nome do canal, com até 20 letras.'
  }
  if (!ICONES.includes(canal.icone)) {
    return 'Escolha um ícone.'
  }
  if (!ACOES.some((a) => a.id === canal.acao)) {
    return 'Escolha o que o botão faz.'
  }
  if (!textoValido(canal.texto, 80)) {
    return 'Escreva o texto do canal, com até 80 letras.'
  }
  if (canal.acao === 'abrir' && !linkValido(canal.link)) {
    return 'O link precisa começar com https://'
  }
  if (typeof canal.frequencia !== 'number' || !(canal.frequencia >= 88 && canal.frequencia <= 108)) {
    return 'A frequência precisa ser de 88 a 108.'
  }
  return ''
}

export function erroDaLista(radio) {
  if (!textoValido(radio?.chamada, 30) || !textoValido(radio.destaque, 20)) {
    return 'Preencha a chamada (até 30 letras) e o destaque (até 20).'
  }
  if (!textoValido(radio.subtitulo, 250)) {
    return 'Escreva o texto do topo, com até 250 letras.'
  }
  const canais = radio.canais
  if (!Array.isArray(canais) || canais.length === 0 || canais.length > MAXIMO_DE_CANAIS) {
    return `Precisa ter de 1 a ${MAXIMO_DE_CANAIS} canais.`
  }
  for (const canal of canais) {
    const erro = erroDoCanal(canal)
    if (erro !== '') {
      return erro
    }
  }
  const repetido = nomeRepetido(canais)
  return repetido === '' ? '' : `"${repetido}" está repetido.`
}

export function textoDoArquivo(radio) {
  return gerarJson({
    chamada: limpar(radio.chamada),
    destaque: limpar(radio.destaque),
    subtitulo: limpar(radio.subtitulo),
    canais: radio.canais.map((c) => ({
      nome: limpar(c.nome),
      icone: c.icone,
      frequencia: Math.round(c.frequencia * 10) / 10,
      acao: c.acao,
      texto: limpar(c.texto),
      link: c.acao === 'abrir' ? c.link : '',
    })),
  })
}
