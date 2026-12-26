import { useState, useEffect } from 'react'
import styles from '../css/Admin.module.css'
import Janela from '../components/Janela.jsx'
import Campo from '../components/Campo.jsx'
import Opcoes from '../components/Opcoes.jsx'
import Marcar from '../components/Marcar.jsx'
import Icone from '../components/Icone.jsx'
import CardTrofeu from '../components/CardTrofeu.jsx'
import { buscarIcones, procurar } from '../utils/icones.js'
import { MEDALHAS, erroDoTrofeu } from '../regras/regrasTrofeus.js'

export default function FormTrofeu({ trofeu, filtrosCriados, nomesUsados, aoGuardar, aoApagar, aoFechar }) {
  const [tech, setTech] = useState(trofeu ? trofeu.tech : '')
  const [icone, setIcone] = useState(trofeu ? trofeu.icone : '')
  const [medalha, setMedalha] = useState(trofeu ? trofeu.medalha : 'futuro')
  const [ano, setAno] = useState(trofeu ? String(trofeu.ano) : String(new Date().getFullYear()))
  const [filtros, setFiltros] = useState(trofeu ? trofeu.filtros : [])
  const [busca, setBusca] = useState('')
  const [icones, setIcones] = useState([])
  const [semIcones, setSemIcones] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarIcones().then(setIcones).catch(() => setSemIcones(true))
  }, [])

  const opcoes = []
  for (const item of procurar(icones, busca || tech)) {
    opcoes.push(
      <button
        key={item.icone}
        type="button"
        className={`${styles.opcao} ${icone === item.icone ? styles.ativo : ''}`}
        aria-pressed={icone === item.icone}
        onClick={() => setIcone(item.icone)}
      >
        <Icone icone={item.icone} />
        {item.nome}
      </button>
    )
  }

  function enviar() {
    const novo = { tech: tech.trim(), icone, medalha, ano: Number(ano), filtros }
    let problema = erroDoTrofeu(novo)
    if (problema === '' && nomesUsados.includes(novo.tech.toLowerCase())) {
      problema = `Já existe um troféu chamado "${novo.tech}".`
    }
    setErro(problema)
    if (problema === '') {
      aoGuardar(novo)
    }
  }

  return (
    <Janela
      titulo={trofeu ? 'Editar troféu' : 'Novo troféu'}
      confirmar={trofeu ? 'Pronto' : 'Incluir'}
      erro={erro}
      aoEnviar={enviar}
      aoMexer={() => setErro('')}
      aoApagar={trofeu && aoApagar}
      aoFechar={aoFechar}
    >
      <div className={styles.previa} aria-hidden="true">
        <CardTrofeu trofeu={{ tech, icone, medalha, ano }} />
      </div>

      <Campo nome="Tecnologia" maxLength={30} valor={tech} aoMudar={setTech} />
      <Opcoes
        titulo="Medalha"
        grupo="medalha"
        opcoes={MEDALHAS}
        marcada={medalha}
        aoMarcar={setMedalha}
        enfeite={(opcao) => <i className={`${styles.bolinha} ${styles[opcao.id]}`} />}
      />
      {filtrosCriados.length > 0 && (
        <Marcar titulo="Filtros" ajuda="opcional" opcoes={filtrosCriados.map((f) => f.nome)} marcadas={filtros} aoMudar={setFiltros} />
      )}

      <Campo nome={medalha === 'futuro' ? 'Ano da meta' : 'Ano da conquista'} inputMode="numeric" maxLength={4} valor={ano} aoMudar={setAno} />

      <fieldset className={styles.campo}>
        <legend>Ícone</legend>
        <div className={styles.escolhido}>
          <span>{icone === '' ? 'Nenhum: a taça fica sem logo' : icone.split('-')[0]}</span>
          {icone !== '' && <button type="button" className={styles.link} onClick={() => setIcone('')}>Tirar</button>}
        </div>
        <input value={busca} placeholder="Procurar outro nome" aria-label="Procurar ícone" autoComplete="off" onChange={(e) => setBusca(e.target.value)} />
        <div className={styles.opcoes}>{opcoes}</div>
        {semIcones && <p className={styles.erro}>Não consegui carregar a lista de ícones. Confira sua internet.</p>}
        {icones.length > 0 && opcoes.length === 0 && (busca || tech) !== '' && <p>Nenhum ícone com esse nome.</p>}
      </fieldset>
    </Janela>
  )
}
