import { useState } from 'react'
import styles from './Admin.module.css'
import Janela from './Janela.jsx'
import Campo from './Campo.jsx'
import Marcar from './Marcar.jsx'
import { erroDosFiltros } from './regrasFiltros.js'

// formulário para criar ou editar um filtro dos projetos ou dos troféus
// "chave" é o campo com o nome de cada item: 'nome' nos projetos, 'tech' nos troféus
export default function FormFiltro({ filtro, dados, prontos, chave, titulo, aoGuardar, aoFechar }) {
  const [nome, setNome] = useState(filtro ? filtro.nome : '')
  const [cor, setCor] = useState(filtro ? filtro.cor : '#a64dff')
  const [marcados, setMarcados] = useState(
    filtro ? dados.lista.filter((item) => item.filtros.includes(filtro.nome)).map((item) => item[chave]) : []
  )
  const [erro, setErro] = useState('')

  // devolve os dados com o filtro trocado por "novo" (sem "novo", ele é apagado)
  function trocar(novo) {
    const filtros = dados.filtros.map((f) => (f === filtro ? novo : f)).filter(Boolean)
    if (!filtro) {
      filtros.push(novo)
    }
    const lista = dados.lista.map((item) => {
      const outros = item.filtros.filter((f) => f !== filtro?.nome)
      if (novo && marcados.includes(item[chave])) {
        outros.push(novo.nome)
      }
      return { ...item, filtros: outros }
    })
    return { filtros, lista }
  }

  function enviar() {
    const novo = { nome: nome.trim(), cor }
    const prontoParaGuardar = trocar(novo)
    const problema = erroDosFiltros(prontoParaGuardar, prontos)
    setErro(problema)
    if (problema === '') {
      aoGuardar(prontoParaGuardar, novo.nome)
    }
  }

  return (
    <Janela
      titulo={filtro ? 'Editar filtro' : 'Criar filtro'}
      confirmar={filtro ? 'Pronto' : 'Criar'}
      erro={erro}
      aoEnviar={enviar}
      aoMexer={() => setErro('')}
      aoApagar={filtro && (() => aoGuardar(trocar(null), 'todos'))}
      aoFechar={aoFechar}
    >
      <Campo nome="Nome" maxLength={20} valor={nome} aoMudar={setNome} />
      <label className={styles.campo}>
        Cor
        <input type="color" className={styles.cor} value={cor} onChange={(e) => setCor(e.target.value)} />
      </label>
      <Marcar
        titulo={titulo}
        ajuda="sem nenhum, o filtro não aparece no site"
        opcoes={dados.lista.map((item) => item[chave])}
        marcadas={marcados}
        aoMudar={setMarcados}
      />
    </Janela>
  )
}
