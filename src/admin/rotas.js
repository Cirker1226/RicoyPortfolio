// Endereços do editor: /admin é o login; depois dele, um endereço para cada tela
export const LOGIN = '/admin'
const TROFEUS = '/admin/trofeus' // a primeira tela depois do login

// as abas do menu, na ordem do site
export const TELAS = [
  { endereco: '/admin/piloto', nome: 'Piloto' },
  { endereco: '/admin/hobbies', nome: 'Fora das Pistas' },
  { endereco: TROFEUS, nome: 'Troféus' },
  { endereco: '/admin/projetos', nome: 'Projetos' },
  { endereco: '/admin/equipes', nome: 'Equipes' },
  { endereco: '/admin/temporada', nome: 'Temporada' },
  { endereco: '/admin/radio', nome: 'Rádio' },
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

// devolve o endereço da tela que é para abrir
export function escolherTela() {
  const { pathname, search } = window.location
  const noLogin = pathname === LOGIN || pathname === `${LOGIN}/`
  const temErro = new URLSearchParams(search).has('erro')
  // no "npm run dev" não existe login
  const jaEntrou = import.meta.env.DEV || localStorage.getItem(LEMBRETE) !== null

  if (noLogin && (temErro || !jaEntrou)) {
    return LOGIN
  }
  if (TELAS.some((tela) => tela.endereco === pathname)) {
    return pathname
  }
  // qualquer outro endereço vira o dos troféus
  window.history.replaceState(null, '', TROFEUS)
  return TROFEUS
}
