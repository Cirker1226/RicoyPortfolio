export function passaNoFiltro(item, pronto, filtro) {
  return filtro === 'todos' || pronto === filtro || item.filtros.includes(filtro)
}

export function filtroQueExiste({ filtros }, prontos, filtro) {
  const existe = prontos.some((p) => p.id === filtro) || filtros.some((f) => f.nome === filtro)
  return existe ? filtro : 'todos'
}

export function filtrosComItens({ filtros, lista }) {
  return filtros.filter((filtro) => lista.some((item) => item.filtros.includes(filtro.nome)))
}
