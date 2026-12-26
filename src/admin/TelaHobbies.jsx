import { useState } from 'react'
import styles from './Admin.module.css'
import site from '../css/Hobbies.module.css'
import { CardHobby } from '../components/Hobbies.jsx'
import Moldura from './Moldura.jsx'
import Campo from './Campo.jsx'
import FormHobby from './FormHobby.jsx'
import useEditor from './useEditor.js'
import useFotos from './useFotos.js'
import { MAXIMO_DE_CARDS, erroDaLista, fotosDaLista } from './regrasHobbies.js'

export default function TelaHobbies() {
  const editor = useEditor('hobbies', { subtitulo: '', lista: [] })
  // aqui "lista" é o objeto { subtitulo, lista } com os cards
  const { lista: hobbies, salvos, local, mudar } = editor
  const { enderecoDaFoto, incluirFotos, fotosNovas } = useFotos('hobbies', local)
  // número do card aberto no formulário, ou null; o seguinte ao último é um card novo
  const [aberto, setAberto] = useState(null)

  // as fotos novas chegam como "data:..." e ganham um nome aqui
  function guardar(hobby) {
    const nomes = incluirFotos(hobby.titulo, hobby.fotos.filter((foto) => foto.startsWith('data:')))
    const fotos = hobby.fotos.map((foto) => (foto.startsWith('data:') ? nomes.shift() : foto))
    const lista = [...hobbies.lista]
    lista[aberto] = { ...hobby, fotos }
    mudar({ ...hobbies, lista })
    setAberto(null)
  }

  function apagar() {
    mudar({ ...hobbies, lista: hobbies.lista.filter((h, i) => i !== aberto) })
    setAberto(null)
  }

  function salvar() {
    editor.salvar({ fotos: fotosNovas(fotosDaLista(hobbies), fotosDaLista(salvos)) })
  }

  const cards = []
  for (let i = 0; i < hobbies.lista.length; i++) {
    const hobby = hobbies.lista[i]
    cards.push(
      <li key={i} className={styles.projeto}>
        <div inert>
          <CardHobby hobby={{ ...hobby, fotos: hobby.fotos.map(enderecoDaFoto) }} numero={i + 1} />
        </div>
        <button aria-label={`Editar ${hobby.titulo}`} onClick={() => setAberto(i)} />
      </li>
    )
  }

  return (
    <Moldura titulo="Fora das Pistas" ajuda="Toque em um card para mudar o texto e as fotos." editor={editor} erro={salvos && erroDaLista(hobbies)} aoSalvar={salvar}>
      {hobbies.lista.length < MAXIMO_DE_CARDS && (
        <button className={`${styles.botao} ${styles.primario} ${styles.inclinado} ${styles.novoCard}`} onClick={() => setAberto(hobbies.lista.length)}>
          + Novo card
        </button>
      )}
      <Campo
        nome="Frase do topo"
        linhas={2}
        maxLength={300}
        valor={hobbies.subtitulo}
        aoMudar={(subtitulo) => mudar({ ...hobbies, subtitulo })}
      />
      <ul className={`${styles.hobbies} ${site.favoritos}`}>{cards}</ul>
      {aberto !== null && (
        <FormHobby
          hobby={hobbies.lista[aberto]}
          numero={aberto + 1}
          enderecoDaFoto={enderecoDaFoto}
          aoGuardar={guardar}
          // o site precisa de pelo menos um
          aoApagar={aberto < hobbies.lista.length && hobbies.lista.length > 1 ? apagar : undefined}
          aoFechar={() => setAberto(null)}
        />
      )}
    </Moldura>
  )
}
