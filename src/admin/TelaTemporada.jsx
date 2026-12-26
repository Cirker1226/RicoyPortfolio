import styles from './Admin.module.css'
import site from '../css/Temporada.module.css'
import { Etapa } from '../components/Temporada.jsx'
import { TOTAL, calcularPeriodo, montarEtapas } from '../data/Temporada.js'
import Moldura from './Moldura.jsx'
import useEditor from './useEditor.js'
import { SITUACOES } from './regrasTemporada.js'

// escolhe o GP atual; os outros se ajustam sozinhos
export default function TelaTemporada() {
  const editor = useEditor('temporada', { gp: 1, situacao: 'iniciar' })
  // aqui "lista" é o objeto { gp, situacao }
  const { lista: atual, mudar } = editor

  const gps = []
  for (let i = 1; i <= TOTAL; i++) {
    gps.push(
      <label key={i} className={styles.medalha}>
        <input type="radio" name="gp" checked={atual.gp === i} onChange={() => mudar({ ...atual, gp: i })} />
        R{i}
      </label>
    )
  }

  const situacoes = []
  for (const opcao of SITUACOES) {
    situacoes.push(
      <label key={opcao.id} className={styles.medalha}>
        <input
          type="radio"
          name="situacao"
          checked={atual.situacao === opcao.id}
          onChange={() => mudar({ ...atual, situacao: opcao.id })}
        />
        {opcao.nome}
      </label>
    )
  }

  // prévia: as mesmas etapas do site, já com a escolha feita aqui
  const etapas = []
  for (const etapa of montarEtapas(atual)) {
    etapas.push(<Etapa key={etapa.rodada} etapa={etapa} />)
  }

  return (
    <Moldura titulo="Temporada" ajuda="Escolha o GP em que você está." editor={editor} aoSalvar={() => editor.salvar()}>
      <div className={styles.duas}>
        <div>
          <fieldset className={styles.campo}>
            <legend>GP atual</legend>
            <div className={styles.gps}>{gps}</div>
          </fieldset>
          <fieldset className={styles.campo}>
            <legend>Situação</legend>
            <div className={styles.situacoes}>{situacoes}</div>
          </fieldset>
          <p className={styles.resumo}>
            Na Ficha, no terminal e em Equipes: <strong>{calcularPeriodo(atual)}º de {TOTAL} períodos</strong>
          </p>
        </div>
        <ol className={site.calendario} inert>{etapas}</ol>
      </div>
    </Moldura>
  )
}
