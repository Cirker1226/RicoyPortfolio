export const GPS = 8

export const SITUACOES = [
  { id: 'iniciar', nome: 'A iniciar' },
  { id: 'atual', nome: 'Em andamento' },
  { id: 'concluida', nome: 'Concluída' },
]

export function erroDaLista(temporada) {
  if (!Number.isInteger(temporada?.gp) || temporada.gp < 1 || temporada.gp > GPS) {
    return 'Escolha o GP atual.'
  }
  if (!SITUACOES.some((s) => s.id === temporada.situacao)) {
    return 'Escolha a situação do GP.'
  }
  return ''
}

export function textoDoArquivo({ gp, situacao }) {
  return JSON.stringify({ gp, situacao }, null, 2) + '\n'
}
