import site from '../css/Trofeus.module.css'
import { Taca } from '../components/Trofeus.jsx'
import { MEDALHAS } from './regrasTrofeus.js'

// o troféu igual ao da Sala de Troféus: vira botão na estante e prévia no formulário
export default function CardTrofeu({ trofeu, aoClicar }) {
  const classes = `${site.trofeu} ${site[trofeu.medalha]}`
  const medalha = MEDALHAS.find((m) => m.id === trofeu.medalha)
  const conteudo = (
    <>
      <Taca icone={trofeu.icone} />
      <span className={site.placa}>{trofeu.tech || 'Novo troféu'}</span>
      <span className={site.nivel}>{medalha.nome} · {trofeu.ano || '----'}</span>
    </>
  )

  if (!aoClicar) {
    return <div className={classes}>{conteudo}</div>
  }
  return <button className={classes} title={`Editar ${trofeu.tech}`} onClick={aoClicar}>{conteudo}</button>
}
