import { createHash, randomBytes } from 'node:crypto'
import { abrir, fechar } from './sessao.js'
import { erroDaLista, textoDoArquivo } from '../src/admin/regrasTrofeus.js'

// Servidor do editor publicado: faz o login com o GitHub e transforma cada "Publicar" em um commit

const DONO = 137726710 // número da conta Cirker1226 no GitHub (não muda, mesmo se o nome mudar)
const REPOSITORIO = 'Cirker1226/RicoyPortfolio'
const RAMO = 'main'
const ARQUIVO = 'src/data/Trofeus.json'

const COOKIE_SESSAO = '__Host-editor'
const COOKIE_LOGIN = '__Host-editor-login'
const DEZ_MINUTOS = 10 * 60
const OITO_HORAS = 8 * 60 * 60 // é quanto dura a permissão que o GitHub dá
const TAMANHO_MAXIMO = 200_000

// erro com uma mensagem que pode aparecer na tela
class Aviso extends Error {
  constructor(codigo, mensagem) {
    super(mensagem)
    this.codigo = codigo
  }
}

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
      throw new Aviso(409, 'Os troféus foram alterados em outro lugar. Recarregue a página e refaça a mudança.')
    }
    if (resposta.status === 403 || resposta.status === 404) {
      throw new Aviso(403, 'O GitHub não autorizou. Confira se o app está instalado no repositório do portfólio.')
    }
    throw new Aviso(502, 'O GitHub não respondeu como esperado. Tente de novo daqui a pouco.')
  }

  async function carregar(request) {
    const token = exigirSessao(request)
    const resposta = await pedirAoGithub(`/repos/${REPOSITORIO}/contents/${ARQUIVO}?ref=${RAMO}`, token)
    conferir(resposta)
    const arquivo = await resposta.json()
    // "versao" identifica o arquivo lido: na hora de publicar, o GitHub recusa se ele já mudou
    return json(200, {
      lista: JSON.parse(Buffer.from(arquivo.content, 'base64').toString('utf8')),
      versao: arquivo.sha,
      local: false,
    })
  }

  async function publicar(request) {
    const token = exigirSessao(request)
    const texto = await request.text()
    if (texto.length > TAMANHO_MAXIMO) {
      throw new Aviso(413, 'Lista grande demais.')
    }
    let dados
    try {
      dados = JSON.parse(texto)
    } catch {
      throw new Aviso(400, 'Não consegui ler os dados enviados.')
    }
    const erro = erroDaLista(dados?.lista)
    if (erro !== '') {
      throw new Aviso(400, erro)
    }
    if (typeof dados.versao !== 'string' || !/^[0-9a-f]{40,64}$/.test(dados.versao)) {
      throw new Aviso(400, 'Recarregue a página e tente de novo.')
    }
    const conteudo = textoDoArquivo(dados.lista)
    const resposta = await pedirAoGithub(`/repos/${REPOSITORIO}/contents/${ARQUIVO}`, token, {
      method: 'PUT',
      body: JSON.stringify({
        message: 'chore: atualiza os troféus',
        content: Buffer.from(conteudo).toString('base64'),
        sha: dados.versao,
        branch: RAMO,
      }),
    })
    conferir(resposta)
    return json(200, { lista: JSON.parse(conteudo), versao: (await resposta.json()).content.sha, local: false })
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

      if (request.method === 'GET' && acao === 'entrar') {
        return entrar()
      }
      if (request.method === 'GET' && acao === 'trofeus') {
        return await carregar(request)
      }
      if (request.method === 'GET' && acao === null) {
        return await voltarDoGithub(request, busca)
      }
      if (request.method === 'PUT' && acao === 'trofeus') {
        exigirMesmoSite(request)
        return await publicar(request)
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
