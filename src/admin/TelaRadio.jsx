import { useState } from 'react'
import styles from './Admin.module.css'
import Radio from '../components/Radio.jsx'
import Moldura from './Moldura.jsx'
import Campo from './Campo.jsx'
import FormCanal from './FormCanal.jsx'
import useEditor from './useEditor.js'
import { radio as doSite } from '../data/Radio.js'
import { MAXIMO_DE_CANAIS, erroDaLista } from './regrasRadio.js'

export default function TelaRadio() {
  const editor = useEditor('radio', { chamada: '', destaque: '', subtitulo: '', canais: [] })
  // aqui "lista" é o objeto com os textos e os canais
  const { lista: radio, salvos, mudar } = editor
  const { canais } = radio
  // canal aberto no formulário: null = fechado, '' = cadastrando, ou o nome dele
  const [aberto, setAberto] = useState(null)

  function guardar(canal, posicao) {
    const novos = canais.filter((c) => c.nome !== aberto)
    novos.splice(posicao - 1, 0, canal)
    mudar({ ...radio, canais: novos })
    setAberto(null)
  }

  function apagar() {
    mudar({ ...radio, canais: canais.filter((c) => c.nome !== aberto) })
    setAberto(null)
  }

  const linhas = []
  for (const canal of canais) {
    linhas.push(
      <li key={canal.nome}>
        <button aria-label={`Editar ${canal.nome}`} onClick={() => setAberto(canal.nome)}>
          <i className={`bi bi-${canal.icone}`} aria-hidden="true"></i>
          {canal.nome}
          <small>Editar</small>
        </button>
      </li>
    )
  }

  let formulario = null
  if (aberto !== null) {
    const canal = canais.find((c) => c.nome === aberto)
    formulario = (
      <FormCanal
        canal={canal}
        outros={canais.filter((c) => c !== canal)}
        posicaoAtual={canal ? canais.indexOf(canal) + 1 : canais.length + 1}
        aoGuardar={guardar}
        // o site precisa de pelo menos um
        aoApagar={canal && canais.length > 1 ? apagar : undefined}
        aoFechar={() => setAberto(null)}
      />
    )
  }

  return (
    <Moldura titulo="Rádio" ajuda="Mude os textos e os canais de contato." editor={editor} erro={salvos && erroDaLista(radio)} aoSalvar={() => editor.salvar()}>
      <div className={styles.duas}>
        <div>
          <Campo nome="Chamada" maxLength={30} valor={radio.chamada} aoMudar={(chamada) => mudar({ ...radio, chamada })} />
          <Campo nome="Destaque" ajuda="em vermelho" maxLength={20} valor={radio.destaque} aoMudar={(destaque) => mudar({ ...radio, destaque })} />
          <Campo nome="Texto" linhas={4} maxLength={250} valor={radio.subtitulo} aoMudar={(subtitulo) => mudar({ ...radio, subtitulo })} />
          <h2 className={styles.parte}>Canais</h2>
          <ul className={styles.canais}>{linhas}</ul>
          {canais.length < MAXIMO_DE_CANAIS && <button className={styles.botao} onClick={() => setAberto('')}>+ Novo canal</button>}
        </div>
        <div inert>
          {canais.length > 0 && <Radio radio={{ ...doSite, ...radio }} />}
        </div>
      </div>
      {formulario}
    </Moldura>
  )
}
