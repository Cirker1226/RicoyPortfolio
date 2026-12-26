import { useState } from 'react'
import styles from './Admin.module.css'
import Moldura from './Moldura.jsx'
import Filtros from './Filtros.jsx'
import FormTrofeu from './FormTrofeu.jsx'
import CardTrofeu from './CardTrofeu.jsx'
import useEditor from './useEditor.js'
import { filtroQueExiste, passaNoFiltro } from '../data/filtros.js'
import { MEDALHAS, erroDaLista, ordenar } from './regrasTrofeus.js'

export default function TelaTrofeus() {
  const editor = useEditor('trofeus', { filtros: [], lista: [] })
  // aqui "lista" é o objeto { filtros, lista } com os filtros criados e os troféus
  const { lista: estante, salvos, mudar } = editor
  const { lista } = estante
  const [escolhido, setFiltro] = useState('todos')
  const filtro = filtroQueExiste(estante, MEDALHAS, escolhido)
  // troféu aberto no formulário: null = fechado, '' = cadastrando, ou o nome dele
  const [aberto, setAberto] = useState(null)

  // recebe o troféu do formulário: troca o antigo ou inclui o novo
  function guardar(trofeu) {
    const nova = []
    const antigo = lista.find((t) => t.tech === aberto)
    for (const item of lista) {
      if (item !== antigo) {
        nova.push(item)
      } else if (antigo.medalha === trofeu.medalha) {
        nova.push(trofeu)
      }
    }
    // troféu novo ou que trocou de medalha vai para o fim do grupo dele
    if (!antigo || antigo.medalha !== trofeu.medalha) {
      nova.push(trofeu)
    }
    mudar({ ...estante, lista: ordenar(nova) })
    setAberto(null)
  }

  function apagar() {
    mudar({ ...estante, lista: lista.filter((t) => t.tech !== aberto) })
    setAberto(null)
  }

  // a estante: um card para cada troféu
  const cards = []
  for (const trofeu of lista) {
    if (passaNoFiltro(trofeu, trofeu.medalha, filtro)) {
      cards.push(
        <li key={trofeu.tech}>
          <CardTrofeu trofeu={trofeu} aoClicar={() => setAberto(trofeu.tech)} />
        </li>
      )
    }
  }

  // quem está no formulário, e os nomes que ele não pode repetir
  let formulario = null
  if (aberto !== null) {
    const trofeu = lista.find((t) => t.tech === aberto)
    const nomesUsados = lista.filter((t) => t !== trofeu).map((t) => t.tech.toLowerCase())
    formulario = (
      <FormTrofeu
        trofeu={trofeu}
        filtrosCriados={estante.filtros}
        nomesUsados={nomesUsados}
        aoGuardar={guardar}
        aoApagar={apagar}
        aoFechar={() => setAberto(null)}
      />
    )
  }

  return (
    <Moldura titulo="Sala de Troféus" ajuda="Toque em um troféu para editar." editor={editor} erro={salvos && erroDaLista(estante)} aoSalvar={() => editor.salvar()}>
      <button className={`${styles.botao} ${styles.primario} ${styles.inclinado}`} onClick={() => setAberto('')}>
        + Novo troféu
      </button>
      <Filtros
        dados={estante}
        prontos={MEDALHAS}
        campo="medalha"
        chave="tech"
        titulo="Troféus deste filtro"
        bolinhas={styles}
        corDaBolinha="background"
        filtro={filtro}
        aoEscolher={setFiltro}
        aoMudar={mudar}
      />
      <ul className={styles.estante}>{cards}</ul>
      {formulario}
    </Moldura>
  )
}
