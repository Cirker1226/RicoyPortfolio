import { useState } from 'react'
import styles from './Admin.module.css'
import { Ficha } from '../components/Piloto.jsx'
import { montarPiloto } from '../data/Piloto.js'
import Moldura from './Moldura.jsx'
import Campo from './Campo.jsx'
import FormNumero from './FormNumero.jsx'
import EscolherFoto from './EscolherFoto.jsx'
import useEditor from './useEditor.js'
import useFotos from './useFotos.js'
import { CAMPOS, CONTAGENS, MAXIMO_DE_NUMEROS, erroDaLista, fotosDaLista } from './regrasPiloto.js'

export default function TelaPiloto() {
  const editor = useEditor('piloto', null)
  // aqui "lista" é o objeto com os textos da ficha
  const { lista: piloto, salvos, local, mudar } = editor
  const { enderecoDaFoto, incluirFotos, fotosNovas } = useFotos('piloto', local)
  const [erroDaFoto, setErroDaFoto] = useState('')
  // número aberto no formulário: null = fechado, '' = criando, ou o nome dele
  const [aberto, setAberto] = useState(null)

  function guardar(numero, posicao) {
    const numeros = piloto.numeros.filter((n) => n.nome !== aberto)
    numeros.splice(posicao - 1, 0, numero)
    mudar({ ...piloto, numeros })
    setAberto(null)
  }

  function apagar() {
    mudar({ ...piloto, numeros: piloto.numeros.filter((n) => n.nome !== aberto) })
    setAberto(null)
  }

  let conteudo = null
  let erro = ''
  if (piloto !== null) {
    erro = erroDaLista(piloto)

    const campos = []
    for (const { id, nome, maximo, linhas } of CAMPOS) {
      campos.push(
        <Campo
          key={id}
          nome={nome}
          ajuda={linhas && `${piloto[id].length}/${maximo}`}
          linhas={linhas}
          maxLength={maximo}
          valor={piloto[id]}
          aoMudar={(valor) => mudar({ ...piloto, [id]: valor })}
        />
      )
    }

    const linhasDosNumeros = []
    for (const numero of piloto.numeros) {
      linhasDosNumeros.push(
        <li key={numero.nome}>
          <button aria-label={`Editar ${numero.nome}`} onClick={() => setAberto(numero.nome)}>
            {numero.nome}
            <small>{numero.valor || CONTAGENS.find((c) => c.id === numero.conta).nome}</small>
          </button>
        </li>
      )
    }

    let formulario = null
    if (aberto !== null) {
      const numero = piloto.numeros.find((n) => n.nome === aberto)
      formulario = (
        <FormNumero
          numero={numero}
          outros={piloto.numeros.filter((n) => n !== numero)}
          posicaoAtual={numero ? piloto.numeros.indexOf(numero) + 1 : piloto.numeros.length + 1}
          aoGuardar={guardar}
          aoApagar={numero && apagar}
          aoFechar={() => setAberto(null)}
        />
      )
    }

    conteudo = (
      <div className={styles.duas}>
        <div>
          <div className={styles.foto}>
            <EscolherFoto
              texto="Trocar foto"
              aoEscolher={(foto) => mudar({ ...piloto, foto: incluirFotos('piloto', [foto])[0] })}
              aoErrar={setErroDaFoto}
            />
          </div>
          {erroDaFoto !== '' && <p className={styles.erro} role="alert">{erroDaFoto}</p>}
          {campos}
          <h2 className={styles.parte}>Números</h2>
          {linhasDosNumeros.length > 0 && <ul className={styles.canais}>{linhasDosNumeros}</ul>}
          {piloto.numeros.length < MAXIMO_DE_NUMEROS && (
            <button className={`${styles.botao} ${styles.novoCard}`} onClick={() => setAberto('')}>+ Novo número</button>
          )}
          <p className={styles.resumo}>O período e a idade se atualizam sozinhos.</p>
        </div>
        <div inert>
          <Ficha piloto={{ ...montarPiloto(piloto), foto: enderecoDaFoto(piloto.foto) }} />
        </div>
        {formulario}
      </div>
    )
  }

  function salvar() {
    editor.salvar({ fotos: fotosNovas(fotosDaLista(piloto), fotosDaLista(salvos)) })
  }

  return (
    <Moldura titulo="Ficha do Piloto" ajuda="Mude os textos e veja como fica na prévia." editor={editor} erro={erro} aoSalvar={salvar}>
      {conteudo}
    </Moldura>
  )
}
