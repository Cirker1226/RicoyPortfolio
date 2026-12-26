import { useState } from 'react'
import styles from '../css/Admin.module.css'
import { prepararFoto } from '../utils/foto.js'

export default function EscolherFoto({ texto, aoEscolher, aoErrar }) {
  const [preparando, setPreparando] = useState(false)

  async function escolher(evento) {
    const campo = evento.target
    if (campo.files.length === 0) {
      return
    }
    setPreparando(true)
    try {
      aoEscolher(await prepararFoto(campo.files[0]))
      aoErrar('')
    } catch {
      aoErrar('Não consegui abrir essa foto. Tente outra, em JPG ou PNG.')
    }
    campo.value = ''
    setPreparando(false)
  }

  return (
    <label className={styles.botao}>
      <input type="file" accept="image/*" disabled={preparando} onChange={escolher} />
      {preparando ? 'Preparando…' : texto}
    </label>
  )
}
