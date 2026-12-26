// as equipes ficam no Equipes.json, que é o arquivo que o editor (/admin/equipes) altera
import lista from './Equipes.json'

export const Trabalhos = lista.filter((equipe) => equipe.tipo === 'trabalho')
