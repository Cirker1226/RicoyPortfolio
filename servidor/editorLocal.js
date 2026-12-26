import { readFile, writeFile } from 'node:fs/promises'
import { erroDaLista, textoDoArquivo } from '../src/admin/regrasTrofeus.js'

const ARQUIVO = new URL('../src/data/Trofeus.json', import.meta.url)
const TAMANHO_MAXIMO = 200_000

function responder(res, codigo, dados) {
  res.statusCode = codigo
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(dados))
}

async function lerCorpo(req) {
  const partes = []
  let tamanho = 0
  for await (const parte of req) {
    tamanho += parte.length
    if (tamanho > TAMANHO_MAXIMO) {
      throw new Error('Arquivo grande demais.')
    }
    partes.push(parte)
  }
  return JSON.parse(Buffer.concat(partes).toString('utf8'))
}

// só aceita pedidos feitos neste computador e pela própria página do editor
function pedidoPermitido(req) {
  const ip = req.socket.remoteAddress
  const local = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1'
  const origem = req.headers.origin
  return local && (!origem || new URL(origem).host === req.headers.host)
}

async function atender(req, res) {
  if (!pedidoPermitido(req)) {
    return responder(res, 403, { erro: 'O editor local só funciona neste computador.' })
  }
  // "local" avisa a tela que aqui não tem login e que salvar não publica
  if (req.method === 'GET') {
    return responder(res, 200, { lista: JSON.parse(await readFile(ARQUIVO, 'utf8')), versao: '', local: true })
  }
  if (req.method === 'PUT' && req.headers['content-type'] === 'application/json') {
    let lista
    try {
      lista = (await lerCorpo(req)).lista
    } catch {
      return responder(res, 400, { erro: 'Não consegui ler os dados enviados.' })
    }
    const erro = erroDaLista(lista)
    if (erro !== '') {
      return responder(res, 400, { erro })
    }
    const texto = textoDoArquivo(lista)
    await writeFile(ARQUIVO, texto)
    return responder(res, 200, { lista: JSON.parse(texto), versao: '', local: true })
  }
  return responder(res, 405, { erro: 'Pedido não aceito.' })
}

// plugin do Vite: só existe no "npm run dev", nunca vai para o site publicado
export default function editorLocal() {
  return {
    name: 'editor-local',
    apply: 'serve',
    configureServer(servidor) {
      servidor.middlewares.use('/api/editor', (req, res) => {
        atender(req, res).catch(() => responder(res, 500, { erro: 'Não consegui salvar o arquivo.' }))
      })
    },
  }
}
