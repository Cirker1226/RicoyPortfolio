// os textos ficam no Piloto.json, que é o arquivo que o editor (/admin/piloto) altera
import dados from './Piloto.json'
import { periodo, TOTAL } from './Temporada.js'

// completa os textos do arquivo com o que é calculado
export function montarPiloto(textos) {
  return {
    ...textos,
    secao: '01',
    titulo: 'Ficha do Piloto',
    foto: `/${textos.foto}`,
    periodo: `${periodo}º de ${TOTAL}`,
    base: `${textos.cidade}, ${textos.estado}`,
    status: `● ${textos.status}`,
  }
}

export const piloto = montarPiloto(dados)
