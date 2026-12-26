import { useState } from 'react'
import styles from '../css/Equipes.module.css'
import { Trabalhos, Ensinos } from '../utils/dados.js'

export function Equipe({ item }) {
  let status = <span className={`${styles.status} ${styles.concluida}`}>🏁 Concluída</span>
  if (item.atual) {
    status = <span className={`${styles.status} ${styles.agora}`}>● Atual</span>
  }

  const feitos = []
  for (const feito of item.feitos) {
    feitos.push(<li key={feito}>{feito}</li>)
  }

  return (
    <article className={styles.equipe} style={{ '--cor': item.cor }}>
      <header className={styles.topo}>
        <span className={styles.sigla}>{item.sigla}</span>
        <div className={styles.nome}>
          <h3>{item.nome}</h3>
          <small>{item.local} · {item.modelo}</small>
        </div>
        {status}
      </header>

      <p className={styles.cargo}>{item.cargo}</p>
      <p className={styles.periodo}>{item.periodo}</p>

      <ul className={styles.feitos}>{feitos}</ul>
    </article>
  )
}

export default function Equipes() {
  const [filtro, setFiltro] = useState('todas')

  const cards = []
  for (const item of [...Trabalhos, ...Ensinos]) {
    if (filtro === 'todas' || filtro === item.tipo) {
      cards.push(<Equipe key={item.nome} item={item} />)
    }
  }

  function classeFiltro(id) {
    return filtro === id ? `${styles.filtro} ${styles.ativo}` : styles.filtro
  }

  return (
    <section className={styles.secao} id="equipes">
      <h2 className={styles.titulo}><span>05</span> Equipes</h2>
      <p className={styles.subtitulo}>
        Todo piloto tem um histórico de equipes. Estas são as garagens por onde já passei:
        no trabalho e nas academias onde estou me formando.
      </p>

      <div className={styles.filtros}>
        <button className={classeFiltro('todas')} onClick={() => setFiltro('todas')}>Todas</button>
        <button className={classeFiltro('trabalho')} onClick={() => setFiltro('trabalho')}>Equipes</button>
        <button className={classeFiltro('academia')} onClick={() => setFiltro('academia')}>Academia</button>
      </div>

      <div className={styles.equipes}>
        {cards}
      </div>
    </section>
  )
}