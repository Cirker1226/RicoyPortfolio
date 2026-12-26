// diz se um projeto ou troféu aparece no filtro escolhido
// "pronto" é o filtro que já vem com o site: o pneu do projeto ou a medalha do troféu
export function passaNoFiltro(item, pronto, filtro) {
  return filtro === 'todos' || pronto === filtro || item.filtros.includes(filtro)
}

// um filtro criado pode sumir (apagado ou descartado): aí a tela volta para "todos"
export function filtroQueExiste({ filtros }, prontos, filtro) {
  const existe = prontos.some((p) => p.id === filtro) || filtros.some((f) => f.nome === filtro)
  return existe ? filtro : 'todos'
}

// os filtros criados no editor (/admin) que têm pelo menos um item
export function filtrosComItens({ filtros, lista }) {
  return filtros.filter((filtro) => lista.some((item) => item.filtros.includes(filtro.nome)))
}
