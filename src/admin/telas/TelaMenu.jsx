import { useState, useEffect, useRef } from 'react'
import styles from '../css/Menu.module.css'
import { piloto, Informacoes } from '../../utils/dados.js'
import { TELAS } from '../utils/rotas.js'
import useEditor from '../hooks/useEditor.js'

// diz se o quadro b está na direção da seta, olhando do quadro a
const SETAS = {
  ArrowRight: (a, b) => b.left >= a.right,
  ArrowLeft: (a, b) => b.right <= a.left,
  ArrowDown: (a, b) => b.top >= a.bottom,
  ArrowUp: (a, b) => b.bottom <= a.top,
}

function distancia(a, b) {
  const lados = (a.left + a.right - b.left - b.right) / 2
  const altura = (a.top + a.bottom - b.top - b.bottom) / 2
  return Math.hypot(lados, altura)
}

export default function TelaMenu() {
  const { salvos, local, aviso, sair } = useEditor('temporada')
  const [atual, setAtual] = useState(0)
  const mosaico = useRef(null)
  const pronto = salvos !== null || aviso.texto !== ''

  useEffect(() => {
    document.title = 'Menu · Editor'
    if (pronto) {
      mosaico.current.querySelector('a').focus({ preventScroll: true })
    }
  }, [pronto])

  // vai para o quadro mais perto na direção da seta
  function andar(evento) {
    const naDirecao = SETAS[evento.key]
    if (!naDirecao) {
      return
    }
    evento.preventDefault()
    const quadros = mosaico.current.querySelectorAll('a')
    const aqui = quadros[atual].getBoundingClientRect()
    let perto = null
    let menor = Infinity
    for (const quadro of quadros) {
      const outro = quadro.getBoundingClientRect()
      if (naDirecao(aqui, outro) && distancia(aqui, outro) < menor) {
        menor = distancia(aqui, outro)
        perto = quadro
      }
    }
    perto?.focus()
  }

  if (!pronto) {
    return (
      <main className={styles.espera}>
        <p role="status">Carregando…</p>
      </main>
    )
  }

  const quadros = []
  for (let i = 0; i < TELAS.length; i++) {
    const tela = TELAS[i]
    quadros.push(
      <a
        key={tela.endereco}
        href={tela.endereco}
        className={`${styles.quadro} ${atual === i ? styles.escolhido : ''}`}
        style={{ gridArea: tela.quadro, background: tela.fundo }}
        onMouseEnter={(e) => e.currentTarget.focus({ preventScroll: true })}
        onFocus={() => setAtual(i)}
      >
        <img className={tela.fundo && styles.logo} style={{ objectPosition: tela.posicao }} src={tela.foto ?? piloto.foto} alt="" />
        <strong>{tela.nome}</strong>
        <p>{tela.texto}</p>
      </a>
    )
  }

  return (
    <main className={styles.menu}>
      <header className={styles.topo}>
        <span className={styles.etiqueta}>Editor</span>
        <h1>{Informacoes.nome} <strong>{Informacoes.apelido}</strong></h1>
        <a href="/">Ver site ↗</a>
        {!local && <button onClick={sair}>Sair</button>}
      </header>

      {aviso.texto !== '' && <p className={styles.erro} role="alert">{aviso.texto}</p>}

      <nav className={styles.mosaico} aria-label="Telas do editor" ref={mosaico} onKeyDown={andar}>{quadros}</nav>
    </main>
  )
}
