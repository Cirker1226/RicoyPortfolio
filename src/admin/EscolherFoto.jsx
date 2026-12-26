import { useState } from 'react'
import styles from './Admin.module.css'
import { prepararFoto } from './foto.js'

// botão que abre as fotos do celular ou do computador e devolve a foto já preparada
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
    campo.value = '' // deixa escolher a mesma foto de novo
    setPreparando(false)
  }

  return (
    <label className={styles.botao}>
      <input type="file" accept="image/*" disabled={preparando} onChange={escolher} />
      {preparando ? 'Preparando…' : texto}
    </label>
  )
}
