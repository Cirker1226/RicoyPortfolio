import styles from '../css/Admin.module.css'

export default function Posicao({ titulo = 'Posição', total, valor, aoMudar, escrever = (i) => `${i}º` }) {
  const opcoes = []
  for (let i = 1; i <= total; i++) {
    opcoes.push(<option key={i} value={i}>{escrever(i)}</option>)
  }

  return (
    <label className={styles.campo}>
      {titulo}
      <select value={valor} onChange={(e) => aoMudar(Number(e.target.value))}>{opcoes}</select>
    </label>
  )
}
