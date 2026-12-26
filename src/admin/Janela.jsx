import { useState, useEffect, useRef } from 'react'
import styles from './Admin.module.css'

// janela lateral dos formulários: título, erro e botões. Sem "aoApagar", o botão não aparece
export default function Janela({ titulo, confirmar, erro, aoEnviar, aoMexer, aoApagar, aoFechar, children }) {
  const [confirmando, setConfirmando] = useState(false)
  const janela = useRef(null)

  useEffect(() => {
    janela.current.showModal()
  }, [])

  function enviar(evento) {
    evento.preventDefault()
    aoEnviar()
  }

  return (
    <dialog className={styles.janela} ref={janela} onClose={aoFechar} aria-labelledby="titulo-form">
      <form onSubmit={enviar} onChange={aoMexer} noValidate>
        <h2 id="titulo-form">{titulo}</h2>
        {children}
        {erro !== '' && <p className={styles.erro} role="alert">{erro}</p>}

        <div className={styles.acoes}>
          {aoApagar && !confirmando && <button type="button" className={styles.link} onClick={() => setConfirmando(true)}>Apagar</button>}
          {aoApagar && confirmando && <button type="button" className={`${styles.botao} ${styles.perigo}`} onClick={aoApagar}>Apagar mesmo?</button>}
          <button type="button" className={styles.botao} onClick={() => janela.current.close()}>Cancelar</button>
          <button type="submit" className={`${styles.botao} ${styles.primario}`}>{confirmar}</button>
        </div>
      </form>
    </dialog>
  )
}
