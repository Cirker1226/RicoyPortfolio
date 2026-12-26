import { useState } from 'react'
import styles from './Admin.module.css'
import Janela from './Janela.jsx'
import site from '../css/Garagem.module.css'
import { Projeto } from '../components/Garagem.jsx'
import Marcar from './Marcar.jsx'
import EscolherFoto from './EscolherFoto.jsx'
import { PNEUS, erroDoProjeto } from './regrasProjetos.js'

// 'React, Vite,' vira ['React', 'Vite']
function separarTechs(texto) {
  return texto.split(',').map((t) => t.trim()).filter((t) => t !== '')
}

// formulário para cadastrar ou editar um projeto ("projeto" vem vazio quando é novo)
export default function FormProjeto({ projeto, filtrosCriados, posicaoAtual, total, nomesUsados, enderecoDaFoto, aoGuardar, aoApagar, aoFechar }) {
  const [nome, setNome] = useState(projeto ? projeto.nome : '')
  const [pneu, setPneu] = useState(projeto ? projeto.pneu : 'macio')
  const [descricao, setDescricao] = useState(projeto ? projeto.descricao : '')
  const [techs, setTechs] = useState(projeto ? projeto.techs.join(', ') : '')
  const [codigo, setCodigo] = useState(projeto ? projeto.codigo : '')
  const [demo, setDemo] = useState(projeto ? projeto.demo : '')
  const [filtros, setFiltros] = useState(projeto ? projeto.filtros : [])
  const [posicao, setPosicao] = useState(posicaoAtual)
  // "imagem" é a foto que já estava no projeto; "fotoNova" é a escolhida agora
  const [imagem, setImagem] = useState(projeto ? projeto.imagem : '')
  const [fotoNova, setFotoNova] = useState('')
  const [erro, setErro] = useState('')

  function tirarFoto() {
    setImagem('')
    setFotoNova('')
  }

  const pneus = []
  for (const opcao of PNEUS) {
    pneus.push(
      <label key={opcao.id} className={styles.medalha}>
        <input type="radio" name="pneu" checked={pneu === opcao.id} onChange={() => setPneu(opcao.id)} />
        <i className={`${site.bolinha} ${site[opcao.id]}`} />
        {opcao.nome}
      </label>
    )
  }

  const posicoes = []
  for (let i = 1; i <= total; i++) {
    posicoes.push(<option key={i} value={i}>P{i}</option>)
  }

  const listaTechs = separarTechs(techs)
  const novo = { nome: nome.trim(), pneu, descricao: descricao.trim(), techs: listaTechs, imagem, codigo: codigo.trim(), demo: demo.trim(), filtros }
  const temFoto = imagem !== '' || fotoNova !== ''

  // na prévia, tecnologia repetida enquanto digita aparece uma vez só
  const previa = {
    ...novo,
    nome: novo.nome || 'Novo projeto',
    techs: [...new Set(listaTechs)],
    imagem: fotoNova || enderecoDaFoto(imagem),
  }

  function enviar() {
    let problema = erroDoProjeto(novo)
    if (problema === '' && nomesUsados.includes(novo.nome.toLowerCase())) {
      problema = `Já existe um projeto chamado "${novo.nome}".`
    }
    setErro(problema)
    if (problema === '') {
      aoGuardar(novo, posicao, fotoNova)
    }
  }

  return (
    <Janela
      titulo={projeto ? 'Editar projeto' : 'Novo projeto'}
      confirmar={projeto ? 'Pronto' : 'Incluir'}
      erro={erro}
      aoEnviar={enviar}
      aoMexer={() => setErro('')}
      aoApagar={projeto && aoApagar}
      aoFechar={aoFechar}
    >
      {/* prévia: muda junto com o que é preenchido */}
      <div className={styles.previaProjeto} inert>
        <Projeto projeto={previa} posicao={posicao} />
      </div>

      <div className={styles.foto}>
        <EscolherFoto texto={temFoto ? 'Trocar foto' : 'Escolher foto'} aoEscolher={setFotoNova} aoErrar={setErro} />
        {temFoto && <button type="button" className={styles.link} onClick={tirarFoto}>Tirar</button>}
      </div>

      <label className={styles.campo}>
        Nome
        <input value={nome} maxLength={50} autoComplete="off" onChange={(e) => setNome(e.target.value)} />
      </label>

      <fieldset className={styles.campo}>
        <legend>Tipo</legend>
        <div className={styles.medalhas}>{pneus}</div>
      </fieldset>

      {filtrosCriados.length > 0 && (
        <Marcar titulo="Filtros" ajuda="opcional" opcoes={filtrosCriados.map((f) => f.nome)} marcadas={filtros} aoMudar={setFiltros} />
      )}

      <label className={styles.campo}>
        Descrição <small>{descricao.length}/300</small>
        <textarea value={descricao} rows={4} maxLength={300} onChange={(e) => setDescricao(e.target.value)} />
      </label>

      <label className={styles.campo}>
        Tecnologias <small>separadas por vírgula</small>
        <input value={techs} placeholder="React, Node.js" autoComplete="off" onChange={(e) => setTechs(e.target.value)} />
      </label>

      <label className={styles.campo}>
        Link do código <small>opcional</small>
        <input type="url" value={codigo} placeholder="https://github.com/…" onChange={(e) => setCodigo(e.target.value)} />
      </label>

      <label className={styles.campo}>
        Link da demo <small>opcional</small>
        <input type="url" value={demo} placeholder="https://…" onChange={(e) => setDemo(e.target.value)} />
      </label>

      <label className={styles.campo}>
        Posição no grid
        <select value={posicao} onChange={(e) => setPosicao(Number(e.target.value))}>{posicoes}</select>
      </label>
    </Janela>
  )
}
