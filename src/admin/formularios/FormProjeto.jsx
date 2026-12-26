import { useState } from 'react'
import styles from '../css/Admin.module.css'
import site from '../../css/Garagem.module.css'
import { Projeto } from '../../components/Garagem.jsx'
import Janela from '../components/Janela.jsx'
import Campo from '../components/Campo.jsx'
import Opcoes from '../components/Opcoes.jsx'
import Marcar from '../components/Marcar.jsx'
import Posicao from '../components/Posicao.jsx'
import EscolherFoto from '../components/EscolherFoto.jsx'
import { PNEUS, erroDoProjeto } from '../regras/regrasProjetos.js'

const VAZIO = { nome: '', pneu: 'macio', descricao: '', techs: [], imagem: '', codigo: '', demo: '', filtros: [] }

export default function FormProjeto({ projeto, filtrosCriados, posicaoAtual, total, nomesUsados, enderecoDaFoto, aoGuardar, aoApagar, aoFechar }) {
  const [dados, setDados] = useState(projeto ?? VAZIO)
  const [techs, setTechs] = useState(dados.techs.join(', '))
  const [fotoNova, setFotoNova] = useState('')
  const [posicao, setPosicao] = useState(posicaoAtual)
  const [erro, setErro] = useState('')

  function mudar(campo, valor) {
    setDados({ ...dados, [campo]: valor })
  }

  function tirarFoto() {
    mudar('imagem', '')
    setFotoNova('')
  }

  const temFoto = dados.imagem !== '' || fotoNova !== ''

  const novo = {
    ...dados,
    nome: dados.nome.trim(),
    descricao: dados.descricao.trim(),
    techs: techs.split(',').map((t) => t.trim()).filter((t) => t !== ''),
    codigo: dados.codigo.trim(),
    demo: dados.demo.trim(),
  }

  const previa = {
    ...novo,
    nome: novo.nome || 'Novo projeto',
    techs: [...new Set(novo.techs)],
    imagem: fotoNova || enderecoDaFoto(dados.imagem),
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
      <div className={styles.previaProjeto} inert>
        <Projeto projeto={previa} posicao={posicao} />
      </div>

      <div className={styles.foto}>
        <EscolherFoto texto={temFoto ? 'Trocar foto' : 'Escolher foto'} aoEscolher={setFotoNova} aoErrar={setErro} />
        {temFoto && <button type="button" className={styles.link} onClick={tirarFoto}>Tirar</button>}
      </div>

      <Campo nome="Nome" maxLength={50} valor={dados.nome} aoMudar={(v) => mudar('nome', v)} />
      <Opcoes
        titulo="Tipo"
        grupo="pneu"
        opcoes={PNEUS}
        marcada={dados.pneu}
        aoMarcar={(v) => mudar('pneu', v)}
        enfeite={(pneu) => <i className={`${site.bolinha} ${site[pneu.id]}`} />}
      />
      {filtrosCriados.length > 0 && (
        <Marcar titulo="Filtros" ajuda="opcional" opcoes={filtrosCriados.map((f) => f.nome)} marcadas={dados.filtros} aoMudar={(v) => mudar('filtros', v)} />
      )}
      <Campo nome="Descrição" ajuda={`${dados.descricao.length}/300`} linhas={4} maxLength={300} valor={dados.descricao} aoMudar={(v) => mudar('descricao', v)} />
      <Campo nome="Tecnologias" ajuda="separadas por vírgula" placeholder="React, Node.js" valor={techs} aoMudar={setTechs} />
      <Campo nome="Link do código" ajuda="opcional" type="url" placeholder="https://github.com/…" valor={dados.codigo} aoMudar={(v) => mudar('codigo', v)} />
      <Campo nome="Link da demo" ajuda="opcional" type="url" placeholder="https://…" valor={dados.demo} aoMudar={(v) => mudar('demo', v)} />
      <Posicao titulo="Posição no grid" total={total} valor={posicao} aoMudar={setPosicao} escrever={(i) => `P${i}`} />
    </Janela>
  )
}
