import styles from '../css/Admin.module.css'

export default function Opcoes({ titulo, grupo, opcoes, marcada, aoMarcar, enfeite, classe = styles.medalhas }) {
  const botoes = []
  for (const opcao of opcoes) {
    botoes.push(
      <label key={opcao.id} className={styles.medalha}>
        <input
          type="radio"
          name={grupo}
          aria-label={opcao.nome}
          checked={marcada === opcao.id}
          onChange={() => aoMarcar(opcao.id)}
        />
        {enfeite && enfeite(opcao)}
        {!opcao.soEnfeite && opcao.nome}
      </label>
    )
  }

  return (
    <fieldset className={styles.campo}>
      <legend>{titulo}</legend>
      <div className={classe}>{botoes}</div>
    </fieldset>
  )
}
