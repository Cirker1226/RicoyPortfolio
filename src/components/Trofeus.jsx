import { useState } from 'react'
import styles from '../css/Trofeus.module.css'
import { trofeus } from '../utils/dados.js'
import { filtrosComItens, passaNoFiltro } from '../utils/filtros.js'
import useColunas from '../utils/useColunas.js'

const LINHAS = 2

const nomes = {
  ouro: 'P1 · Ouro',
  prata: 'P2 · Prata',
  bronze: 'P3 · Bronze',
  futuro: 'A conquistar',
}

const MEDALHAS = [
  { id: 'ouro', nome: 'Ouro' },
  { id: 'prata', nome: 'Prata' },
  { id: 'bronze', nome: 'Bronze' },
  { id: 'futuro', nome: 'A conquistar' },
]

function urlIcone(icone) {
  const pasta = icone.split('-')[0]
  return `https://cdn.jsdelivr.net/npm/devicon@2.16.0/icons/${pasta}/${icone}.svg`
}

export function Taca({ icone }) {
  return (
    <svg viewBox="0 0 64 80" aria-hidden="true">
      <path d="M17 10H8c0 10 4 16 11 17" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M47 10h9c0 10-4 16-11 17" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M16 5h32v15c0 11-7 20-16 20S16 31 16 20z" fill="currentColor" />
      <path d="M21 9v12" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
      {icone && <image href={urlIcone(icone)} x="24" y="10" width="17" height="17" className={styles.gravado} />}
      <rect x="28" y="40" width="8" height="11" fill="currentColor" />
      <path d="M21 51h22l3 8H18z" fill="currentColor" />
      <rect x="13" y="59" width="38" height="14" rx="2" fill="#2a2a36" stroke="#3a3a48" />
      <rect x="22" y="63" width="20" height="6" rx="1" fill="currentColor" opacity=".6" />
    </svg>
  )
}

function Trofeu({ trofeu }) {
  const [erguido, setErguido] = useState(false)

  const classes = `${styles.trofeu} ${styles[trofeu.medalha]}`
  const quando = trofeu.medalha === 'futuro' ? 'Meta:' : 'Conquistado em'

  return (
    <button className={erguido ? `${classes} ${styles.erguido}` : classes} onClick={() => setErguido(!erguido)}>
      <Taca icone={trofeu.icone} />
      <span className={styles.placa}>{trofeu.tech}</span>
      <span className={styles.nivel}>{nomes[trofeu.medalha]}</span>
      <span className={styles.detalhe}>{quando} {trofeu.ano}</span>
    </button>
  )
}

export default function Trofeus() {
  const [filtro, setFiltro] = useState('todos')
  const [verTudo, setVerTudo] = useState(false)
  const [colunas, estante] = useColunas(5)

  const limite = colunas * LINHAS
  const filtrados = trofeus.lista.filter((t) => passaNoFiltro(t, t.medalha, filtro))
  const visiveis = verTudo ? filtrados : filtrados.slice(0, limite)

  const cards = []
  for (const trofeu of visiveis) {
    cards.push(<Trofeu key={trofeu.tech} trofeu={trofeu} />)
  }

  function escolher(id) {
    setFiltro(id)
    setVerTudo(false)
  }

  function classeFiltro(id) {
    return filtro === id ? `${styles.filtro} ${styles.ativo}` : styles.filtro
  }

  const filtros = []
  for (const { id, nome } of MEDALHAS) {
    filtros.push(
      <button key={id} className={classeFiltro(id)} onClick={() => escolher(id)}><i className={`${styles.medalha} ${styles[id]}`} />{nome}</button>
    )
  }
  for (const { nome, cor } of filtrosComItens(trofeus)) {
    filtros.push(
      <button key={nome} className={classeFiltro(nome)} onClick={() => escolher(nome)}><i className={styles.medalha} style={{ background: cor }} />{nome}</button>
    )
  }

  return (
    <section className={styles.secao} id="trofeus">
      <h2 className={styles.titulo}><span>{trofeus.secao}</span> {trofeus.titulo}</h2>
      <p className={styles.subtitulo}>{trofeus.subtitulo}</p>

      <div className={styles.filtros}>
        <button className={classeFiltro('todos')} onClick={() => escolher('todos')}>Todos</button>
        {filtros}
      </div>

      <div className={styles.estante} ref={estante}>
        {cards}
      </div>

      {filtrados.length > limite && (
        <div className={styles.mais}>
          <button className={styles.verMais} onClick={() => setVerTudo(!verTudo)}>
            {verTudo ? 'Ver menos ▲' : 'Ver mais ▼'}
          </button>
        </div>
      )}
    </section>
  )
}
