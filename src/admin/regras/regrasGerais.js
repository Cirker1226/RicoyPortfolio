export function textoValido(texto, maximo) {
  return typeof texto === 'string' && texto.trim() !== '' && texto.length <= maximo
}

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

export function fotoValida(foto, pasta) {
  return typeof foto === 'string' && foto.startsWith(`${pasta}/`) && /^[a-z]+\/[a-z0-9-]{1,80}\.(webp|jpg)$/.test(foto)
}

export function corValida(cor) {
  return typeof cor === 'string' && /^#[0-9a-f]{6}$/.test(cor)
}

export function limpar(texto) {
  return texto.replace(/\s+/g, ' ').trim()
}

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
