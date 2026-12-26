import { useState } from 'react'
import styles from './Admin.module.css'
import { Equipe } from '../components/Equipes.jsx'
import { completarPeriodo } from '../data/Ensinos.js'
import Moldura from './Moldura.jsx'
import FormEquipe from './FormEquipe.jsx'
import useEditor from './useEditor.js'
import { TIPOS_DE_EQUIPE } from './regrasEquipes.js'

export default function TelaEquipes() {
  const editor = useEditor('equipes')
  const { lista, mudar } = editor
  // equipe aberta no formulário: null = fechado, '' = cadastrando, ou o nome dela
  const [aberto, setAberto] = useState(null)

  // coloca a equipe na posição escolhida, dentro do grupo dela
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

  // um grupo para cada tipo, como nos filtros do site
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
        // o site precisa de pelo menos uma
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
