import styles from '../css/Temporada.module.css'
import { temporada } from '../utils/dados.js'

const STATUS = {
  concluida: { nome: '🏁 Concluída', classe: styles.ok },
  atual: { nome: '● Em andamento', classe: styles.agora },
  iniciar: { nome: 'A iniciar', classe: styles.aIniciar },
  proxima: { nome: 'A disputar', classe: styles.prox },
}

export function Etapa({ etapa }) {
  const status = STATUS[etapa.status]

  const etiquetas = []
  for (const disciplina of etapa.disciplinas) {
    etiquetas.push(<span key={disciplina} className={styles.etiqueta}>{disciplina}</span>)
  }

  return (
    <li className={`${styles.etapa} ${styles[etapa.status]}`}>
      <div className={styles.marco}>{etapa.rodada}</div>
      <div className={styles.card}>
        <header className={styles.topo}>
          <h3>{etapa.nome}</h3>
          <span className={`${styles.status} ${status.classe}`}>{status.nome}</span>
        </header>
        <p className={styles.rodada}>
          {etapa.semestre} · {etapa.disciplinas.length} disciplinas
        </p>
        <div className={styles.etiquetas}>{etiquetas}</div>
      </div>
    </li>
  )
}

export default function Temporada() {
  const etapas = []
  for (const etapa of temporada.etapas) {
    etapas.push(<Etapa key={etapa.rodada} etapa={etapa} />)
  }

  return (
    <section className={styles.secao} id="temporada">
      <h2 className={styles.titulo}><span>{temporada.secao}</span> {temporada.titulo}</h2>
      <p className={styles.subtitulo}>
        {temporada.subtitulo} <a className={styles.linkGrade} href={temporada.linkGrade} target="_blank" rel="noreferrer">Ver grade na PUC ↗</a>
      </p>

      <ol className={styles.calendario}>
        {etapas}

        <li className={`${styles.etapa} ${styles.final}`}>
          <div className={styles.marco}>🏁</div>
          <div className={styles.card}>
            <header className={styles.topo}>
              <h3>{temporada.final.nome}</h3>
              <span className={`${styles.status} ${styles.prox}`}>Bandeira quadriculada</span>
            </header>
            <p className={styles.rodada}>{temporada.final.quando}</p>
            <p>{temporada.final.texto}</p>
          </div>
        </li>
      </ol>
    </section>
  )
}