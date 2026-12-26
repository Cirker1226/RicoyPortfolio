// os textos e as fotos ficam no Hobbies.json, que é o arquivo que o editor (/admin/hobbies) altera
import dados from './Hobbies.json'

export const hobbies = {
  secao: '02',
  titulo: 'Fora das Pistas',
  ...dados,
}
