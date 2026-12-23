// calcula a idade: só faz aniversário depois que o dia e o mês chegam
export function calcularIdade(dia, mes, ano, hoje = new Date()) {
  const idade = hoje.getFullYear() - ano
  const mesAtual = hoje.getMonth() + 1 // no JavaScript, janeiro é o mês 0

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

  cidade: 'Belo Horizonte',
  estado: 'MG',

  instituicao: 'PUC Minas',
  bacharelal : 'Eng. de Software',
  periodo: 2,

  tecnico: 'Proz Educação',
  curso: 'Técnico em Analise e Desenvolvimento de Sistemas',
}