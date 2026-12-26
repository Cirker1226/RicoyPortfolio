import { useState, useEffect } from 'react'
import styles from './Admin.module.css'
import Janela from './Janela.jsx'
import Marcar from './Marcar.jsx'
import Icone from './Icone.jsx'
import CardTrofeu from './CardTrofeu.jsx'
import { buscarIcones, procurar } from './icones.js'
import { MEDALHAS, erroDoTrofeu } from './regrasTrofeus.js'

// formulário para cadastrar ou editar um troféu ("trofeu" vem vazio quando é novo)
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

  // procura pelo que está na busca; se ela estiver vazia, pelo nome do troféu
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

  const medalhas = []
  for (const opcao of MEDALHAS) {
    medalhas.push(
      <label key={opcao.id} className={`${styles.medalha} ${styles[opcao.id]}`}>
        <input type="radio" name="medalha" checked={medalha === opcao.id} onChange={() => setMedalha(opcao.id)} />
        <i className={`${styles.bolinha} ${styles[opcao.id]}`} />
        {opcao.nome}
      </label>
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
      {/* prévia: muda junto com o que é preenchido */}
      <div className={styles.previa} aria-hidden="true">
        <CardTrofeu trofeu={{ tech, icone, medalha, ano }} />
      </div>

      <label className={styles.campo}>
        Tecnologia
        <input value={tech} maxLength={30} autoComplete="off" onChange={(e) => setTech(e.target.value)} />
      </label>

      <fieldset className={styles.campo}>
        <legend>Medalha</legend>
        <div className={styles.medalhas}>{medalhas}</div>
      </fieldset>

      {filtrosCriados.length > 0 && (
        <Marcar titulo="Filtros" ajuda="opcional" opcoes={filtrosCriados.map((f) => f.nome)} marcadas={filtros} aoMudar={setFiltros} />
      )}

      <label className={styles.campo}>
        {medalha === 'futuro' ? 'Ano da meta' : 'Ano da conquista'}
        <input value={ano} inputMode="numeric" maxLength={4} onChange={(e) => setAno(e.target.value)} />
      </label>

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
