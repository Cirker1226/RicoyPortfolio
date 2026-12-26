import atual from '../data/Temporada.json'
import semestres from '../data/Semestres.json'
import secoes from '../data/Secoes.json'

export const TOTAL = semestres.length

export function calcularIdade({ dia, mes, ano }, hoje = new Date()) {
  const idade = hoje.getFullYear() - ano
  const mesAtual = hoje.getMonth() + 1

  if (mesAtual < mes || (mesAtual === mes && hoje.getDate() < dia)) {
    return idade - 1
  }
  return idade
}

export function montarEtapas({ gp, situacao }) {
  const etapas = []
  for (let i = 0; i < TOTAL; i++) {
    let status = 'proxima'
    if (i + 1 < gp) {
      status = 'concluida'
    }
    if (i + 1 === gp) {
      status = situacao
    }
    etapas.push({ ...semestres[i], status })
  }
  return etapas
}

// em que período do curso estou: se o GP ainda vai iniciar, continua valendo o anterior
export function calcularPeriodo({ gp, situacao }) {
  if (situacao === 'iniciar' && gp > 1) {
    return gp - 1
  }
  return gp
}

export const periodo = calcularPeriodo(atual)

export function completarPeriodo(equipe) {
  if (equipe.mostrarPeriodo) {
    return { ...equipe, periodo: `${equipe.periodo} · ${periodo}º de ${TOTAL} períodos` }
  }
  return equipe
}

export function montarPiloto(textos) {
  return {
    ...textos,
    ...secoes.piloto,
    foto: `/${textos.foto}`,
    periodo: `${periodo}º de ${TOTAL}`,
    base: `${textos.cidade}, ${textos.estado}`,
    status: `● ${textos.status}`,
  }
}
