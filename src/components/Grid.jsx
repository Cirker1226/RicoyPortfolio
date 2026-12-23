import { useState } from 'react'
import styles from '../css/Grid.module.css'
import { Informacoes } from '../data/Informacoes'
import { grid } from '../data/Grid'
import { garagem } from '../data/Garagem'

// quantos projetos cabem no terminal sem ele crescer
const MAXIMO = 6

// linhas de velocidade do fundo
const RISCOS = 12
const CHANCE_VERMELHA = 0.7 // 0.7 = em média, 7 de cada 10 são vermelhas

// número aleatório entre min e max
function aleatorio(min, max) {
    return min + Math.random() * (max - min)
}

// sorteia a altura, o comprimento e a cor da linha
function sortearVisual() {
    return {
        top: `${aleatorio(3, 97)}%`,
        width: `${aleatorio(160, 380)}px`,
        vermelha: Math.random() < CHANCE_VERMELHA,
    }
}

// sorteia a duração e o atraso (negativo: cada uma começa em um ponto diferente)
function sortearTempo() {
    return {
        animationDuration: `${aleatorio(3.2, 5)}s`,
        animationDelay: `-${aleatorio(0, 5)}s`,
    }
}

// uma linha de velocidade: a cada volta ela é sorteada de novo
function Risco() {
    const [visual, setVisual] = useState(sortearVisual)
    const [tempo] = useState(sortearTempo)

    return (
        <i
            className={visual.vermelha ? styles.vermelha : ''}
            style={{ top: visual.top, width: visual.width, ...tempo }}
            onAnimationIteration={() => setVisual(sortearVisual())}
        ></i>
    )
}

export default function Grid() {
    const [aba, setAba] = useState('piloto')

    // linhas de velocidade passando no fundo
    const velocidade = []
    for (let i = 0; i < RISCOS; i++) {
        velocidade.push(<Risco key={i} />)
    }

    // o cursor que pisca no fim do código
    const cursor = <i className={styles.cursor} aria-hidden="true"></i>

    // piloto.js: cada item é uma linha do código
    let codigo = [
        <span className={styles.com}>{'// piloto.js · temporada 2026'}</span>,
        <><span className={styles.kw}>const </span><span className={styles.var}>piloto</span>{' = {'}</>,
        <>{'  '}<span className={styles.prop}>nome</span>{': '}<span className={styles.str}>"{Informacoes.nome} {Informacoes.apelido}"</span>,</>,
        <>{'  '}<span className={styles.prop}>numero</span>{': '}<span className={styles.num}>{Informacoes.numero}</span>,</>,
        <>{'  '}<span className={styles.prop}>equipe</span>{': '}<span className={styles.str}>"{Informacoes.instituicao}"</span>,</>,
        <>{'  '}<span className={styles.prop}>curso</span>{': '}<span className={styles.str}>"{Informacoes.bacharelal}"</span>,</>,
        <>{'  '}<span className={styles.prop}>role</span>{': '}<span className={styles.str}>"{Informacoes.cargo}"</span>,</>,
        <>{'  '}<span className={styles.prop}>periodo</span>{': '}<span className={styles.num}>{Informacoes.periodo}</span>,</>,
        <>{'  '}<span className={styles.prop}>base</span>{': '}<span className={styles.str}>"{Informacoes.cidade}"</span>,</>,
        <>{'  '}<span className={styles.prop}>status</span>{': '}<span className={styles.str}>"{grid.status}"</span>,</>,
        '};',
        '',
        <><span className={styles.fn}>largada</span>(<span className={styles.var}>piloto</span>);{cursor}</>,
    ]

    // garagem.java: os projetos vêm da lista da Garagem
    if (aba === 'garagem') {
        codigo = [
            <span className={styles.com}>{'// garagem.java · '}{garagem.lista.length} projetos</span>,
            <><span className={styles.kw}>class </span><span className={styles.var}>Garagem</span>{' {'}</>,
            <>{'  '}<span className={styles.var}>String</span>{'[] '}<span className={styles.prop}>projetos</span>{' = {'}</>,
        ]
        for (const projeto of garagem.lista.slice(0, MAXIMO)) {
            codigo.push(<>{'    '}<span className={styles.str}>"{projeto.nome}"</span>,</>)
        }
        if (garagem.lista.length > MAXIMO) {
            codigo.push(<span className={styles.com}>{'    // + '}{garagem.lista.length - MAXIMO} na garagem</span>)
        }
        codigo.push('  };', <>{'}'}{cursor}</>)
    }

    // numera as linhas e separa cada uma para poder ser digitada (--i é a ordem)
    const numeros = []
    const linhas = []
    for (let i = 0; i < codigo.length; i++) {
        numeros.push(i + 1)
        linhas.push(<span key={i} className={styles.linha} style={{ '--i': i }}>{codigo[i]}</span>)
    }

    return (
        <section className={styles.hero} id="inicio">
            <div className={styles.numero} aria-hidden="true">{Informacoes.numero}</div>
            <div className={styles.velocidade} aria-hidden="true">{velocidade}</div>

            <div className={styles.conteudo}>
                <p className={styles.tag}>{grid.tag}</p>
                <h1 className={styles.titulo}>{Informacoes.nome}<br /><span>{Informacoes.apelido}</span></h1>
                <p className={styles.sub}>{grid.descricao}</p>
                <div className={styles.botoes}>
                    <a href="#garagem" className={`${styles.btn} ${styles.primario}`}>Ver projetos ›</a>
                    <a href="#radio" className={`${styles.btn} ${styles.secundario}`}>Chamar no rádio</a>
                </div>
            </div>

            <aside className={styles.lado}>
                <div className={styles.terminal}>
                    <div className={styles.barra}>
                        <div className={styles.luzes} aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
                        <button type="button" className={`${styles.aba} ${aba === 'piloto' ? styles.abaAtiva : ''}`} aria-pressed={aba === 'piloto'} onClick={() => setAba('piloto')}>piloto.js</button>
                        <button type="button" className={`${styles.aba} ${aba === 'garagem' ? styles.abaAtiva : ''}`} aria-pressed={aba === 'garagem'} onClick={() => setAba('garagem')}>garagem.java</button>
                    </div>


                    {/* Terminal da direita */}

                    <div className={styles.corpo}>
                        <pre className={styles.linhas} aria-hidden="true">{numeros.join('\n')}</pre>
                        {/* o key recria o código ao trocar de aba, e aí ele é digitado de novo */}
                        <pre key={aba} className={`${styles.codigo} ${aba === 'piloto' ? styles.largada : ''}`}>{linhas}</pre>
                    </div>

                    <div className={styles.status}>
                        <span>⎇ main · ✓ 0 problemas</span>
                        <span>{aba === 'piloto' ? 'JavaScript' : 'Java'}</span>
                    </div>
                </div>
            </aside>
        </section>
    )
}