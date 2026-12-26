import { createHash, randomBytes } from 'node:crypto'
import { abrir, fechar } from './sessao.js'
import { Aviso, TAMANHO_MAXIMO, acharTipo, conferirEnvio } from './tipos.js'

// Servidor do editor publicado: faz o login com o GitHub e transforma cada "Publicar" em um commit

const DONO = 137726710 // número da conta Cirker1226 no GitHub (não muda, mesmo se o nome mudar)
const REPOSITORIO = 'Cirker1226/RicoyPortfolio'
const RAMO = 'main'

const MUDOU = 'O portfólio foi alterado em outro lugar. Recarregue a página e refaça a mudança.'

const COOKIE_SESSAO = '__Host-editor'
const COOKIE_LOGIN = '__Host-editor-login'
const DEZ_MINUTOS = 10 * 60
const OITO_HORAS = 8 * 60 * 60 // é quanto dura a permissão que o GitHub dá

function json(codigo, dados) {
  return Response.json(dados, { status: codigo, headers: { 'Cache-Control': 'no-store' } })
}

function lerCookie(request, nome) {
  for (const parte of (request.headers.get('cookie') ?? '').split(';')) {
    const [chave, valor] = parte.trim().split('=')
    if (chave === nome) {
      return valor
    }
  }
  return ''
}

function textoCookie(nome, valor, segundos) {
  return `${nome}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Lax`
}

function redirecionar(endereco, cookies) {
  const headers = new Headers({ Location: endereco, 'Cache-Control': 'no-store' })
  for (const cookie of cookies) {
    headers.append('Set-Cookie', cookie)
  }
  return new Response(null, { status: 302, headers })
}

