import { useState } from 'react'
import Janela from '../components/Janela.jsx'
import Campo from '../components/Campo.jsx'
import Opcoes from '../components/Opcoes.jsx'
import Posicao from '../components/Posicao.jsx'
import { CONTAGENS, erroDoNumero } from '../regras/regrasPiloto.js'

export default function FormNumero({ numero, outros, posicaoAtual, aoGuardar, aoApagar, aoFechar }) {
  const [nome, setNome] = useState(numero ? numero.nome : '')
  const [conta, setConta] = useState(numero ? numero.conta : '')
  const [valor, setValor] = useState(numero ? numero.valor : '')
  const [posicao, setPosicao] = useState(posicaoAtual)
  const [erro, setErro] = useState('')

  function enviar() {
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
      <Posicao total={outros.length + 1} valor={posicao} aoMudar={setPosicao} />
    </Janela>
  )
}
