import { useState } from 'react'
import styles from './Admin.module.css'
import Janela from './Janela.jsx'
import Campo from './Campo.jsx'
import Opcoes from './Opcoes.jsx'
import { ACOES, ICONES, erroDoCanal } from './regrasRadio.js'

const VAZIO = { nome: '', icone: 'globe', frequencia: 99.5, acao: 'abrir', texto: '', link: '' }

// só o desenho aparece; o nome fica para o leitor de tela
const OPCOES_DE_ICONE = ICONES.map((id) => ({ id, nome: id, soEnfeite: true }))

// formulário para cadastrar ou editar um canal ("canal" vem vazio quando é novo)
export default function FormCanal({ canal, outros, posicaoAtual, aoGuardar, aoApagar, aoFechar }) {
  const [dados, setDados] = useState(canal ?? VAZIO)
  const [frequencia, setFrequencia] = useState(String(dados.frequencia).replace('.', ','))
  const [posicao, setPosicao] = useState(posicaoAtual)
  const [erro, setErro] = useState('')

  function mudar(campo, valor) {
    setDados({ ...dados, [campo]: valor })
  }

  const posicoes = []
  for (let i = 1; i <= outros.length + 1; i++) {
    posicoes.push(<option key={i} value={i}>CH 0{i}</option>)
  }

  function enviar() {
    const novo = {
      ...dados,
      nome: dados.nome.trim(),
      texto: dados.texto.trim(),
      // canal de copiar não tem link
      link: dados.acao === 'abrir' ? dados.link.trim() : '',
      frequencia: Number(frequencia.replace(',', '.')),
    }
    let problema = erroDoCanal(novo)
    if (problema === '' && outros.some((c) => c.nome.toLowerCase() === novo.nome.toLowerCase())) {
      problema = `Já existe um canal chamado "${novo.nome}".`
    }
    setErro(problema)
    if (problema === '') {
      aoGuardar(novo, posicao)
    }
  }

  return (
    <Janela
      titulo={canal ? 'Editar canal' : 'Novo canal'}
      confirmar={canal ? 'Pronto' : 'Incluir'}
      erro={erro}
      aoEnviar={enviar}
      aoMexer={() => setErro('')}
      aoApagar={aoApagar}
      aoFechar={aoFechar}
    >
      <Campo nome="Nome" maxLength={20} valor={dados.nome} aoMudar={(v) => mudar('nome', v)} />
      <Opcoes
        titulo="Ícone"
        grupo="icone"
        opcoes={OPCOES_DE_ICONE}
        marcada={dados.icone}
        aoMarcar={(v) => mudar('icone', v)}
        enfeite={(icone) => <i className={`bi bi-${icone.id}`} aria-hidden="true"></i>}
        classe={styles.icones}
      />
      <Opcoes titulo="O que o botão faz" grupo="acao" opcoes={ACOES} marcada={dados.acao} aoMarcar={(v) => mudar('acao', v)} />
      <Campo
        nome="Texto"
        ajuda={dados.acao === 'copiar' ? 'é o que será copiado' : 'aparece embaixo do nome'}
        maxLength={80}
        valor={dados.texto}
        aoMudar={(v) => mudar('texto', v)}
      />
      {dados.acao === 'abrir' && (
        <Campo nome="Link" type="url" placeholder="https://…" valor={dados.link} aoMudar={(v) => mudar('link', v)} />
      )}
      <Campo nome="Frequência" ajuda="de 88 a 108, só enfeite do monitor" inputMode="decimal" maxLength={5} valor={frequencia} aoMudar={setFrequencia} />
      <label className={styles.campo}>
        Posição
        <select value={posicao} onChange={(e) => setPosicao(Number(e.target.value))}>{posicoes}</select>
      </label>
    </Janela>
  )
}
