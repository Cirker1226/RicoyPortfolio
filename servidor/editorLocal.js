import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { Aviso, TAMANHO_MAXIMO, acharTipo, conferirEnvio } from './tipos.js'

const RAIZ = new URL('../', import.meta.url)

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
      throw new Aviso(413, 'Fotos demais de uma vez. Salve em partes.')
    }
    partes.push(parte)
  }
  try {
    return JSON.parse(Buffer.concat(partes).toString('utf8'))
  } catch {
    throw new Aviso(400, 'Não consegui ler os dados enviados.')
  }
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
    throw new Aviso(403, 'O editor local só funciona neste computador.')
  }
  const tipo = acharTipo(new URL(req.url, 'http://localhost').searchParams.get('acao'))
  if (!tipo) {
    throw new Aviso(405, 'Pedido não aceito.')
  }
  const arquivo = new URL(tipo.arquivo, RAIZ)
  const lista = JSON.parse(await readFile(arquivo, 'utf8'))

  // "local" avisa a tela que aqui não tem login e que salvar não publica
  if (req.method === 'GET') {
    return responder(res, 200, { lista, versao: '', local: true })
  }
  if (req.method === 'PUT' && req.headers['content-type'] === 'application/json') {
    const { texto, fotos } = conferirEnvio(tipo, await lerCorpo(req), lista)
    // as fotos que sobraram ficam na pasta: aqui ainda não tem o histórico do Git para recuperar
    for (const foto of fotos) {
      const destino = new URL(`public/${foto.nome}`, RAIZ)
      await mkdir(new URL('.', destino), { recursive: true })
      await writeFile(destino, foto.bytes)
    }
    await writeFile(arquivo, texto)
    return responder(res, 200, { lista: JSON.parse(texto), versao: '', local: true })
  }
  throw new Aviso(405, 'Pedido não aceito.')
}

// plugin do Vite: só existe no "npm run dev", nunca vai para o site publicado
export default function editorLocal() {
  return {
    name: 'editor-local',
    apply: 'serve',
    configureServer(servidor) {
      servidor.middlewares.use('/api/editor', (req, res) => {
        atender(req, res).catch((erro) => {
          if (erro instanceof Aviso) {
            return responder(res, erro.codigo, { erro: erro.message })
          }
          return responder(res, 500, { erro: 'Não consegui salvar o arquivo.' })
        })
      })
    },
  }
}
