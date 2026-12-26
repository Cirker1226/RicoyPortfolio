// Conferências usadas pelas regras de todas as telas

export function textoValido(texto, maximo) {
  return typeof texto === 'string' && texto.trim() !== '' && texto.length <= maximo
}

// lista de textos sem repetir, com pelo menos um
export function textosValidos(textos, quantos, maximo) {
  return (
    Array.isArray(textos) &&
    textos.length > 0 &&
    textos.length <= quantos &&
    textos.every((t) => textoValido(t, maximo)) &&
    new Set(textos).size === textos.length
  )
}

export function linkValido(link) {
  return typeof link === 'string' && link.length <= 300 && /^https:\/\/[^\s/]+\.[^\s]+$/.test(link)
}

// ex.: 'garagem/gamerzone.webp' (cada tela só mexe na pasta dela)
export function fotoValida(foto, pasta) {
  return typeof foto === 'string' && foto.startsWith(`${pasta}/`) && /^[a-z]+\/[a-z0-9-]{1,80}\.(webp|jpg)$/.test(foto)
}

// ex.: '#a64dff' (é assim que o seletor de cor do navegador devolve)
export function corValida(cor) {
  return typeof cor === 'string' && /^#[0-9a-f]{6}$/.test(cor)
}

// tira espaços e quebras de linha sobrando
export function limpar(texto) {
  return texto.replace(/\s+/g, ' ').trim()
}

// devolve o nome repetido, ou ''
export function nomeRepetido(lista) {
  const nomes = []
  for (const item of lista) {
    const nome = item.nome.trim().toLowerCase()
    if (nomes.includes(nome)) {
      return item.nome
    }
    nomes.push(nome)
  }
  return ''
}

export function gerarJson(dados) {
  return JSON.stringify(dados, null, 2) + '\n'
}
