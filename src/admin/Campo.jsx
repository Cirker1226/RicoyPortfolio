import styles from './Admin.module.css'

// campo de texto com nome; com "linhas", vira uma caixa maior com contador
export default function Campo({ nome, ajuda, linhas, valor, aoMudar, ...resto }) {
  const opcoes = { value: valor, autoComplete: 'off', onChange: (e) => aoMudar(e.target.value), ...resto }

  return (
    <label className={styles.campo}>
      {nome} {ajuda && <small>{ajuda}</small>}
      {linhas ? <textarea rows={linhas} {...opcoes} /> : <input {...opcoes} />}
    </label>
  )
}
