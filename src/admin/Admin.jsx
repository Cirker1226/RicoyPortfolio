import { useState, useEffect } from 'react'
import styles from './Admin.module.css'
import FormTrofeu from './FormTrofeu.jsx'
import CardTrofeu from './CardTrofeu.jsx'
import { irParaLogin, lembrarLogin } from './rotas.js'
import { MEDALHAS, ordenar } from './regrasTrofeus.js'

// fala com o servidor: no computador ele grava o arquivo, no site publicado faz um commit
async function chamarServidor(acao, opcoes) {
  const resposta = await fetch(`/api/editor?acao=${acao}`, opcoes)
  const dados = await resposta.json()
  if (!resposta.ok) {
    const erro = new Error(dados.erro)
    erro.semLogin = resposta.status === 401
    throw erro
  }
  return dados
}

export default function Admin() {
  // "salvos" é o que está no arquivo; "lista" é o que está na tela, com as mudanças
  const [salvos, setSalvos] = useState(null)
  const [lista, setLista] = useState([])
  const [versao, setVersao] = useState('')
  const [local, setLocal] = useState(false)
  const [filtro, setFiltro] = useState('todos')
  const [aviso, setAviso] = useState({ tipo: '', texto: '' })
  const [salvando, setSalvando] = useState(false)
  // troféu aberto no formulário: null = fechado, '' = cadastrando, ou o nome dele
  const [aberto, setAberto] = useState(null)

  useEffect(() => {
    document.title = 'Editor · Matheus Ricoy'
    chamarServidor('trofeus')
      .then((dados) => {
        setSalvos(dados.lista)
        setLista(dados.lista)
        setVersao(dados.versao)
        setLocal(dados.local)
        lembrarLogin()
      })
      .catch((erro) => {
        if (erro.semLogin) {
          irParaLogin()
          return
        }
        setAviso({ tipo: 'erro', texto: `Não consegui carregar os troféus. ${erro.message}` })
      })
  }, [])

  const mudou = salvos !== null && JSON.stringify(lista) !== JSON.stringify(salvos)

  // avisa antes de fechar a página com mudanças não salvas
  useEffect(() => {
    if (!mudou) {
      return
    }
    function avisar(evento) {
      evento.preventDefault()
    }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [mudou])

  // recebe o troféu do formulário: troca o antigo ou inclui o novo
  function guardar(trofeu) {
    const nova = []
    const antigo = lista.find((t) => t.tech === aberto)
    for (const item of lista) {
      if (item !== antigo) {
        nova.push(item)
      } else if (antigo.medalha === trofeu.medalha) {
        nova.push(trofeu)
      }
    }
    // troféu novo ou que trocou de medalha vai para o fim do grupo dele
    if (!antigo || antigo.medalha !== trofeu.medalha) {
      nova.push(trofeu)
    }
    setLista(ordenar(nova))
    setAviso({ tipo: '', texto: '' })
    setAberto(null)
  }

  function apagar() {
    setLista(lista.filter((t) => t.tech !== aberto))
    setAviso({ tipo: '', texto: '' })
    setAberto(null)
  }

  function descartar() {
    setLista(salvos)
    setAviso({ tipo: '', texto: '' })
  }

  async function salvar() {
    setSalvando(true)
    setAviso({ tipo: '', texto: '' })
    try {
      const dados = await chamarServidor('trofeus', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lista, versao }),
      })
      setSalvos(dados.lista)
      setLista(dados.lista)
      setVersao(dados.versao)
      setAviso({ tipo: 'certo', texto: local ? 'Salvo ✓' : 'Publicado ✓ O site se atualiza em alguns minutos.' })
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: `Não deu certo: ${erro.message}`, semLogin: erro.semLogin })
    }
    setSalvando(false)
  }

  async function sair() {
    try {
      await chamarServidor('sair', { method: 'POST' })
      irParaLogin()
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: `Não consegui sair: ${erro.message}` })
    }
  }

  // só mostra a estante depois que o servidor confirma o login
  if (salvos === null && aviso.texto === '') {
    return (
      <main className={`${styles.pagina} ${styles.entrar}`}>
        <p role="status">Carregando…</p>
      </main>
    )
  }

  // um filtro para cada medalha, com a quantidade
  const filtros = []
  for (const opcao of [{ id: 'todos', nome: 'Todos' }, ...MEDALHAS]) {
    const quantos = lista.filter((t) => opcao.id === 'todos' || t.medalha === opcao.id).length
    filtros.push(
      <button
        key={opcao.id}
        className={`${styles.filtro} ${filtro === opcao.id ? styles.ativo : ''}`}
        aria-pressed={filtro === opcao.id}
        onClick={() => setFiltro(opcao.id)}
      >
        {opcao.id !== 'todos' && <i className={`${styles.bolinha} ${styles[opcao.id]}`} />}
        {opcao.nome} <small>{quantos}</small>
      </button>
    )
  }

  // a estante: um card para cada troféu
  const cards = []
  for (const trofeu of lista) {
    if (filtro === 'todos' || trofeu.medalha === filtro) {
      cards.push(
        <li key={trofeu.tech}>
          <CardTrofeu trofeu={trofeu} aoClicar={() => setAberto(trofeu.tech)} />
        </li>
      )
    }
  }

  // quem está no formulário, e os nomes que ele não pode repetir
  let formulario = null
  if (aberto !== null) {
    const trofeu = lista.find((t) => t.tech === aberto)
    const nomesUsados = lista.filter((t) => t !== trofeu).map((t) => t.tech.toLowerCase())
    formulario = (
      <FormTrofeu
        trofeu={trofeu}
        nomesUsados={nomesUsados}
        aoGuardar={guardar}
        aoApagar={apagar}
        aoFechar={() => setAberto(null)}
      />
    )
  }

  return (
    <main className={styles.pagina}>
      <header className={styles.topo}>
        <h1><span>Editor</span> Sala de Troféus</h1>
        <nav>
          <a href="/">Ver site ↗</a>
          {salvos !== null && !local && <button className={styles.link} onClick={sair}>Sair</button>}
        </nav>
      </header>
      <p className={styles.ajuda}>Toque em um troféu para editar.</p>

      <button className={`${styles.botao} ${styles.primario} ${styles.inclinado}`} disabled={salvos === null} onClick={() => setAberto('')}>
        + Novo troféu
      </button>

      <div className={styles.filtros}>{filtros}</div>
      <ul className={styles.estante}>{cards}</ul>

      <div className={`${styles.barra} ${mudou || aviso.texto !== '' ? styles.visivel : ''}`}>
        <p className={styles[aviso.tipo]} role="status">
          {aviso.texto || (mudou ? 'Mudanças não salvas' : '')}
          {/* em outra aba, para não perder o que foi mudado aqui */}
          {aviso.semLogin && <> <a href="/api/editor?acao=entrar" target="_blank">Entrar em outra aba</a></>}
        </p>
        {mudou && (
          <>
            <button className={styles.botao} disabled={salvando} onClick={descartar}>Descartar</button>
            <button className={`${styles.botao} ${styles.primario}`} disabled={salvando} onClick={salvar}>
              {local ? 'Salvar' : 'Publicar'}{salvando && '…'}
            </button>
          </>
        )}
      </div>

      {formulario}
    </main>
  )
}
