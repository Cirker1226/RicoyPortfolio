import { useState } from 'react'
import styles from './Admin.module.css'
import { Equipe } from '../components/Equipes.jsx'
import { completarPeriodo } from '../data/Ensinos.js'
import Janela from './Janela.jsx'
import Campo from './Campo.jsx'
import Opcoes from './Opcoes.jsx'
import { TIPOS_DE_EQUIPE, erroDaEquipe } from './regrasEquipes.js'

const VAZIA = {
  tipo: 'trabalho', nome: '', sigla: '', cor: '#a64dff', local: '', modelo: '',
  cargo: '', periodo: '', mostrarPeriodo: false, atual: true, feitos: [],
}

// as mesmas etiquetas do card do site
const SITUACOES = [
  { id: true, nome: 'Atual', sinal: '●' },
  { id: false, nome: 'Concluída', sinal: '🏁' },
]

// formulário para cadastrar ou editar uma equipe ("equipe" vem vazia quando é nova)
export default function FormEquipe({ equipe, outras, posicaoAtual, aoGuardar, aoApagar, aoFechar }) {
  const [dados, setDados] = useState(equipe ?? VAZIA)
  const [feitos, setFeitos] = useState(dados.feitos.join('\n'))
  const [posicao, setPosicao] = useState(posicaoAtual ?? 1)
  const [erro, setErro] = useState('')

  // muda um campo só
  function mudar(campo, valor) {
    setDados({ ...dados, [campo]: valor })
  }

  const nova = {
    ...dados,
    nome: dados.nome.trim(),
    // só a PUC usa: o período dela vem da Temporada (não aparece no formulário)
    mostrarPeriodo: dados.tipo === 'academia' && dados.mostrarPeriodo,
    feitos: feitos.split('\n').map((f) => f.trim()).filter((f) => f !== ''),
  }

  // as posições dependem de quantas equipes do mesmo tipo existem
  const total = outras.filter((e) => e.tipo === dados.tipo).length + 1
  const lugar = Math.min(posicao, total)
  const posicoes = []
  for (let i = 1; i <= total; i++) {
    posicoes.push(<option key={i} value={i}>{i}º</option>)
  }

  function enviar() {
    let problema = erroDaEquipe(nova)
    if (problema === '' && outras.some((e) => e.nome.toLowerCase() === nova.nome.toLowerCase())) {
      problema = `Já existe uma equipe chamada "${nova.nome}".`
    }
    setErro(problema)
    if (problema === '') {
      aoGuardar(nova, lugar)
    }
  }

  return (
    <Janela
      titulo={equipe ? 'Editar equipe' : 'Nova equipe'}
      confirmar={equipe ? 'Pronto' : 'Incluir'}
      erro={erro}
      aoEnviar={enviar}
      aoMexer={() => setErro('')}
      aoApagar={aoApagar}
      aoFechar={aoFechar}
    >
      <div className={styles.previaProjeto} inert>
        <Equipe item={completarPeriodo({ ...nova, nome: nova.nome || 'Nova equipe', feitos: [...new Set(nova.feitos)] })} />
      </div>

      <Opcoes titulo="Onde aparece" grupo="tipo" opcoes={TIPOS_DE_EQUIPE} marcada={dados.tipo} aoMarcar={(v) => mudar('tipo', v)} />
      <Campo nome="Nome" maxLength={50} valor={dados.nome} aoMudar={(v) => mudar('nome', v)} />
      <Campo nome="Sigla" ajuda="até 4 letras" maxLength={4} valor={dados.sigla} aoMudar={(v) => mudar('sigla', v)} />
      <label className={styles.campo}>
        Cor
        <input type="color" className={styles.cor} value={dados.cor} onChange={(e) => mudar('cor', e.target.value)} />
      </label>
      <Campo nome="Cargo ou curso" maxLength={70} valor={dados.cargo} aoMudar={(v) => mudar('cargo', v)} />
      <Campo nome="Local" maxLength={40} placeholder="Belo Horizonte, MG" valor={dados.local} aoMudar={(v) => mudar('local', v)} />
      <Campo nome="Modelo" maxLength={30} placeholder="Presencial, Híbrido…" valor={dados.modelo} aoMudar={(v) => mudar('modelo', v)} />
      <Campo nome="Quando" maxLength={80} placeholder="fev/2024 – jan/2025 · 1 ano" valor={dados.periodo} aoMudar={(v) => mudar('periodo', v)} />

      <Opcoes
        titulo="Situação"
        grupo="situacao"
        opcoes={SITUACOES}
        marcada={dados.atual}
        aoMarcar={(v) => mudar('atual', v)}
        enfeite={(situacao) => <span className={styles.sinal} aria-hidden="true">{situacao.sinal}</span>}
      />

      <Campo nome="O que você fez" ajuda="uma por linha" linhas={6} valor={feitos} aoMudar={setFeitos} />

      <label className={styles.campo}>
        Posição
        <select value={lugar} onChange={(e) => setPosicao(Number(e.target.value))}>{posicoes}</select>
      </label>
    </Janela>
  )
}
