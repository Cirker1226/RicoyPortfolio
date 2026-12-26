import { useState } from 'react'
import styles from '../css/Admin.module.css'
import FormFiltro from '../formularios/FormFiltro.jsx'
import { passaNoFiltro } from '../../utils/filtros.js'

export default function Filtros({ dados, prontos, campo, chave, titulo, bolinhas, corDaBolinha, filtro, aoEscolher, aoMudar }) {
  const [aberto, setAberto] = useState(null)

  const botoes = []
  for (const opcao of [{ id: 'todos', nome: 'Todos' }, ...prontos, ...dados.filtros]) {
    const id = opcao.id ?? opcao.nome
    const quantos = dados.lista.filter((item) => passaNoFiltro(item, item[campo], id)).length
    botoes.push(
      <button
        key={id}
        className={`${styles.filtro} ${filtro === id ? styles.ativo : ''}`}
        aria-pressed={filtro === id}
        onClick={() => aoEscolher(id)}
      >
        {id !== 'todos' && <i className={`${bolinhas.bolinha} ${bolinhas[id] ?? ''}`} style={opcao.cor && { [corDaBolinha]: opcao.cor }} />}
        {opcao.nome} <small>{quantos}</small>
      </button>
    )
  }

  function guardar(novos, nome) {
    aoMudar(novos)
    aoEscolher(nome)
    setAberto(null)
  }

  const criadoAtivo = dados.filtros.some((f) => f.nome === filtro)

  return (
    <div className={styles.filtros}>
      {botoes}
      <button className={`${styles.filtro} ${styles.criar}`} onClick={() => setAberto('')}>+ Criar filtro</button>
      {criadoAtivo && <button className={styles.link} onClick={() => setAberto(filtro)}>Editar filtro</button>}
      {aberto !== null && (
        <FormFiltro
          filtro={dados.filtros.find((f) => f.nome === aberto)}
          dados={dados}
          prontos={prontos}
          chave={chave}
          titulo={titulo}
          aoGuardar={guardar}
          aoFechar={() => setAberto(null)}
        />
      )}
    </div>
  )
}
