import { useEffect } from 'react'
import styles from '../css/Admin.module.css'
import { MENU, TELAS } from '../utils/rotas.js'

export default function Moldura({ titulo, ajuda, editor, erro, aoSalvar, children }) {
  const { salvos, lista, local, aviso, salvando, mudou, mudar, sair } = editor

  useEffect(() => {
    document.title = `${titulo} · Editor`
  }, [titulo])

  if (salvos === null && aviso.texto === '') {
    return (
      <main className={`${styles.pagina} ${styles.entrar}`}>
        <p role="status">Carregando…</p>
      </main>
    )
  }

  const abas = []
  for (const item of TELAS) {
    const atual = item.endereco === window.location.pathname
    abas.push(
      <a key={item.endereco} href={item.endereco} className={atual ? styles.abaAtiva : ''} aria-current={atual ? 'page' : undefined}>
        {item.nome}
      </a>
    )
  }

  return (
    <main className={styles.pagina}>
      <nav className={styles.menu}>
        <a href={MENU}>☰ Menu</a>
        {abas}
        <a href="/" className={styles.verSite}>Ver site ↗</a>
        {salvos !== null && !local && <button className={styles.link} onClick={sair}>Sair</button>}
      </nav>
      <h1 className={styles.titulo}><span>Editor</span> {titulo}</h1>
      <p className={styles.ajuda}>{ajuda}</p>

      {salvos !== null && children}

      <div className={`${styles.barra} ${mudou || erro || aviso.texto !== '' ? styles.visivel : ''}`}>
        <p className={erro ? styles.erro : styles[aviso.tipo]} role="status">
          {erro || aviso.texto || (mudou ? 'Mudanças não salvas' : '')}
          {aviso.semLogin && <> <a href="/api/editor?acao=entrar" target="_blank">Entrar em outra aba</a></>}
        </p>
        {mudou && (
          <>
            <button className={styles.botao} disabled={salvando} onClick={() => mudar(salvos)}>Descartar</button>
            <button className={`${styles.botao} ${styles.primario}`} disabled={salvando || Boolean(erro) || lista.length === 0} onClick={aoSalvar}>
              {local ? 'Salvar' : 'Publicar'}{salvando && '…'}
            </button>
          </>
        )}
      </div>
    </main>
  )
}
