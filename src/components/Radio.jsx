import { useState, useEffect } from 'react'
import styles from '../css/Radio.module.css'
import Monitor from './Monitor.jsx'
import { radio as dados } from '../utils/dados.js'

export default function Radio({ radio = dados }) {
  const [sintonizado, setSintonizado] = useState(0)

  const [copiado, setCopiado] = useState('')

  useEffect(() => {
    if (copiado === '') {
      return
    }
    const timer = setTimeout(() => setCopiado(''), 2000)
    return () => clearTimeout(timer)
  }, [copiado])

  async function copiar(canal) {
    try {
      await navigator.clipboard.writeText(canal.texto)
      setCopiado(canal.nome)
    } catch {
      setCopiado('')
    }
  }

  const canais = []
  for (let i = 0; i < radio.canais.length; i++) {
    const canal = radio.canais[i]

    let textoAcao = 'Abrir ›'
    if (canal.acao === 'copiar') {
      textoAcao = 'Copiar'
    }
    if (copiado === canal.nome) {
      textoAcao = 'Copiado ✓'
    }

    const conteudo = (
      <>
        <span className={styles.numero}>CH 0{i + 1}</span>
        <span className={styles.icone}><i className={`bi bi-${canal.icone}`} aria-hidden="true"></i></span>
        <span className={styles.info}>
          <strong>{canal.nome}</strong>
          <small>{canal.texto}</small>
        </span>
        <span className={styles.acao} aria-live="polite">{textoAcao}</span>
      </>
    )

    const sintonizar = () => setSintonizado(i)

    if (canal.acao === 'copiar') {
      canais.push(
        <button key={canal.nome} className={styles.canal} onClick={() => copiar(canal)} onMouseEnter={sintonizar} onFocus={sintonizar}>{conteudo}</button>
      )
    } else {
      canais.push(
        <a key={canal.nome} className={styles.canal} href={canal.link} target="_blank" rel="noreferrer" onMouseEnter={sintonizar} onFocus={sintonizar}>{conteudo}</a>
      )
    }
  }

  return (
    <section className={styles.secao} id="radio">
      <div className={styles.grade}>

        <div>
          <h2 className={styles.titulo}><span>{radio.secao}</span> {radio.titulo}</h2>
          <p className={styles.chamada}>{radio.chamada} <b>{radio.destaque}</b></p>
          <p className={styles.subtitulo}>{radio.subtitulo}</p>
          <Monitor canal={radio.canais[sintonizado]} numero={sintonizado + 1} />
        </div>

        <div className={styles.canais}>
          <div className={styles.canaisTopo}>
            <span>Canais da equipe</span>
            <span className={styles.verde}>● {radio.canais.length} disponíveis</span>
          </div>
          {canais}
        </div>

      </div>
    </section>
  )
}