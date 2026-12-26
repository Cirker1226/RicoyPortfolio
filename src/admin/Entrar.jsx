import { useEffect } from 'react'
import styles from './Admin.module.css'

const ERROS = {
  conta: 'Essa conta do GitHub não pode editar este portfólio.',
  login: 'O login não foi concluído. Tente de novo.',
}

// tela de login, para quem ainda não entrou
export default function Entrar() {
  const erro = ERROS[new URLSearchParams(window.location.search).get('erro')]

  useEffect(() => {
    document.title = 'Entrar · Editor'
  }, [])

  return (
    <main className={`${styles.pagina} ${styles.entrar}`}>
      <h1>Editor</h1>
      <p>Só o dono do portfólio entra aqui.</p>
      {erro && <p className={styles.erro} role="alert">{erro}</p>}
      <a className={`${styles.botao} ${styles.primario} ${styles.inclinado}`} href="/api/editor?acao=entrar">
        <i className="bi bi-github" aria-hidden="true"></i> Entrar com GitHub
      </a>
      <a className={styles.voltar} href="/">Voltar ao site</a>
    </main>
  )
}
