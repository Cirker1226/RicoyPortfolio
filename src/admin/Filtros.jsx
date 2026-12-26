import { useState } from 'react'
import styles from './Admin.module.css'
import FormFiltro from './FormFiltro.jsx'
import { passaNoFiltro } from '../data/filtros.js'

// botões de filtro com a quantidade de cada um, mais os botões de criar e editar filtros
// "campo" é onde o item guarda o filtro pronto: 'pneu' ou 'medalha'
// "bolinhas" diz a classe da bolinha de cada opção; nos criados, "corDaBolinha" pinta com a cor
export default function Filtros({ dados, prontos, campo, chave, titulo, bolinhas, corDaBolinha, filtro, aoEscolher, aoMudar }) {
  // filtro aberto no formulário: null = fechado, '' = criando, ou o nome dele
  const [aberto, setAberto] = useState(null)

  const botoes = []
  for (const opcao of [{ id: 'todos', nome: 'Todos' }, ...prontos, ...dados.filtros]) {
    // o filtro criado não tem id: usa o nome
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
