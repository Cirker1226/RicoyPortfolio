// o GP atual fica no Temporada.json, que é o arquivo que o editor (/admin/temporada) altera
import atual from './Temporada.json'

// os 8 semestres do curso; o status de cada um é calculado a partir do GP atual
const semestres = [
  {
    rodada: 'R1',
    nome: 'GP do 1º Período',
    semestre: '1º semestre · 2026',
    disciplinas: [
      'Computabilidade',
      'Desenvolvimento de Interfaces Web',
      'Filosofia: Lógica e Pensamento Crítico',
      'Fundamentos de Engenharia de Software',
      'Introdução à Algoritmos',
      'Introdução à Computação',
      'Trabalho Interdisciplinar: Desenvolvimento de Aplicações Web',
    ],
  },
  {
    rodada: 'R2',
    nome: 'GP do 2º Período',
    semestre: '2º semestre · 2026',
    disciplinas: [
      'Arquitetura de Computadores',
      'Cálculo I',
      'Desenvolvimento e Integração de Aplicações Web',
      'Interação Humano-Computador',
      'Introdução à Pesquisa em Informática',
      'Metodologias de Extensão Universitária',
      'Programação Modular',
      'Trabalho Interdisciplinar: Desenvolvimento Centrado no Usuário',
    ],
  },
  {
    rodada: 'R3',
    nome: 'GP do 3º Período',
    semestre: '1º semestre · 2027',
    disciplinas: [
      'Bancos de Dados',
      'Cálculo II',
      'Engenharia de Requisitos de Software',
      'Estruturas de Dados',
      'Fundamentos de Sistemas Operacionais',
      'Trabalho Interdisciplinar: Desenvolvimento de Aplicações para Sustentabilidade',
    ],
  },
  {
    rodada: 'R4',
    nome: 'GP do 4º Período',
    semestre: '2º semestre · 2027',
    disciplinas: [
      'Algoritmos em Grafos',
      'Cultura e Práticas DevOps',
      'Desenvolvimento de Carreira Internacional',
      'Gerência de Projetos de Software',
      'Gerência de Requisitos de Software',
      'Optativa I',
      'Projeto de Software',
      'Redes de Computadores',
      'Trabalho Interdisciplinar: Desenvolvimento de Sistemas em Ambientes de Produção',
    ],
  },
  {
    rodada: 'R5',
    nome: 'GP do 5º Período',
    semestre: '1º semestre · 2028',
    disciplinas: [
      'Análise e Projeto de Algoritmos',
      'Desenvolvimento de Aplicações Móveis',
      'Engenharia Econômica para Software',
      'Estatística e Probabilidade',
      'Fundamentos de Inteligência Artificial',
      'Gestão da Produção de Software',
      'Sistemas Distribuídos e Computação em Nuvem',
      'Trabalho Interdisciplinar: Desenvolvimento de Aplicações Inovadoras',
    ],
  },
  {
    rodada: 'R6',
    nome: 'GP do 6º Período',
    semestre: '2º semestre · 2028',
    disciplinas: [
      'Arquitetura de Software',
      'Ciência de Dados e Inteligência Artificial',
      'Modelagem e Avaliação de Desempenho',
      'Optativa II',
      'Segurança em Desenvolvimento de Software',
      'Teste de Software',
      'Tópicos Especiais em Sistemas Computacionais',
      'Trabalho Interdisciplinar: Engenharia de Arquiteturas Avançadas',
    ],
  },
  {
    rodada: 'R7',
    nome: 'GP do 7º Período',
    semestre: '1º semestre · 2029',
    disciplinas: [
      'Cultura Religiosa: Saberes e Tradições',
      'Design de Interação e Experiência de Usuário',
      'Medição e Experimentação em Engenharia de Software',
      'Métodos Formais em Engenharia de Software',
      'Seminários Avançados em Engenharia de Software',
      'Site Reliability Engineering (SRE)',
      'Tópicos Especiais em Engenharia de Software',
      'Trabalho Interdisciplinar: Pesquisa e Avaliação Empírica',
    ],
  },
  {
    rodada: 'R8',
    nome: 'GP do 8º Período',
    semestre: '2º semestre · 2029',
    disciplinas: [
      'Cidadania e Responsabilidade Social',
      'Cultura Religiosa: Humanismo, Sociedade e Ecologia Integral',
      'Engenharia de Processos de Software',
      'Filosofia: Antropologia e Ética',
      'Manutenção e Evolução de Software',
      'Modelagem de Processos de Negócio',
      'Qualidade de Software',
      'Trabalho de Conclusão de Curso',
    ],
  },
]

export const TOTAL = semestres.length

// antes do GP atual: concluída; o atual: a situação dele; depois: a disputar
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

// usado na Ficha do Piloto, no terminal do Grid e em Equipes
export const periodo = calcularPeriodo(atual)

export const temporada = {
  secao: '06',
  titulo: 'Temporada',
  subtitulo: 'Engenharia de Software na PUC Minas: 8 rodadas até a bandeira quadriculada. Cada semestre é uma etapa do campeonato, com as disciplinas da grade oficial.',
  linkGrade: 'https://www.pucminas.br/campus/coracao-eucaristico/ensino/graduacao/Paginas/Engenharia-de-Software.aspx',

  etapas: montarEtapas(atual),

  final: {
    nome: 'Grande Final: Formatura',
    quando: 'PUC Minas · fev/2030',
    texto: 'Conclusão do bacharelado em Engenharia de Software.',
  },
}
