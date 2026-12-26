// Regras dos projetos: usadas pela tela do editor e pelo servidor que salva
import { erroDosFiltros, limparFiltros } from './regrasFiltros.js'
import { fotoValida, gerarJson, limpar, linkValido, nomeRepetido, textoValido } from './regrasGerais.js'

export const PNEUS = [
  { id: 'macio', nome: 'Front-end' },
  { id: 'medio', nome: 'Back-end' },
  { id: 'duro', nome: 'Full-stack' },
]

// devolve o texto do erro, ou '' se o projeto estiver certo
export function erroDoProjeto(projeto) {
  if (!textoValido(projeto.nome, 50)) {
    return 'Escreva o nome do projeto, com até 50 letras.'
  }
  if (!PNEUS.some((p) => p.id === projeto.pneu)) {
    return 'Escolha o tipo do projeto.'
  }
  if (!textoValido(projeto.descricao, 300)) {
    return 'Escreva a descrição, com até 300 letras.'
  }
  const techs = projeto.techs
  if (!Array.isArray(techs) || techs.length === 0 || techs.length > 10 || !techs.every((t) => textoValido(t, 25))) {
    return 'Coloque de 1 a 10 tecnologias, com até 25 letras cada.'
  }
  if (new Set(techs).size !== techs.length) {
    return 'Tem tecnologia repetida.'
  }
  if (projeto.imagem !== '' && !fotoValida(projeto.imagem, 'garagem')) {
    return 'Escolha a foto de novo.'
  }
  // link vazio pode: o botão não aparece no site
  if (projeto.codigo !== '' && !linkValido(projeto.codigo)) {
    return 'O link do código precisa começar com https://'
  }
  if (projeto.demo !== '' && !linkValido(projeto.demo)) {
    return 'O link da demo precisa começar com https://'
  }
  return ''
}

// confere tudo antes de salvar: os projetos e os filtros criados
export function erroDaLista(dados) {
  const lista = dados?.lista
  if (!Array.isArray(lista) || lista.length === 0) {
    return 'A lista de projetos está vazia.'
  }
  for (const projeto of lista) {
    const erro = projeto ? erroDoProjeto(projeto) : 'Projeto inválido.'
    if (erro !== '') {
      return erro
    }
  }
  const repetido = nomeRepetido(lista)
  return repetido === '' ? erroDosFiltros(dados, PNEUS) : `"${repetido}" está repetido.`
}

export function fotosDaLista({ lista }) {
  return lista.map((projeto) => projeto.imagem).filter((imagem) => imagem !== '')
}

// transforma os dados no texto do arquivo Garagem.json
export function textoDoArquivo({ filtros, lista }) {
  const limpa = lista.map((p) => ({
    nome: p.nome.trim(),
    pneu: p.pneu,
    descricao: p.descricao.trim(),
    techs: p.techs.map((t) => t.trim()),
    imagem: p.imagem,
    codigo: p.codigo,
    demo: p.demo,
    filtros: p.filtros.map(limpar),
  }))
  return gerarJson({ filtros: limparFiltros(filtros), lista: limpa })
}
