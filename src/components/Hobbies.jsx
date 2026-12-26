import { useState, useEffect } from 'react'
import styles from '../css/Hobbies.module.css'
import { hobbies } from '../data/Hobbies.js'

export function CardHobby({ hobby, numero }) {
  const [atual, setAtual] = useState(0)
  const total = hobby.fotos.length

  // troca a foto sozinho a cada 5 segundos
  useEffect(() => {
    if (total < 2) {
      return
    }
    const timer = setTimeout(() => {
      setAtual((atual + 1) % total)
    }, 5000)
    return () => clearTimeout(timer)
  }, [atual, total])

  // no editor, a lista pode diminuir enquanto a última foto está aparecendo
  const foto = Math.min(atual, total - 1)

  // uma barrinha para cada foto
  const pontos = []
  for (let i = 0; i < total; i++) {
    pontos.push(<button key={i} disabled={foto === i} onClick={() => setAtual(i)}></button>)
  }

  return (
    <article className={styles.fav}>
      <span className={styles.fantasma}>0{numero}</span>

      <div className={styles.galeria}>
        {total > 0 && (
          <figure className={styles.foto} key={foto}>
            <img src={hobby.fotos[foto]} alt="" loading="lazy" />
          </figure>
        )}

        <div className={styles.pontos}>{pontos}</div>
      </div>

      <h3>{hobby.titulo}</h3>
      <p>{hobby.descricao}</p>
    </article>
  )
}

export default function Hobbies() {
  const cards = []
  for (let i = 0; i < hobbies.lista.length; i++) {
    cards.push(<CardHobby key={i} hobby={hobbies.lista[i]} numero={i + 1} />)
  }

  return (
    <section className={styles.secao} id="hobbies">
      <h2 className={styles.titulo}><span>{hobbies.secao}</span> {hobbies.titulo}</h2>
      <p className={styles.subtitulo}>{hobbies.subtitulo}</p>

      <div className={styles.favoritos}>
        {cards}
      </div>
    </section>
  )
}
