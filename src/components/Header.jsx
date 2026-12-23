import { useState, useEffect, useRef } from 'react'
import styles from '../css/Header.module.css'

// links do menu; o ícone e o número só aparecem no celular
const links = [
  { id: 'inicio', nome: 'Grid', icone: 'flag', numero: '00' },
  { id: 'piloto', nome: 'Piloto', icone: 'person', numero: '01' },
  { id: 'hobbies', nome: 'Hobbies', icone: 'controller', numero: '02' },
  { id: 'trofeus', nome: 'Troféus', icone: 'trophy', numero: '03' },
  { id: 'garagem', nome: 'Garagem', icone: 'car-front', numero: '04' },
  { id: 'equipes', nome: 'Equipes', icone: 'people', numero: '05' },
  { id: 'temporada', nome: 'Temporada', icone: 'calendar3', numero: '06' },
  { id: 'radio', nome: 'Rádio', icone: 'broadcast', numero: '07' },
]

export default function Header() {
  // guarda qual seção está marcada no menu
  const [ativa, setAtiva] = useState('inicio')
  // no celular, guarda se o menu dos três tracinhos está aberto
  const [aberto, setAberto] = useState(false)
  const topo = useRef(null)

  // com o menu aberto, clicar fora ou apertar Esc fecha
  useEffect(() => {
    if (!aberto) {
      return
    }
    function clicarFora(evento) {
      if (!topo.current.contains(evento.target)) {
        setAberto(false)
      }
    }
    function apertarTecla(evento) {
      if (evento.key === 'Escape') {
        setAberto(false)
      }
    }
    document.addEventListener('pointerdown', clicarFora)
    document.addEventListener('keydown', apertarTecla)
    return () => {
      document.removeEventListener('pointerdown', clicarFora)
      document.removeEventListener('keydown', apertarTecla)
    }
  }, [aberto])

  // marca no menu a seção que está na tela, conforme a pessoa rola a página
  useEffect(() => {
    function acompanhar() {
      // vale a última seção que já passou de uma linha a 40% da altura da tela
      const linha = window.innerHeight * 0.4
      let atual = links[0].id
      for (const link of links) {
        if (document.getElementById(link.id).getBoundingClientRect().top <= linha) {
          atual = link.id
        }
      }

      // no fim da página é sempre a última, mesmo que ela não chegue até a linha
      const fim = document.documentElement.scrollHeight - 2
      if (window.scrollY + window.innerHeight >= fim) {
        atual = links[links.length - 1].id
      }
      setAtiva(atual)
    }

    window.addEventListener('scroll', acompanhar, { passive: true })
    return () => window.removeEventListener('scroll', acompanhar)
  }, [])

  // devolve a classe "ativo" só para o link da seção marcada
  function classe(id) {
    if (ativa === id) {
      return styles.ativo
    }
    return undefined
  }

  // um link para cada seção
  const itens = []
  for (const link of links) {
    itens.push(
      <a key={link.id} href={`#${link.id}`} className={classe(link.id)} onClick={() => setAberto(false)}>
        <i className={`bi bi-${link.icone} ${styles.icone}`} aria-hidden="true"></i>
        {link.nome}
        <span className={styles.numero} aria-hidden="true">{link.numero}</span>
      </a>
    )
  }

  return (
    <header className={styles.topo} ref={topo}>
      <a href="#inicio" className={styles.logo} aria-label="Matheus Ricoy — início">
        <svg className={styles.logoIcone} viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="7 7 2 12 7 17" />
          <polyline points="17 7 22 12 17 17" />
          <line x1="14" y1="4" x2="10" y2="20" />
        </svg>
        <span className={styles.logoTexto}>MATHEUS<b>RICOY</b></span>
      </a>

      {/* três tracinhos: só aparecem no celular */}
      <button
        className={styles.tracinhos}
        aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
        aria-expanded={aberto}
        aria-controls="menu"
        onClick={() => setAberto(!aberto)}
      >
        <i className={aberto ? 'bi bi-x-lg' : 'bi bi-list'} aria-hidden="true"></i>
      </button>

      <nav className={`${styles.menu} ${aberto ? styles.aberto : ''}`} id="menu">
        {itens}
      </nav>
    </header>
  )
}