import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto'

// Cookies criptografados: o navegador guarda, mas só o servidor consegue ler ou criar

function chave(segredo) {
  return Buffer.from(hkdfSync('sha256', segredo, '', 'editor-do-portfolio', 32))
}

// "tipo" separa os cookies: o do login não pode ser usado no lugar do da sessão
export function fechar(dados, tipo, segundos, segredo) {
  const iv = randomBytes(12)
  const cifra = createCipheriv('aes-256-gcm', chave(segredo), iv)
  const texto = JSON.stringify({ ...dados, tipo, vence: Date.now() + segundos * 1000 })
  const fechado = Buffer.concat([cifra.update(texto, 'utf8'), cifra.final()])
  return Buffer.concat([iv, cifra.getAuthTag(), fechado]).toString('base64url')
}

// devolve os dados, ou null se o cookie for falso, de outro tipo ou estiver vencido
export function abrir(texto, tipo, segredo) {
  try {
    const partes = Buffer.from(texto, 'base64url')
    const cifra = createDecipheriv('aes-256-gcm', chave(segredo), partes.subarray(0, 12), { authTagLength: 16 })
    cifra.setAuthTag(partes.subarray(12, 28))
    const dados = JSON.parse(Buffer.concat([cifra.update(partes.subarray(28)), cifra.final()]).toString('utf8'))
    return dados.tipo === tipo && dados.vence > Date.now() ? dados : null
  } catch {
    return null
  }
}
