import { createRoot } from 'react-dom/client'
import Header from './components/Header.jsx'
import Grid from './components/Grid.jsx'
import Piloto from './components/Piloto.jsx'
import Hobbies from './components/Hobbies.jsx'
import Trofeus from './components/Trofeus.jsx'
import Garagem from './components/Garagem.jsx'
import Equipes from './components/Equipes.jsx'
import Temporada from './components/Temporada.jsx'
import Radio from './components/Radio.jsx'
import '@fontsource/titillium-web/600.css'
import '@fontsource/titillium-web/900.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './css/global.css'

const raiz = createRoot(document.getElementById('root'))

// /admin abre o editor, que só é baixado por quem entra nesse endereço
if (window.location.pathname.startsWith('/admin')) {
  const { escolherTela } = await import('./admin/rotas.js')
  const telas = {
    '/admin': () => import('./admin/Entrar.jsx'),
    '/admin/menu': () => import('./admin/TelaMenu.jsx'),
    '/admin/piloto': () => import('./admin/TelaPiloto.jsx'),
    '/admin/hobbies': () => import('./admin/TelaHobbies.jsx'),
    '/admin/trofeus': () => import('./admin/TelaTrofeus.jsx'),
    '/admin/projetos': () => import('./admin/TelaProjetos.jsx'),
    '/admin/equipes': () => import('./admin/TelaEquipes.jsx'),
    '/admin/temporada': () => import('./admin/TelaTemporada.jsx'),
    '/admin/radio': () => import('./admin/TelaRadio.jsx'),
  }
  const { default: Tela } = await telas[escolherTela()]()
  raiz.render(<Tela />)
} else {
  raiz.render(
    <>
      <Header />
        <Grid />
        <Piloto />
        <Hobbies />
        <Trofeus />
        <Garagem />
        <Equipes />
        <Temporada />
      <Radio />
    </>
  )
}
