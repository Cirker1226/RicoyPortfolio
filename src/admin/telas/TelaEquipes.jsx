import { useState } from 'react'
import styles from '../css/Admin.module.css'
import { Equipe } from '../../components/Equipes.jsx'
import { completarPeriodo } from '../../utils/calculos.js'
import Moldura from '../components/Moldura.jsx'
import FormEquipe from '../formularios/FormEquipe.jsx'
import useEditor from '../hooks/useEditor.js'
import { TIPOS_DE_EQUIPE } from '../regras/regrasEquipes.js'

export default function TelaEquipes() {
  const editor = useEditor('equipes')
  const { lista, mudar } = editor
  const [aberto, setAberto] = useState(null)

  function guardar(equipe, posicao) {
    const outras = lista.filter((e) => e.nome !== aberto)
    const nova = []
    for (const tipo of TIPOS_DE_EQUIPE) {
      const grupo = outras.filter((e) => e.tipo === tipo.id)
      if (tipo.id === equipe.tipo) {
        grupo.splice(posicao - 1, 0, equipe)
      }
      nova.push(...grupo)
    }
    mudar(nova)
    setAberto(null)
  }

  function apagar() {
    mudar(lista.filter((e) => e.nome !== aberto))
    setAberto(null)
  }

  const grupos = []
  for (const tipo of TIPOS_DE_EQUIPE) {
    const cards = []
    for (const equipe of lista) {
      if (equipe.tipo === tipo.id) {
        cards.push(
          <li key={equipe.nome} className={styles.projeto} style={{ '--cor': equipe.cor }}>
            <div inert><Equipe item={completarPeriodo(equipe)} /></div>
            <button aria-label={`Editar ${equipe.nome}`} onClick={() => setAberto(equipe.nome)} />
          </li>
        )
      }
    }
    grupos.push(
      <section key={tipo.id}>
        <h2 className={styles.parte}>{tipo.nome}</h2>
        <ul className={`${styles.garagem} ${styles.equipes}`}>{cards}</ul>
      </section>
    )
  }

  let formulario = null
  if (aberto !== null) {
    const equipe = lista.find((e) => e.nome === aberto)
    formulario = (
      <FormEquipe
        equipe={equipe}
        outras={lista.filter((e) => e !== equipe)}
        posicaoAtual={equipe && lista.filter((e) => e.tipo === equipe.tipo).indexOf(equipe) + 1}
        aoGuardar={guardar}
        aoApagar={equipe && lista.length > 1 ? apagar : undefined}
        aoFechar={() => setAberto(null)}
      />
    )
  }

  return (
    <Moldura titulo="Equipes" ajuda="Toque em uma equipe para editar." editor={editor} aoSalvar={() => editor.salvar()}>
      <button className={`${styles.botao} ${styles.primario} ${styles.inclinado}`} onClick={() => setAberto('')}>
        + Nova equipe
      </button>
      {grupos}
      {formulario}
    </Moldura>
  )
}
