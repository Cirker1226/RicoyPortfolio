import { useState } from 'react'
import styles from '../css/Admin.module.css'
import Moldura from '../components/Moldura.jsx'
import Filtros from '../components/Filtros.jsx'
import FormTrofeu from '../formularios/FormTrofeu.jsx'
import CardTrofeu from '../components/CardTrofeu.jsx'
import useEditor from '../hooks/useEditor.js'
import { filtroQueExiste, passaNoFiltro } from '../../utils/filtros.js'
import { MEDALHAS, erroDaLista, ordenar } from '../regras/regrasTrofeus.js'

export default function TelaTrofeus() {
  const editor = useEditor('trofeus', { filtros: [], lista: [] })
  const { lista: estante, salvos, mudar } = editor
  const { lista } = estante
  const [escolhido, setFiltro] = useState('todos')
  const filtro = filtroQueExiste(estante, MEDALHAS, escolhido)
  const [aberto, setAberto] = useState(null)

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
