// a lista fica no Trofeus.json, que é o arquivo que o editor (/admin) altera
import dados from './Trofeus.json'

export const trofeus = {
  secao: '03',
  titulo: 'Sala de Troféus',
  subtitulo: 'Cada tecnologia que já usei de verdade virou um troféu na estante. Os apagados são os próximos que quero conquistar.',
  ...dados, // os filtros criados e a lista
}
