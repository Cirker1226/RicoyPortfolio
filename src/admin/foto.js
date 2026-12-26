// Prepara a foto escolhida: diminui, converte e dá um nome novo.
// Redesenhar a foto também apaga os dados escondidos nela, como o local onde foi tirada.
const LARGURA_MAXIMA = 1280
const ALTURA_MAXIMA = 2400
const TAMANHO_BOM = 500_000

function gerar(tela, tipo, qualidade) {
  return new Promise((resolver) => tela.toBlob(resolver, tipo, qualidade))
}

function lerComoTexto(arquivo) {
  return new Promise((resolver, recusar) => {
    const leitor = new FileReader()
    leitor.onload = () => resolver(leitor.result)
    leitor.onerror = recusar
    leitor.readAsDataURL(arquivo)
  })
}

// devolve a foto pronta como 'data:image/webp;base64,...'
export async function prepararFoto(arquivo) {
  const foto = await createImageBitmap(arquivo)
  const escala = Math.min(1, LARGURA_MAXIMA / foto.width, ALTURA_MAXIMA / foto.height)
  const tela = document.createElement('canvas')
  tela.width = Math.max(1, Math.round(foto.width * escala))
  tela.height = Math.max(1, Math.round(foto.height * escala))
  const pincel = tela.getContext('2d')
  // fundo na cor do card, para as fotos com partes transparentes
  pincel.fillStyle = '#14141c'
  pincel.fillRect(0, 0, tela.width, tela.height)
  pincel.drawImage(foto, 0, 0, tela.width, tela.height)

  // o Safari (iPhone) não gera WebP e devolve PNG; nele a foto vira JPG
  let tipo = 'image/webp'
  let pronta = await gerar(tela, tipo, 0.82)
  if (pronta.type !== tipo) {
    tipo = 'image/jpeg'
    pronta = await gerar(tela, tipo, 0.82)
  }
  for (const qualidade of [0.65, 0.45]) {
    if (pronta.size > TAMANHO_BOM) {
      pronta = await gerar(tela, tipo, qualidade)
    }
  }
  return lerComoTexto(pronta)
}

// ('garagem', 'Meu Projeto') vira 'garagem/meu-projeto-mb2x9k7f3.webp'
// o final muda sempre, para o navegador não mostrar a foto antiga guardada
export function nomeDaFoto(pasta, titulo, foto) {
  const nome = titulo
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .trim()
    .replace(/[ -]+/g, '-')
  const final = foto.startsWith('data:image/webp') ? 'webp' : 'jpg'
  const sorteio = Math.random().toString(36).slice(2, 5)
  return `${pasta}/${nome || 'foto'}-${Date.now().toString(36)}${sorteio}.${final}`
}
