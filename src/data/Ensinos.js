// as academias ficam no Equipes.json, que é o arquivo que o editor (/admin/equipes) altera
import lista from './Equipes.json'
import { periodo, TOTAL } from './Temporada.js'

// na faculdade, o período atual vem da Temporada e entra depois da data
export function completarPeriodo(equipe) {
  if (equipe.mostrarPeriodo) {
    return { ...equipe, periodo: `${equipe.periodo} · ${periodo}º de ${TOTAL} períodos` }
  }
  return equipe
}

export const Ensinos = lista.filter((equipe) => equipe.tipo === 'academia').map(completarPeriodo)
