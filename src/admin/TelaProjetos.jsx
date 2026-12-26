import { useState } from 'react'
import styles from './Admin.module.css'
import site from '../css/Garagem.module.css'
import { Projeto } from '../components/Garagem.jsx'
import Moldura from './Moldura.jsx'
import Filtros from './Filtros.jsx'
import FormProjeto from './FormProjeto.jsx'
import useEditor from './useEditor.js'
import useFotos from './useFotos.js'
import { filtroQueExiste, passaNoFiltro } from '../data/filtros.js'
import { PNEUS, erroDaLista, fotosDaLista } from './regrasProjetos.js'

export default function TelaProjetos() {
  const editor = useEditor('projetos', { filtros: [], lista: [] })
  // aqui "lista" é o objeto { filtros, lista } com os filtros criados e os projetos
  const { lista: garagem, salvos, local, mudar } = editor
  const { lista } = garagem
  const [escolhido, setFiltro] = useState('todos')
  const filtro = filtroQueExiste(garagem, PNEUS, escolhido)
  const { enderecoDaFoto, incluirFotos, fotosNovas } = useFotos('garagem', local)
  // projeto aberto no formulário: null = fechado, '' = cadastrando, ou o nome dele
  const [aberto, setAberto] = useState(null)

  // recebe o projeto do formulário e coloca na posição escolhida
  function guardar(projeto, posicao, fotoNova) {
    const pronto = { ...projeto }
    if (fotoNova !== '') {
      pronto.imagem = incluirFotos(projeto.nome, [fotoNova])[0]
    }
    const nova = lista.filter((p) => p.nome !== aberto)
    nova.splice(posicao - 1, 0, pronto)
    mudar({ ...garagem, lista: nova })
    setAberto(null)
  }

  function apagar() {
    mudar({ ...garagem, lista: lista.filter((p) => p.nome !== aberto) })
    setAberto(null)
  }

  function salvar() {
    editor.salvar({ fotos: fotosNovas(fotosDaLista(garagem), fotosDaLista(salvos)) })
  }

  // um card igual ao do site para cada projeto, com um botão invisível por cima
  const cards = []
  for (let i = 0; i < lista.length; i++) {
    const projeto = lista[i]
    if (passaNoFiltro(projeto, projeto.pneu, filtro)) {
      cards.push(
        <li key={projeto.nome} className={styles.projeto}>
          <div inert>
            <Projeto projeto={{ ...projeto, imagem: enderecoDaFoto(projeto.imagem) }} posicao={i + 1} />
          </div>
          <button aria-label={`Editar ${projeto.nome}`} onClick={() => setAberto(projeto.nome)} />
        </li>
      )
    }
  }

  let formulario = null
  if (aberto !== null) {
    const indice = lista.findIndex((p) => p.nome === aberto)
    const projeto = lista[indice]
    formulario = (
      <FormProjeto
        projeto={projeto}
        filtrosCriados={garagem.filtros}
        posicaoAtual={projeto ? indice + 1 : lista.length + 1}
        total={projeto ? lista.length : lista.length + 1}
        nomesUsados={lista.filter((p) => p !== projeto).map((p) => p.nome.toLowerCase())}
        enderecoDaFoto={enderecoDaFoto}
        aoGuardar={guardar}
        aoApagar={apagar}
        aoFechar={() => setAberto(null)}
      />
    )
  }

  return (
    <Moldura titulo="Garagem" ajuda="Toque em um projeto para editar." editor={editor} erro={salvos && erroDaLista(garagem)} aoSalvar={salvar}>
      <button className={`${styles.botao} ${styles.primario} ${styles.inclinado}`} onClick={() => setAberto('')}>
        + Novo projeto
      </button>
      <Filtros
        dados={garagem}
        prontos={PNEUS}
        campo="pneu"
        chave="nome"
        titulo="Projetos deste filtro"
        bolinhas={site}
        corDaBolinha="borderColor"
        filtro={filtro}
        aoEscolher={setFiltro}
        aoMudar={mudar}
      />
      <ul className={styles.garagem}>{cards}</ul>
      {formulario}
    </Moldura>
  )
}
