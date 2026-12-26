import { useState } from 'react'
import styles from '../css/Garagem.module.css'
import { garagem } from '../utils/dados.js'
import { filtrosComItens, passaNoFiltro } from '../utils/filtros.js'
import useColunas from '../utils/useColunas.js'

const LINHAS = 2
const MINIMO = 3

const nomes = {
  macio: 'Macio',
  medio: 'Médio',
  duro: 'Duro',
}

const PNEUS = [
  { id: 'macio', nome: 'Front-end' },
  { id: 'medio', nome: 'Back-end' },
  { id: 'duro', nome: 'Full-stack' },
]

export function Projeto({ projeto, posicao }) {
  let foto = <div className={styles.semFoto}>screenshot do projeto</div>
  if (projeto.imagem !== '') {
    foto = (
      <div className={styles.degrade}>
        <img className={styles.foto} loading="lazy" src={projeto.imagem} alt={`Tela do projeto ${projeto.nome}`} />
      </div>
    )
  }

  const chips = []
  for (const tech of projeto.techs) {
    chips.push(<span key={tech} className={styles.chip}>{tech}</span>)
  }

  return (
    <article className={`${styles.projeto} ${styles[projeto.pneu]}`}>
      {foto}

      <div className={styles.topo}>
        <span className={styles.posicao}>P{posicao}</span>
        <span className={styles.composto}>
          <i className={`${styles.bolinha} ${styles[projeto.pneu]}`} />
          {nomes[projeto.pneu]}
        </span>
      </div>

      <h3>{projeto.nome}</h3>
      <p>{projeto.descricao}</p>

      <div className={styles.chips}>{chips}</div>
      <div className={styles.links}>
        {projeto.codigo && <a href={projeto.codigo} target="_blank" rel="noreferrer">Código ↗</a>}
        {projeto.demo && <a href={projeto.demo} target="_blank" rel="noreferrer">Demo ↗</a>}
      </div>
    </article>
  )
}

export default function Garagem() {
  const [filtro, setFiltro] = useState('todos')
  const [verTudo, setVerTudo] = useState(false)
  const [colunas, grade] = useColunas(3)

  const limite = Math.max(colunas * LINHAS, MINIMO)

  const cards = []
  for (let i = 0; i < garagem.lista.length; i++) {
    const projeto = garagem.lista[i]
    if (passaNoFiltro(projeto, projeto.pneu, filtro)) {
      cards.push(<Projeto key={projeto.nome} projeto={projeto} posicao={i + 1} />)
    }
  }

  function escolher(id) {
    setFiltro(id)
    setVerTudo(false)
  }

  function classeFiltro(id) {
    return filtro === id ? `${styles.filtro} ${styles.ativo}` : styles.filtro
  }

  const filtros = []
  for (const { id, nome } of PNEUS) {
    filtros.push(
      <button key={id} className={classeFiltro(id)} onClick={() => escolher(id)}><i className={`${styles.bolinha} ${styles[id]}`} />{nome}</button>
    )
  }
  for (const { nome, cor } of filtrosComItens(garagem)) {
    filtros.push(
      <button key={nome} className={classeFiltro(nome)} onClick={() => escolher(nome)}><i className={styles.bolinha} style={{ borderColor: cor }} />{nome}</button>
    )
  }

  return (
    <section className={styles.secao} id="garagem">
      <h2 className={styles.titulo}><span>{garagem.secao}</span> {garagem.titulo}</h2>
      <p className={styles.subtitulo}>{garagem.subtitulo}</p>

      <div className={styles.filtros}>
        <button className={classeFiltro('todos')} onClick={() => escolher('todos')}>Todos</button>
        {filtros}
      </div>

      <div className={styles.projetos} ref={grade}>
        {verTudo ? cards : cards.slice(0, limite)}
      </div>

      {cards.length > limite && (
        <div className={styles.mais}>
          <button className={styles.verMais} aria-expanded={verTudo} onClick={() => setVerTudo(!verTudo)}>
            {verTudo ? 'Ver menos ▲' : 'Ver mais ▼'}
          </button>
        </div>
      )}
    </section>
  )
}
