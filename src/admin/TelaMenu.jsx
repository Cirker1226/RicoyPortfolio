import { useState, useEffect, useRef } from 'react'
import styles from './Menu.module.css'
import { piloto } from '../data/Piloto.js'
import { Informacoes } from '../data/Informacoes.js'
import { TELAS } from './rotas.js'
import useEditor from './useEditor.js'

// menu principal, como o de um jogo: opções na esquerda e a foto da opção escolhida na direita
export default function TelaMenu() {
  // o menu não edita nada: só usa o servidor para conferir o login
  const { salvos, local, aviso, sair } = useEditor('temporada')
  const [atual, setAtual] = useState(0)
  const lista = useRef(null)
  // se o servidor falhar, o menu aparece mesmo assim, com o aviso (sem login, o useEditor já manda entrar)
  const pronto = salvos !== null || aviso.texto !== ''

  // já começa na primeira opção, para as setas do teclado funcionarem
  useEffect(() => {
    document.title = 'Menu · Editor'
    if (pronto) {
      focar(0)
    }
  }, [pronto])

  function focar(numero) {
    lista.current.querySelectorAll('a')[numero].focus({ preventScroll: true })
  }

  // setas para cima e para baixo; depois da última, volta para a primeira
  function andar(evento) {
    const passos = { ArrowDown: 1, ArrowUp: -1 }
    const passo = passos[evento.key]
    if (passo) {
      evento.preventDefault()
      focar((atual + passo + TELAS.length) % TELAS.length)
    }
  }

  if (!pronto) {
    return (
      <main className={styles.espera}>
        <p role="status">Carregando…</p>
      </main>
    )
  }

  // passar o mouse ou chegar pelo teclado escolhe a opção; clicar ou Enter abre
  const opcoes = []
  for (let i = 0; i < TELAS.length; i++) {
    opcoes.push(
      <li key={TELAS[i].endereco}>
        <a
          href={TELAS[i].endereco}
          className={`${styles.opcao} ${atual === i ? styles.escolhida : ''}`}
          onMouseEnter={() => focar(i)}
          onFocus={() => setAtual(i)}
        >
          {TELAS[i].nome}
        </a>
      </li>
    )
  }

  const tela = TELAS[atual]

  return (
    <main className={styles.menu}>
      <div className={styles.lado}>
        <header>
          <span className={styles.etiqueta}>Editor</span>
          <h1>{Informacoes.nome} <strong>{Informacoes.apelido}</strong></h1>
        </header>

        <nav aria-label="Telas do editor">
          <ul ref={lista} className={styles.opcoes} onKeyDown={andar}>{opcoes}</ul>
        </nav>

        <footer className={styles.rodape}>
          <a href="/">Ver site ↗</a>
          {!local && <button onClick={sair}>Sair</button>}
          {aviso.texto !== '' && <p className={styles.erro} role="alert">{aviso.texto}</p>}
        </footer>
      </div>

      {/* a foto do piloto é a da ficha; as outras ficam em public/menu */}
      <div className={styles.quadro} aria-hidden="true">
        <div className={styles.foto} style={{ background: tela.fundo }} key={atual}>
          <img className={tela.fundo && styles.logo} style={{ scale: tela.zoom, objectPosition: tela.posicao }} src={tela.foto ?? piloto.foto} alt="" />
          <div className={styles.legenda}>
            <strong>{tela.nome}</strong>
            <p>{tela.texto}</p>
          </div>
        </div>
      </div>
    </main>
  )
}
