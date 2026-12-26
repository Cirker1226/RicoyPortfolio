import styles from './Admin.module.css'

// grupo de opções em que dá para marcar várias ("opcoes" e "marcadas" são listas de nomes)
export default function Marcar({ titulo, ajuda, opcoes, marcadas, aoMudar }) {
  function trocar(opcao) {
    if (marcadas.includes(opcao)) {
      aoMudar(marcadas.filter((m) => m !== opcao))
    } else {
      aoMudar([...marcadas, opcao])
    }
  }

  const botoes = []
  for (const opcao of opcoes) {
    botoes.push(
      <label key={opcao} className={styles.medalha}>
        <input type="checkbox" checked={marcadas.includes(opcao)} onChange={() => trocar(opcao)} />
        {opcao}
      </label>
    )
  }

  return (
    <fieldset className={styles.campo}>
      <legend>{titulo} {ajuda && <small>{ajuda}</small>}</legend>
      <div className={styles.medalhas}>{botoes}</div>
    </fieldset>
  )
}
