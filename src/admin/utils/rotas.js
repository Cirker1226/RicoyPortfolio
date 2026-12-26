export const LOGIN = '/admin'
export const MENU = '/admin/menu'

export const TELAS = [
  { endereco: '/admin/piloto', nome: 'Piloto', texto: 'Sua foto, seus dados e os números da ficha.' },
  { endereco: '/admin/hobbies', nome: 'Fora das Pistas', foto: '/menu/hobbies.webp', posicao: '44% center', texto: 'Os cards com o que você faz quando não está programando.' },
  { endereco: '/admin/trofeus', nome: 'Troféus', foto: '/menu/trofeus.webp', texto: 'As tecnologias que você conquistou e as próximas da lista.' },
  { endereco: '/admin/projetos', nome: 'Projetos', foto: '/menu/projetos.webp', posicao: 'left center', texto: 'Os carros da Garagem: fotos, links e tecnologias.' },
  { endereco: '/admin/equipes', nome: 'Equipes', foto: '/menu/webtech.webp', fundo: '#301a65', zoom: 1.15, texto: 'Onde você trabalhou e onde está estudando.' },
  { endereco: '/admin/temporada', nome: 'Temporada', foto: '/menu/puc.webp', fundo: 'linear-gradient(to right, #77b7e5, #2a91bc 25%, #0072a1 50%, #005e8c 75%, #00537d)', texto: 'O GP em que você está na faculdade.' },
  { endereco: '/admin/radio', nome: 'Rádio', foto: '/menu/radio.webp', posicao: '85% center', texto: 'Os canais para falarem com você.' },
]

// Lembrete de que este navegador já entrou, só para escolher a tela sem esperar o servidor.
// Não dá acesso a nada: quem confere o login de verdade é sempre o servidor.
const LEMBRETE = 'editor-entrou'

export function lembrarLogin() {
  localStorage.setItem(LEMBRETE, 'sim')
}

export function irParaLogin() {
  localStorage.removeItem(LEMBRETE)
  window.location.replace(LOGIN)
}

export function escolherTela() {
  const { pathname, search } = window.location
  const noLogin = pathname === LOGIN || pathname === `${LOGIN}/`
  const temErro = new URLSearchParams(search).has('erro')
  const jaEntrou = import.meta.env.DEV || localStorage.getItem(LEMBRETE) !== null

  if (noLogin && (temErro || !jaEntrou)) {
    return LOGIN
  }
  if (pathname === MENU || TELAS.some((tela) => tela.endereco === pathname)) {
    return pathname
  }
  window.history.replaceState(null, '', MENU)
  return MENU
}
