// Endereços do editor: /admin é o login e /admin/trofeus é a estante
export const LOGIN = '/admin'
export const TROFEUS = '/admin/trofeus'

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

// diz se é para mostrar o login; se não for, acerta o endereço para o da estante
export function mostrarLogin() {
  const { pathname, search } = window.location
  const noLogin = pathname === LOGIN || pathname === `${LOGIN}/`
  const temErro = new URLSearchParams(search).has('erro')
  // no "npm run dev" não existe login
  const jaEntrou = import.meta.env.DEV || localStorage.getItem(LEMBRETE) !== null

  if (noLogin && (temErro || !jaEntrou)) {
    return true
  }
  if (pathname !== TROFEUS) {
    window.history.replaceState(null, '', TROFEUS)
  }
  return false
}
