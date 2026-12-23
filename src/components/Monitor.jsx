import styles from '../css/Monitor.module.css'
import { Informacoes } from '../data/Informacoes.js'

const BARRAS = 44

// começo e fim do mostrador, em MHz
const MINIMO = 88
const MAXIMO = 108

// monitor do rádio: mostra a onda e a frequência do canal sintonizado
export default function Monitor({ canal, numero }) {
  // cada canal tem um desenho de onda diferente (alturas de 15% a 100%)
  const barras = []
  for (let i = 0; i < BARRAS; i++) {
    const onda = Math.abs(Math.sin(i * 0.55 + numero) * Math.cos(i * 0.23 * numero))
    barras.push(
      <i key={i} style={{ height: `${15 + onda * 85}%`, animationDelay: `${-(i * 7 % 11) / 10}s` }} />
    )
  }

  // números embaixo do mostrador: 88, 92, 96...
  const marcas = []
  for (let mhz = MINIMO; mhz <= MAXIMO; mhz += 4) {
    marcas.push(<span key={mhz}>{mhz}</span>)
  }

  // posição do ponteiro no mostrador, em %
  const ponteiro = (canal.frequencia - MINIMO) / (MAXIMO - MINIMO) * 100

  // é só decoração: as informações já estão na lista de canais
  return (
    <div className={styles.monitor} aria-hidden="true">
      <div className={styles.topo}>
        <span className={styles.piloto}>{Informacoes.numero}</span>
        <span className={styles.canal}>
          <small>CH 0{numero}</small>
          {canal.nome}
        </span>
        <span className={styles.frequencia}>{canal.frequencia.toFixed(1)} <small>MHz</small></span>
      </div>

      <div className={styles.onda}>{barras}</div>

      <div className={styles.mostrador}>
        <div className={styles.riscos}>
          <b style={{ left: `${ponteiro}%` }} />
        </div>
        <div className={styles.marcas}>{marcas}</div>
      </div>
    </div>
  )
}