// os endereços só são trocados nos testes
export function criarEditor({
  clientId,
  segredo,
  site = 'https://ricoy-portfolio.vercel.app',
  github = 'https://github.com',
  api = 'https://api.github.com',
}) {
  function pedirAoGithub(caminho, token, opcoes = {}) {
    return fetch(`${api}${caminho}`, {
      ...opcoes,
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'editor-portfolio',
        'X-GitHub-Api-Version': '2026-03-10',
      },
    })
  }

  // 1ª parte do login: manda para o GitHub, com um código que só este navegador conhece
  function entrar() {
    const estado = randomBytes(32).toString('base64url')
    const verificador = randomBytes(32).toString('base64url')
    const endereco = new URL('/login/oauth/authorize', github)
    endereco.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: `${site}/api/editor`,
      state: estado,
      code_challenge: createHash('sha256').update(verificador).digest('base64url'),
      code_challenge_method: 'S256',
      allow_signup: 'false',
    })
    const cookie = fechar({ estado, verificador }, 'login', DEZ_MINUTOS, segredo)
    return redirecionar(endereco.href, [textoCookie(COOKIE_LOGIN, cookie, DEZ_MINUTOS)])
  }

  // 2ª parte: o GitHub devolve a pessoa para cá; confere se é a conta certa
  async function voltarDoGithub(request, busca) {
    const limpar = textoCookie(COOKIE_LOGIN, '', 0)
    const login = abrir(lerCookie(request, COOKIE_LOGIN), 'login', segredo)
    if (!login || !busca.get('code') || busca.get('state') !== login.estado) {
      return redirecionar(`${site}/admin?erro=login`, [limpar])
    }
    try {
      const resposta = await fetch(`${github}/login/oauth/access_token`, {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: segredo,
          code: busca.get('code'),
          redirect_uri: `${site}/api/editor`,
          code_verifier: login.verificador,
        }),
      })
      const { access_token: token } = await resposta.json()
      if (!token) {
        return redirecionar(`${site}/admin?erro=login`, [limpar])
      }
      const usuario = await pedirAoGithub('/user', token)
      if (!usuario.ok) {
        return redirecionar(`${site}/admin?erro=login`, [limpar])
      }
      if ((await usuario.json()).id !== DONO) {
        return redirecionar(`${site}/admin?erro=conta`, [limpar])
      }
      const sessao = fechar({ token }, 'sessao', OITO_HORAS, segredo)
      return redirecionar(`${site}/admin/trofeus`, [limpar, textoCookie(COOKIE_SESSAO, sessao, OITO_HORAS)])
    } catch {
      return redirecionar(`${site}/admin?erro=login`, [limpar])
    }
  }

  function exigirSessao(request) {
    const sessao = abrir(lerCookie(request, COOKIE_SESSAO), 'sessao', segredo)
    if (!sessao) {
      throw new Aviso(401, 'Entre com o GitHub para continuar.')
    }
    return sessao.token
  }

  // traduz as respostas de erro do GitHub
  function conferir(resposta) {
    if (resposta.ok) {
      return
    }
    if (resposta.status === 401) {
      throw new Aviso(401, 'Seu login venceu. Entre de novo.')
    }
    if (resposta.status === 409) {
      throw new Aviso(409, MUDOU)
    }
    if (resposta.status === 403 || resposta.status === 404) {
      throw new Aviso(403, 'O GitHub não autorizou. Confira se o app está instalado no repositório do portfólio.')
    }
    throw new Aviso(502, 'O GitHub não respondeu como esperado. Tente de novo daqui a pouco.')
  }

  // pede algo do repositório e já devolve a resposta conferida
  async function repositorio(caminho, token, method, dados) {
    const resposta = await pedirAoGithub(`/repos/${REPOSITORIO}${caminho}`, token, {
      method,
      body: dados && JSON.stringify(dados),
    })
    conferir(resposta)
    return resposta.json()
  }

  // "versao" identifica o arquivo lido: na hora de publicar, dá para saber se ele já mudou
  async function lerArquivo(tipo, token, ref) {
    const arquivo = await repositorio(`/contents/${tipo.arquivo}?ref=${ref}`, token, 'GET')
    return { lista: JSON.parse(Buffer.from(arquivo.content, 'base64').toString('utf8')), versao: arquivo.sha }
  }

  async function carregar(request, tipo) {
    const token = exigirSessao(request)
    return json(200, { ...(await lerArquivo(tipo, token, RAMO)), local: false })
  }

  // guarda um arquivo no GitHub e devolve o código dele (ainda sem aparecer no site)
  async function guardar(token, conteudo) {
    const dados = { content: Buffer.from(conteudo).toString('base64'), encoding: 'base64' }
    return (await repositorio('/git/blobs', token, 'POST', dados)).sha
  }

  // publica a lista e as fotos em um commit só
  async function publicar(request, tipo) {
    const token = exigirSessao(request)
    const corpo = await request.text()
    if (corpo.length > TAMANHO_MAXIMO) {
      throw new Aviso(413, 'Fotos demais de uma vez. Publique em partes.')
    }
    let dados
    try {
      dados = JSON.parse(corpo)
    } catch {
      throw new Aviso(400, 'Não consegui ler os dados enviados.')
    }

    const ultimo = (await repositorio(`/git/ref/heads/${RAMO}`, token, 'GET')).object.sha
    const [atual, commitAtual] = await Promise.all([
      lerArquivo(tipo, token, ultimo),
      repositorio(`/git/commits/${ultimo}`, token, 'GET'),
    ])
    if (dados?.versao !== atual.versao) {
      throw new Aviso(409, MUDOU)
    }
    const { texto, fotos, sobraram } = conferirEnvio(tipo, dados, atual.lista)

    const versao = await guardar(token, texto)
    const mudancas = [{ path: tipo.arquivo, mode: '100644', type: 'blob', sha: versao }]
    for (const foto of fotos) {
      mudancas.push({ path: `public/${foto.nome}`, mode: '100644', type: 'blob', sha: await guardar(token, foto.bytes) })
    }
    // foto que ninguém usa mais sai do site (continua no histórico do Git)
    for (const nome of sobraram) {
      mudancas.push({ path: `public/${nome}`, mode: '100644', type: 'blob', sha: null })
    }

    const pasta = await repositorio('/git/trees', token, 'POST', { base_tree: commitAtual.tree.sha, tree: mudancas })
    const commit = await repositorio('/git/commits', token, 'POST', {
      message: tipo.mensagem,
      tree: pasta.sha,
      parents: [ultimo],
    })
    // sem "force": se alguém publicou nesse meio tempo, o GitHub recusa (422) em vez de apagar
    const resposta = await pedirAoGithub(`/repos/${REPOSITORIO}/git/refs/heads/${RAMO}`, token, {
      method: 'PATCH',
      body: JSON.stringify({ sha: commit.sha, force: false }),
    })
    if (resposta.status === 422) {
      throw new Aviso(409, MUDOU)
    }
    conferir(resposta)
    return json(200, { lista: JSON.parse(texto), versao, local: false })
  }

  // pedidos que mudam algo só valem se vierem da própria página do editor
  function exigirMesmoSite(request) {
    if (request.headers.get('origin') !== site) {
      throw new Aviso(403, 'Pedido recusado.')
    }
  }

  return async function atender(request) {
    try {
      if (!clientId || !segredo) {
        throw new Aviso(503, 'Falta colocar as chaves do GitHub na Vercel.')
      }
      const busca = new URL(request.url).searchParams
      const acao = busca.get('acao')
      const tipo = acharTipo(acao)

      if (request.method === 'GET' && acao === 'entrar') {
        return entrar()
      }
      if (request.method === 'GET' && tipo) {
        return await carregar(request, tipo)
      }
      if (request.method === 'GET' && acao === null) {
        return await voltarDoGithub(request, busca)
      }
      if (request.method === 'PUT' && tipo) {
        exigirMesmoSite(request)
        return await publicar(request, tipo)
      }
      if (request.method === 'POST' && acao === 'sair') {
        exigirMesmoSite(request)
        const resposta = json(200, {})
        resposta.headers.append('Set-Cookie', textoCookie(COOKIE_SESSAO, '', 0))
        return resposta
      }
      throw new Aviso(405, 'Pedido não aceito.')
    } catch (erro) {
      if (erro instanceof Aviso) {
        return json(erro.codigo, { erro: erro.message })
      }
      return json(502, { erro: 'Não consegui falar com o GitHub. Tente de novo daqui a pouco.' })
    }
  }
}
