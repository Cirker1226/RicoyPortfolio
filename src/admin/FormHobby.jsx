import { useState } from 'react'
import styles from './Admin.module.css'
import { CardHobby } from '../components/Hobbies.jsx'
import Janela from './Janela.jsx'
import Campo from './Campo.jsx'
import EscolherFoto from './EscolherFoto.jsx'
import { MAXIMO_DE_FOTOS, erroDoHobby } from './regrasHobbies.js'

// formulário para criar ou editar um card ("hobby" vem vazio quando é novo)
export default function FormHobby({ hobby, numero, enderecoDaFoto, aoGuardar, aoApagar, aoFechar }) {
  const [titulo, setTitulo] = useState(hobby ? hobby.titulo : '')
  const [descricao, setDescricao] = useState(hobby ? hobby.descricao : '')
  const [fotos, setFotos] = useState(hobby ? hobby.fotos : [])
  const [erro, setErro] = useState('')

  const novo = { titulo: titulo.trim(), descricao: descricao.trim(), fotos }

  function enviar() {
    const problema = erroDoHobby(novo)
    setErro(problema)
    if (problema === '') {
      aoGuardar(novo)
    }
  }

  function tirar(foto) {
    setFotos(fotos.filter((f) => f !== foto))
    setErro('')
  }

  const miniaturas = []
  for (const foto of fotos) {
    miniaturas.push(
      <li key={foto}>
        <img src={enderecoDaFoto(foto)} alt={`Foto ${miniaturas.length + 1}`} />
        <button type="button" className={styles.link} onClick={() => tirar(foto)}>Tirar</button>
      </li>
    )
  }

  // a mesma foto escolhida duas vezes entra uma vez só
  function incluir(foto) {
    if (!fotos.includes(foto)) {
      setFotos([...fotos, foto])
    }
  }

  return (
    <Janela
      titulo={hobby ? 'Editar card' : 'Novo card'}
      confirmar={hobby ? 'Pronto' : 'Incluir'}
      erro={erro}
      aoEnviar={enviar}
      aoMexer={() => setErro('')}
      aoApagar={aoApagar}
      aoFechar={aoFechar}
    >
      <div className={styles.previaProjeto} inert>
        <CardHobby hobby={{ ...novo, titulo: novo.titulo || 'Novo card', fotos: fotos.map(enderecoDaFoto) }} numero={numero} />
      </div>

      <Campo nome="Título" maxLength={30} valor={titulo} aoMudar={setTitulo} />
      <Campo nome="Descrição" ajuda={`${descricao.length}/250`} linhas={4} maxLength={250} valor={descricao} aoMudar={setDescricao} />

      <fieldset className={styles.campo}>
        <legend>Fotos <small>{fotos.length} de {MAXIMO_DE_FOTOS}</small></legend>
        <ul className={styles.fotos}>{miniaturas}</ul>
        {fotos.length < MAXIMO_DE_FOTOS && (
          <div className={styles.foto}>
            <EscolherFoto texto="+ Incluir foto" aoEscolher={incluir} aoErrar={setErro} />
          </div>
        )}
      </fieldset>
    </Janela>
  )
}
