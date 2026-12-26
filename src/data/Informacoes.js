import { periodo } from './Temporada.js'
import { piloto } from './Piloto.js'

// calcula a idade: só faz aniversário depois que o dia e o mês chegam
export function calcularIdade(dia, mes, ano, hoje = new Date()) {
  const idade = hoje.getFullYear() - ano
  const mesAtual = hoje.getMonth() + 1

  if (mesAtual < mes || (mesAtual === mes && hoje.getDate() < dia)) {
    return idade - 1
  }
  return idade
}

export const Informacoes = {
  nome: 'Matheus',
  sobrenome: 'Henrique',
  apelido: 'Ricoy',
  numero: calcularIdade(22, 8, 2007),
  cargo: 'Front-End Developer',

  // vêm da Ficha do Piloto, para mudar em um lugar só
  cidade: piloto.cidade,
  estado: piloto.estado,

  instituicao: piloto.equipe,
  bacharelal: piloto.categoria,
  periodo,

  tecnico: 'Proz Educação',
  curso: 'Técnico em Analise e Desenvolvimento de Sistemas',
}