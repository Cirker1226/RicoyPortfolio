import styles from '../css/Piloto.module.css'
import { piloto } from '../data/Piloto.js'
import { Informacoes } from '../data/Informacoes.js'
import { garagem } from '../data/Garagem.js'
import { Trabalhos } from '../data/Trabalhos.js'

// números que o site conta sozinho:
// equipes = filtro "Equipes" (Trabalhos.js); projetos = lista da Garagem
const contagens = {
  equipes: Trabalhos.length,
  projetos: garagem.lista.length,
}

// a ficha recebe os dados para o editor poder mostrar a prévia
export function Ficha({ piloto }) {
  const numeros = []
  for (const { nome, conta, valor } of piloto.numeros) {
    numeros.push(
      <div key={nome} className={styles.stat}><strong>{conta === '' ? valor : contagens[conta]}</strong><span>{nome}</span></div>
    )
  }

  return (
    <div className={styles.ficha}>  
      <div className={styles.foto}>
        <img className={styles.retrato} src={piloto.foto} alt="Foto de Matheus Ricoy" />
        <div className={styles.nome}>
          <small>{piloto.cidade} - {piloto.estado}</small>
          <strong>{Informacoes.nome.toUpperCase()} {Informacoes.apelido.toUpperCase()}</strong>
        </div>
      </div>

      <div>
        <dl className={styles.dados}>
          <div><dt>Equipe</dt><dd>{piloto.equipe}</dd></div>
          <div><dt>Categoria</dt><dd>{piloto.categoria}</dd></div>
          <div><dt>Período</dt><dd>{piloto.periodo}</dd></div>
          <div><dt>Técnico</dt><dd>{piloto.tecnico}</dd></div>
          <div><dt>Base</dt><dd>{piloto.base}</dd></div>
          <div><dt>Status</dt><dd className={styles.verde}>{piloto.status}</dd></div>
        </dl>

        <p className={styles.bio}>{piloto.bio}</p>

        {numeros.length > 0 && <div className={styles.stats}>{numeros}</div>}
      </div>
    </div>
  )
}

export default function Piloto() {
  return (
    <section className={styles.secao} id="piloto">
      <h2 className={styles.titulo}><span>{piloto.secao}</span> {piloto.titulo}</h2>
      <p className={styles.subtitulo}>{piloto.subtitulo}</p>

      <Ficha piloto={piloto} />
    </section>
  )
}