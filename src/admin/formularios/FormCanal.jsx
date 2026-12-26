import { useState } from 'react'
import styles from '../css/Admin.module.css'
import Janela from '../components/Janela.jsx'
import Campo from '../components/Campo.jsx'
import Opcoes from '../components/Opcoes.jsx'
import Posicao from '../components/Posicao.jsx'
import { ACOES, ICONES, erroDoCanal } from '../regras/regrasRadio.js'

const VAZIO = { nome: '', icone: 'globe', frequencia: 99.5, acao: 'abrir', texto: '', link: '' }

const OPCOES_DE_ICONE = ICONES.map((id) => ({ id, nome: id, soEnfeite: true }))

export default function FormCanal({ canal, outros, posicaoAtual, aoGuardar, aoApagar, aoFechar }) {
  const [dados, setDados] = useState(canal ?? VAZIO)
  const [frequencia, setFrequencia] = useState(String(dados.frequencia).replace('.', ','))
  const [posicao, setPosicao] = useState(posicaoAtual)
  const [erro, setErro] = useState('')

  function mudar(campo, valor) {
    setDados({ ...dados, [campo]: valor })
  }

  function enviar() {
    const novo = {
      ...dados,
      nome: dados.nome.trim(),
      texto: dados.texto.trim(),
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
      <Posicao total={outros.length + 1} valor={posicao} aoMudar={setPosicao} escrever={(i) => `CH 0${i}`} />
    </Janela>
  )
}
