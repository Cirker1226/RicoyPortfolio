// a lista fica no Garagem.json, que é o arquivo que o editor (/admin/projetos) altera
import dados from './Garagem.json'

export const garagem = {
  secao: '04',
  titulo: 'Garagem',
  subtitulo: 'Cada projeto é um carro no grid. O composto do pneu indica o tipo: Macio = front-end, Médio = back-end, Duro = full-stack.',
  ...dados, // os filtros criados e a lista
}
