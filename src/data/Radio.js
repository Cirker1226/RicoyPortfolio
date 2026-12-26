// os textos e os canais ficam no Radio.json, que é o arquivo que o editor (/admin/radio) altera
import dados from './Radio.json'

export const radio = {
  secao: '07',
  titulo: 'Rádio da Equipe',
  ...dados,
}
