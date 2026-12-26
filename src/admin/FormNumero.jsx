import { useState } from 'react'
import styles from './Admin.module.css'
import Janela from './Janela.jsx'
import Campo from './Campo.jsx'
import Opcoes from './Opcoes.jsx'
import { CONTAGENS, erroDoNumero } from './regrasPiloto.js'

// formulário para criar ou editar um número da ficha ("numero" vem vazio quando é novo)
export default function FormNumero({ numero, outros, posicaoAtual, aoGuardar, aoApagar, aoFechar }) {
  const [nome, setNome] = useState(numero ? numero.nome : '')
  const [conta, setConta] = useState(numero ? numero.conta : '')
  const [valor, setValor] = useState(numero ? numero.valor : '')
  const [posicao, setPosicao] = useState(posicaoAtual)
  const [erro, setErro] = useState('')

  const posicoes = []
  for (let i = 1; i <= outros.length + 1; i++) {
    posicoes.push(<option key={i} value={i}>{i}º</option>)
  }

  function enviar() {
    // quem conta sozinho não guarda o número escrito
    const novo = { nome: nome.trim(), conta, valor: conta === '' ? valor.trim() : '' }
    let problema = erroDoNumero(novo)
    if (problema === '' && outros.some((n) => n.nome.toLowerCase() === novo.nome.toLowerCase())) {
      problema = `Já existe um número chamado "${novo.nome}".`
    }
    setErro(problema)
    if (problema === '') {
      aoGuardar(novo, posicao)
    }
  }

  return (
    <Janela
      titulo={numero ? 'Editar número' : 'Novo número'}
      confirmar={numero ? 'Pronto' : 'Incluir'}
      erro={erro}
      aoEnviar={enviar}
      aoMexer={() => setErro('')}
      aoApagar={aoApagar}
      aoFechar={aoFechar}
    >
      <Campo nome="Texto" ajuda="aparece embaixo do número" maxLength={40} placeholder="Litros de café consumidos" valor={nome} aoMudar={setNome} />
      <Opcoes titulo="De onde vem o número" grupo="conta" opcoes={CONTAGENS} marcada={conta} aoMarcar={setConta} />
      {conta === '' && <Campo nome="Número" ajuda="ex.: 120, 10+ ou 2 mil" maxLength={8} valor={valor} aoMudar={setValor} />}
      <label className={styles.campo}>
        Posição
        <select value={posicao} onChange={(e) => setPosicao(Number(e.target.value))}>{posicoes}</select>
      </label>
    </Janela>
  )
}
