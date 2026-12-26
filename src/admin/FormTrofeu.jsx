import { useState, useEffect, useRef } from 'react'
import styles from './Admin.module.css'
import Icone from './Icone.jsx'
import CardTrofeu from './CardTrofeu.jsx'
import { buscarIcones, procurar } from './icones.js'
import { MEDALHAS, erroDoTrofeu } from './regrasTrofeus.js'

// formulário para cadastrar ou editar um troféu ("trofeu" vem vazio quando é novo)
export default function FormTrofeu({ trofeu, nomesUsados, aoGuardar, aoApagar, aoFechar }) {
  const [tech, setTech] = useState(trofeu ? trofeu.tech : '')
  const [icone, setIcone] = useState(trofeu ? trofeu.icone : '')
  const [medalha, setMedalha] = useState(trofeu ? trofeu.medalha : 'futuro')
  const [ano, setAno] = useState(trofeu ? String(trofeu.ano) : String(new Date().getFullYear()))
  const [busca, setBusca] = useState('')
  const [icones, setIcones] = useState([])
  const [semIcones, setSemIcones] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState('')
  const janela = useRef(null)

  useEffect(() => {
    janela.current.showModal()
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

  function enviar(evento) {
    evento.preventDefault()
    const novo = { tech: tech.trim(), icone, medalha, ano: Number(ano) }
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
    <dialog className={styles.janela} ref={janela} onClose={aoFechar} aria-labelledby="titulo-form">
      <form onSubmit={enviar} onChange={() => setErro('')} noValidate>
        <h2 id="titulo-form">{trofeu ? 'Editar troféu' : 'Novo troféu'}</h2>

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

        {erro !== '' && <p className={styles.erro} role="alert">{erro}</p>}

        <div className={styles.acoes}>
          {trofeu && !confirmando && <button type="button" className={styles.link} onClick={() => setConfirmando(true)}>Apagar</button>}
          {trofeu && confirmando && <button type="button" className={`${styles.botao} ${styles.perigo}`} onClick={aoApagar}>Apagar mesmo?</button>}
          <button type="button" className={styles.botao} onClick={() => janela.current.close()}>Cancelar</button>
          <button type="submit" className={`${styles.botao} ${styles.primario}`}>{trofeu ? 'Pronto' : 'Incluir'}</button>
        </div>
      </form>
    </dialog>
  )
}
