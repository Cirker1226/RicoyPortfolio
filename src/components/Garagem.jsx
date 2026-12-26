import { useState, useEffect, useRef } from 'react'
import styles from '../css/Garagem.module.css'
import { garagem } from '../data/Garagem.js'
import { filtrosComItens, passaNoFiltro } from '../data/filtros.js'

// quantas linhas de projetos aparecem antes do "Ver mais"
const LINHAS = 2
// no celular (1 por linha), duas linhas seriam só 2 projetos, então mostra pelo menos 3
const MINIMO = 3

// nome do pneu que aparece no canto de cada card
const nomes = {
  macio: 'Macio',
  medio: 'Médio',
  duro: 'Duro',
}

export function Projeto({ projeto, posicao }) {
    let foto = <div className={styles.semFoto}>screenshot do projeto</div>
    if (projeto.imagem !== '') {
        foto = (
            <div className={styles.degrade}>
                <img className={styles.foto} loading="lazy" src={projeto.imagem} alt={`Tela do projeto ${projeto.nome}`} />
            </div>
        )
    }
    
    // etiqueta para cada tecnologia
    const chips = []

    for (const tech of projeto.techs) {
        
        // push para inclui-r no array
        chips.push(<span key={tech} className={styles.chip}>{tech}</span>)
    }

    // os links só aparecem se existirem no garagem.js
    let linkCodigo = null
    if (projeto.codigo) {
        linkCodigo = <a href={projeto.codigo} target="_blank" rel="noreferrer">Código ↗</a>
    }

    let linkDemo = null
    if (projeto.demo) {
        linkDemo = <a href={projeto.demo} target="_blank" rel="noreferrer">Demo ↗</a>
    }

    return (
        <article className={`${styles.projeto} ${styles[projeto.pneu]}`}>
      {foto}

      <div className={styles.topo}>
        <span className={styles.posicao}>P{posicao}</span>
        <span className={styles.composto}>
          <i className={`${styles.bolinha} ${styles[projeto.pneu]}`} />
          {nomes[projeto.pneu]}
        </span>
      </div>

      <h3>{projeto.nome}</h3>
      <p>{projeto.descricao}</p>

      <div className={styles.chips}>{chips}</div>
      <div className={styles.links}>
        {linkCodigo}
        {linkDemo}
      </div>
    </article>
  )
}

export default function Garagem() {
    const [filtro, setFiltro] = useState('todos')
    const [verTudo, setVerTudo] = useState(false)
    const [colunas, setColunas] = useState(3)
    const grade = useRef(null)

    // conta quantos projetos cabem por linha, e conta de novo se a tela mudar de tamanho
    useEffect(() => {
        const observador = new ResizeObserver(() => {
            const larguras = getComputedStyle(grade.current).gridTemplateColumns
            setColunas(larguras.split(' ').length)
        })
        observador.observe(grade.current)
        return () => observador.disconnect()
    }, [])

    const limite = Math.max(colunas * LINHAS, MINIMO)
    
    // monta um card para cada projeto do filtro escolhido
    const cards = []
    for (let i = 0; i < garagem.lista.length; i++) {
        
        const projeto = garagem.lista[i]

        if (passaNoFiltro(projeto, projeto.pneu, filtro)) {
            // push para inclui-r no array
            cards.push(<Projeto key={projeto.nome} projeto={projeto} posicao={i + 1} />)
    }
  }

  // com a lista fechada, mostra só os primeiros
  let visiveis = cards
  if (verTudo === false) {
    visiveis = cards.slice(0, limite)
  }

  // o botão só aparece se tiver mais projetos do que o limite
  let botaoVerMais = null
  if (cards.length > limite) {
    botaoVerMais = (
      <div className={styles.mais}>
        <button className={styles.verMais} aria-expanded={verTudo} onClick={() => setVerTudo(!verTudo)}>
          {verTudo ? 'Ver menos ▲' : 'Ver mais ▼'}
        </button>
      </div>
    )
  }

  // troca o filtro e volta a lista para fechada
  function escolher(id) {
    setFiltro(id)
    setVerTudo(false)
  }

  // devolve a classe "ativo" só para o filtro marcado (igual ao Header)
  function classeFiltro(id) {

    if (filtro === id) {
      return `${styles.filtro} ${styles.ativo}`
    }

    return styles.filtro
  }

  // filtros criados no editor
  const criados = []
  for (const { nome, cor } of filtrosComItens(garagem)) {
    criados.push(
      <button key={nome} className={classeFiltro(nome)} onClick={() => escolher(nome)}><i className={styles.bolinha} style={{ borderColor: cor }} />{nome}</button>
    )
  }

  return (
    <section className={styles.secao} id="garagem">
      <h2 className={styles.titulo}><span>{garagem.secao}</span> {garagem.titulo}</h2>
      <p className={styles.subtitulo}>{garagem.subtitulo}</p>

      <div className={styles.filtros}>
        <button className={classeFiltro('todos')} onClick={() => escolher('todos')}>Todos</button>
        <button className={classeFiltro('macio')} onClick={() => escolher('macio')}><i className={`${styles.bolinha} ${styles.macio}`} />Front-end</button>
        <button className={classeFiltro('medio')} onClick={() => escolher('medio')}><i className={`${styles.bolinha} ${styles.medio}`} />Back-end</button>
        <button className={classeFiltro('duro')} onClick={() => escolher('duro')}><i className={`${styles.bolinha} ${styles.duro}`} />Full-stack</button>
        {criados}
      </div>

      <div className={styles.projetos} ref={grade}>
        {visiveis}
      </div>

      {botaoVerMais}
    </section>
  )
}